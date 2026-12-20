"""Build the numerical record imported by the site. No network and no dependencies."""
import csv
from decimal import Decimal as D, ROUND_HALF_UP
from hashlib import sha256
import json
from pathlib import Path

from aces.verify import project_probability
from bonds import check as bonds
from consumption import wdi as spending
from agency.spread import quartiles
from ebay.verify import derive as ebay_rates
from erdos.check import MONTHS
from work import wdi
from twins.agreement import totals as match_totals

HERE = Path(__file__).resolve().parent
PINNED = {
    "historical/us-employment.csv": "2f8262f12acf308ff9080b2c33b37b23061410ef6dd8b23bd3875fd49d415a71",
    "erdos/statements.csv": "edd315a23d6c5a02f33aa74e6af0ddf2770bfed1cc8f74157e189545bcd46884",
}


def expect(ok, description):
    if not ok:
        raise ValueError(description)


def read(table):
    f = HERE / table
    if table in PINNED:
        expect(sha256(f.read_bytes()).hexdigest() == PINNED[table], f"Recheck {table}")
    with f.open(encoding="utf-8", newline="") as stream:
        source = csv.DictReader(stream)
        rows = list(source)
        keys = source.fieldnames
    expect(rows and keys and len(set(keys)) == len(keys), f"Bad columns in {table}")
    expect(all(None not in r and None not in r.values() for r in rows), f"Non-rectangular {table}")
    return rows


def number(amount, places):
    d = D(str(amount))
    expect(d.is_finite(), "Non-finite input")
    return float(d.quantize(D(1).scaleb(-places), rounding=ROUND_HALF_UP))


def percent(part, total, places=2):
    x, y = D(part), D(total)
    expect(0 <= x <= y and y > 0, "Invalid count or denominator")
    return number(100 * x / y, places)


def interval(estimate, error, places):
    """Pointwise approximate normal interval from rounded estimates and SEs."""
    b, se = D(estimate), D(error)
    expect(b.is_finite() and se.is_finite() and se > 0, "Invalid estimate or SE")
    return dict(estimate=number(b, places), standardError=number(se, places),
                low=number(b - D("1.96") * se, places), high=number(b + D("1.96") * se, places))


def employment():
    values = wdi.verify()
    for filename, places in (("wdi.csv", None), ("wdi-1dp.csv", 1)):
        expect(wdi.as_csv(values, places) == (HERE / "work" / filename).read_text(),
               "WDI extract drift")
    def sector(r):
        shares = [D(r[field]) for field in ("services", "industry", "agriculture")]
        expect(all(0 <= p <= 100 for p in shares) and abs(sum(shares)-100) <= D("0.00001"),
               "Employment shares out of range")
        return dict(year=r["year"], services=float(shares[0]), industry=float(shares[1]),
                    agriculture=float(shares[2]))
    return {"world": [sector(r) for r in read("work/wdi.csv")],
            "us": [sector(r) for r in read("historical/us-employment.csv")]}


def concentration(row):
    names, hours = int(row["named_rows"]), int(row["named_hours"])
    top, one, k = int(row["top100_hours"]), int(row["top1pct_hours"]), int(row["top1pct_rows"])
    expect(0 < top <= one <= hours and k == (names + 99) // 100 and k > 100,
           "Invalid Netflix denominator, nested sets or upper percentile")
    pct, pct1 = percent(top, hours), percent(one, hours)
    expect(pct == float(row["top100_pct"]) and pct1 == float(row["top1pct_pct"]),
           "Reported hours do not match Netflix percentages")
    ranks = {rank: int(row[f"top{rank}_hours"]) for rank in (156, 160, 162, 165, 174)}
    cuts = [top, *ranks.values(), hours]
    expect(k in ranks and ranks[k] == one and all(x < y for x, y in zip(cuts, cuts[1:])),
           "Invalid Netflix fixed ranks or percentile total")
    return dict(period=row["period"], entries=names, namedHours=hours, topHours=top, top=pct,
                percentileCount=k, percentileHours=one, percentile=pct1,
                hours162=ranks[162], share162=percent(ranks[162], hours),
                hours174=ranks[174], share174=percent(ranks[174], hours))


def duration():
    stats = json.loads((HERE / "work/metr-results.json").read_bytes())
    out = []
    for rule in ("arm-mean", "zero", "drop"):
        s = stats[rule]
        estimate = number(D(str(s["change"])) * 100, 2)
        low, high = [number(D(str(b)) * 100, 2) for b in s["ci95"]["HC3"]]
        expect(low < estimate < high and s["developers"] == 16, "METR interval or sample")
        out.append(dict(rule=rule, tasks=s["n"], estimate=estimate, low=low, high=high))
    return out


def household_expenditure():
    expect(spending.verify() == (HERE / "consumption/world.csv").read_bytes(), "WDI spending changed")
    return [dict(year=r["year"], households=float(r["households_and_npish_pct_gdp"]),
                 government=float(r["government_pct_gdp"])) for r in read("consumption/world.csv")]


def parent_valuations():
    groups = [r for r in read("peer-ai/means.csv") if r["experiment"] in ("7", "8")
              and r["message"] == "all"]
    rows = []
    for experiment in ("7", "8"):
        low, high = [r for r in groups if r["experiment"] == experiment]
        [effect] = [r for r in read("peer-ai/effects.csv") if r["experiment"] == experiment
                    and r["measure"] == "peer_80_vs_20"]
        expect([low["peer_use_pct"], high["peer_use_pct"]] == ["20", "80"] and
               int(low["n"]) + int(high["n"]) == int(effect["n_parents"]), "Wrong peer groups")
        means = [D(r["sum_usd"]) / int(r["n"]) for r in (low, high)]
        expect([number(v, 4) for v in means] == [float(r["mean_usd"]) for r in (low, high)]
               and number(means[1] - means[0], 4) == float(effect["estimate"]), "Mismatched peer bids")
        rows.append(dict(experiment=experiment, n20=int(low["n"]), n80=int(high["n"]),
                         bid20=float(low["mean_usd"]), bid80=float(high["mean_usd"]),
                         change=float(effect["estimate"]), lo=float(effect["lower_95"]),
                         hi=float(effect["upper_95"])))
    return rows


def card_offers():
    rows = [r for r in read("status/arms.csv") if r["experiment"] == "1"]
    expect([r["arm"] for r in rows] == ["gold", "standard", "merit", "platinum_pooled"],
           "Card comparison changed")
    offers = []
    for r in rows:
        count, base = int(r["yes"]), int(r["reached"])
        rate = percent(count, base, 3)
        expect(rate == float(r["yes_pct"]) and base <= int(r["assigned"]), "Wrong card denominator")
        offers.append(dict(arm=r["arm"], yes=count, reached=base, assigned=int(r["assigned"]), share=rate))
    for col in ("yes", "reached", "assigned"):
        expect(offers[3][col] == offers[1][col] + offers[2][col], "Wrong pooled card sample")
    return offers


def forecasts(source):
    rows = read(f"{source}/{source}.csv")
    spreads = [r for r in read("agency/ranks.csv") if r["source"] == source]
    output = []
    for r, spread in zip(rows, spreads, strict=True):
        item = r.get("group", r.get("item"))
        low, middle, high = quartiles(spread)
        expect((item, r["n"], D(r["median_pct"])) == (spread["item"], spread["n"], middle),
               "Forecast samples or answers were mixed")
        header = (dict(group=item, year=int(r["elicitation_year"]), end=int(r["horizon_end"]))
                  if source == "xpt" else dict(item=item, year=int(r["survey_year"]), horizon=r["horizon"]))
        output.append(dict(**header, n=int(r["n"]), median=float(middle), q1=float(low), q3=float(high)))
    return output


def feeling_heard():
    summaries = read("heard/cells.csv")
    values = {(r["actual_source"], r["shown_source"]): r for r in summaries}
    expect(len(values) == len(summaries) == 4, "missing or duplicated reply cell")
    def mean_for(writer, label):
        row = values[writer, label]
        return number(D(row["sum_item_totals"]) / (6 * int(row["n"])), 2)
    return [dict(writer=w, human=mean_for(w, "human"), ai=mean_for(w, "ai"))
            for w in ("human", "ai")]


def agency():
    matches = match_totals(read("twins/counts.csv"))
    return {
        "matches": [dict(task=key, n=n, model=percent(own, n), popular=percent(mode, n))
                    for key, (n, own, mode, _) in matches.items()],
        "heard": feeling_heard(),
        "urgency": [dict(minimum=r["min_auto_choices"], n=int(r["n"]),
                         control=float(r["control_pct"]), scarce=float(r["scarcity_pct"]))
                    for r in read("urgency/urgency.csv")],
        "bonds": bonds.series(bonds.values()),
        "panels": [dict(study=r["study"], field=r["field_month"], years=int(r["horizon_years"]),
                        n=int(r["n"]), median=float(r["median_pct"]), q1=float(r["q1_pct"]),
                        q3=float(r["q3_pct"])) for r in read("extinction/panels.csv")],
        "consumption": household_expenditure(),
        "brazil": [dict(option=r["option"], n=int(r["reported_n"]), share=int(r["weighted_share_pct"]))
                   for r in read("brazil/brazil.csv")],
        "books": [dict(outcome=r["outcome"], effect=float(r["difference_pp"]),
                       low=float(r["sim95_low_pp"]), high=float(r["sim95_high_pp"]))
                  for r in read("salvi/contrasts.csv") if r["arm"] == "CPer" and r["comparator"] == "CP"],
        "chats": [dict(arm=r["arm"], n=int(r["n"]), promoted=float(r["promoted_emm_pct"]),
                       keep=float(r["keep_pre_emm_pct"])) for r in read("salvi/conditions.csv")],
        "comfort": [dict(stage=r["stage"], n=int(r["n"]), share=int(r["comfortable_published_pct"]))
                    for r in read("ccia/comfort.csv")],
        "influence": [dict(outcome=r["reported_effect"], n=int(r["n"]),
                           shop=int(r["retailer_pct"]), product=int(r["brand_or_product_pct"]))
                      for r in read("ccia/influence.csv")],
        "experience": [dict(response=r["first_applicable_response"], share=int(r["weighted_pct"]))
                       for r in read("ccia/experience.csv")],
        "attitudes": [dict(statement=r["statement"], share=int(r["agree_published_pct"]))
                      for r in read("ccia/attitudes.csv")],
        "gifts": [dict(study=r["study"], n=int(r["analyzed"]), close=float(r["close_mean"]),
                       acquaintance=float(r["acquaintance_mean"])) for r in read("gifts/studies.csv")],
        "ties": [dict(place=r["public"], family=int(r["family_mentioned"]),
                      community=int(r["community_mentioned"])) for r in read("ties/mentions.csv")],
        "status": card_offers(),
        "peers": parent_valuations(),
        "xpt": forecasts("xpt"),
        "grace": forecasts("grace"),
    }


def make():
    formal = read("erdos/statements.csv")
    expect([r["month"] for r in formal] == MONTHS, "Incomplete formalization history")
    services = read("presale/orders.csv")
    badges = [r for r in read("aces/overall_pick.csv") if r["column"] == "1"]
    auctions = []
    for r in read("ebay/figures.csv"):
        sales, volume = int(r["net_revenues_usd_m"]), int(r["gmv_usd_m"])
        profit = int(r["operating_income_usd_m"])
        take, operating = ebay_rates(sales, volume, r["reported_take_pct"], profit)
        auctions.append(dict(year=r["year"], netRevenue=sales, volume=volume, operatingIncome=profit,
                             take=float(take), operating=float(operating)))
    return {
        **employment(),
        **agency(),
        "ads": [dict(outcome=f'{r["experiment"]}-{r["eligible_friends"]}-{r["outcome"]}',
                     estimate=float(r["relative_lift_pct"]), low=float(r["lower_95_pct"]),
                     high=float(r["upper_95_pct"])) for r in read("social-ads/estimates.csv")],
        "passthrough": [dict(item=r["id"], n=int(r["n"]),
                             **interval(r["display_estimate"], r["display_se"], 1))
                        for r in read("pass-through/estimates.csv") if r["table"] == "1"],
        "office": [dict(item=r["outcome"], n=int(r["workers"]),
                        **interval(r["itt_minutes"], r["se_minutes"], 1))
                   for r in read("timeuse/timeuse.csv") if r["weekly_unit"] == "hours"],
        "metr": duration(),
        "spotify": [dict(year=r["year"], annualHours=int(r["annual_hours_billion"]),
                         quarterly=[int(r[f"q{i}_mau_million"]) for i in range(1, 5)],
                         mean=float(r["mean_mau_million"]),
                         monthly=float(r["estimated_monthly_hours_per_mau"]))
                    for r in read("spotify/aggregates.csv")],
        "netflix": [concentration(r) for r in read("netflix/aggregates.csv")],
        "aces": [dict(model=r["model"], sample=int(r["choice_sets"]),
                      beta=float(r["beta"]), se=float(r["standard_error"]),
                      baseline=int(r["reported_base_pct"]),
                      probability=float(project_probability(r["reported_base_pct"], r["beta"])))
                 for r in badges],
        "presale": [dict(column=r["column"], sample=int(r["n_consumers"]),
                         **interval(r["order_effect_pp"], r["order_se_pp"], 4)) for r in services],
        "creators": [dict(response=r["category"], share=int(r["weighted_percent"]))
                     for r in read("creators/pew.csv") if r["item"] == "ONLSHOP4"],
        "ebay": auctions,
        "yahoo": [dict(arm=r["arm"], exposed=int(r["exposed_users"]),
                       ads=float(r["mean_retailer_views"]), p=float(r["two_sided_p"]),
                       **interval(r["lift_usd_per_exposed"], r["robust_se_usd"], 3))
                  for r in read("yahoo/frequency.csv") if r["arm"] != "Control"],
        "o3": [dict(period=r["period"], inputPrice=float(r["input_usd_per_million_tokens"]),
                    outputPrice=float(r["output_usd_per_million_tokens"]))
               for r in read("cost/o3.csv")],
        "nvidia": [dict(end=r["period_end"], millions=int(r["data_center_usd_m"]))
                   for r in read("work/raw/nvidia-q3.csv")],
        "erdos": [dict(month=r["month"], total=int(r["total_problems"]),
                       statements=int(r["formalized_statements"]),
                       share=percent(r["formalized_statements"], r["total_problems"], 1))
                  for r in formal],
    }


def serialize(bundle):
    # One record per line for readable release diffs.
    sections = []
    for name, records in bundle.items():
        lines = [json.dumps(r, allow_nan=False) for r in records]
        sections.append(f'  "{name}": [\n    ' + ",\n    ".join(lines) + "\n  ]")
    return "{\n" + ",\n".join(sections) + "\n}\n"


if __name__ == "__main__":
    print(serialize(make()), end="")
