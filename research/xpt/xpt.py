"""Reproduce selected rows of the XPT journal replication package, table 2.

The output contains aggregate counts only. Individual judgments are read in memory.
"""
import argparse
import csv
from decimal import Decimal as D
from hashlib import sha256
from io import StringIO
from pathlib import Path
from statistics import median
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
IJF = "https://raw.githubusercontent.com/forecastingresearch/xpt-ijf-replication/10773d8a2c59ca0a10936ef7f43c4689d7bbd512/"
ORIGINAL = "https://raw.githubusercontent.com/forecastingresearch/xpt-lib/251acb5254448c9bdb4caa4b5011481c2c149aef/"
FILES = {
    "forecasts": (IJF + "data/forecasts.csv", "fbdab7cd0df0879ab82301dee0bbe48c76b7a26fb69eb7891777f19b81e7d9e6"),
    "supers": (IJF + "data/supers.csv", "3a2109092fdc7cbf3d36bc0ce45f89037ddd71feb974b896d31be930768c2cef"),
    "experts": (IJF + "data/experts.csv", "18279bb71cadacdff884f469ce44976d7b6236e8b8316e5d460f2a10641a5ccc"),
    "metadata": (IJF + "data/metadata.csv", "b09149b11156dcfe971d2c366a97b621cce632210e6b46bb2f75151c8f440f39"),
    "table": (IJF + "tables/t2.csv", "897166d32c8e4965d7a8788c5cbeb154ee1925287e2bc2fe60939302d989068a"),
    "question": (ORIGINAL + "QuestionInfo.csv", "8384615980d10ab11bfd9925d5f7cab8c1726df83a4471b209d5d641e687192c"),
}
SET = "4. AI Extinction Risk"
OWN = "2100 (Your Beliefs)"
GROUPS = {"superforecasters": "Superforecasters", "ai_domain_experts": "Domain Experts"}
# Separate exact-value bins suffice to reconstruct both middle ranks offline.
BINS = ["lt_0_25", "eq_0_25", "gt_0_25_lt_0_5", "eq_0_5", "gt_0_5_lt_3", "eq_3", "gt_3"]
EQUAL = [D("0.25"), D("0.5"), D(3)]
HEADER = ["group", "elicitation_year", "horizon_end", "n", *BINS, "median_pct",
          "stage_1", "stage_2", "stage_3", "stage_4"]
REFERENCE = {"superforecasters": (88, D("0.375")), "ai_domain_experts": (29, D(3))}


def check(ok, why):
    if not ok:
        raise ValueError(why)


def fetch(url):
    with urlopen(url, timeout=50) as response:
        return response.read()


def read(key, download):
    url, pin = FILES[key]
    data = download(url)
    check(sha256(data).hexdigest() == pin, "Unreviewed source " + key)
    return csv.DictReader(StringIO(data.decode("utf-8-sig"), newline=""))


def check_definition(metadata, questions):
    records = [r for r in metadata if r["setName"] == SET]
    check(sorted(r["stage"] for r in records) == list("1234"), "Unexpected stages")
    for r in records:
        check((r["year3"],r["specialty"],r["defaultForecast50"],r["forecastMin"],r["forecastMax"],
               r["yourBeliefs"]) == ("2100","AI","50","0","100","(Your Beliefs)"), "Definition changed")
        check("below 5,000" in r["subtitle"], "Population threshold changed")
    q, = [r for r in questions if r["setName"] == SET]
    check("below 5,000 by the end of 2030/2050/2100?" in q["questionText"] and
          "direct or proximate cause" in q["description"] and "but-for" in q["clarifications"],
          "Check event wording and causal rule")


def keep(rows):
    seen = set()
    for r in rows:
        if (r["setName"], r["questionName"], r["isCurrent"]) != (SET, OWN, "TRUE"):
            continue
        check((r["questionId"],r["setId"],r["answerId"],r["answerText"]) ==
              ("1510","338","3441","Probability"), "Incorrect question or unit")
        check(r["stage"] in list("1234") and r["timestamp"].endswith("/2022"), "Unexpected date or stage")
        uid = r["userId"]
        check(uid and uid not in seen, "Duplicate or missing final forecaster")
        seen.add(uid)
        value = D(r["forecast"])
        check(value.is_finite() and 0 <= value <= 100, "Invalid percent")
        yield uid, value, int(r["stage"])


def classify(uid, supers, specialties):
    check((uid in supers) != (uid in specialties), "Missing or conflicting roster assignment")
    if uid in supers:
        return "superforecasters"
    if "AI" in specialties[uid]:
        return "ai_domain_experts"
    return None


def aggregate(rows, supers, specialties):
    groups = {g: [] for g in GROUPS}
    total = rejected = 0
    for uid, value, stage in keep(rows):
        total += 1
        label = classify(uid, supers, specialties)
        if value == 50:
            # The authors' default-value rule is applied before compiling table 2.
            check(label is None, "Default affects a reported group")
            rejected += 1
            continue
        if label:
            groups[label].append((value, stage))
    check((total, rejected) == (163, 2), "Unexpected current observations or excluded defaults")
    return groups


def to_bins(values):
    bins = [0] * len(BINS)
    for x in values:
        i = 2 * sum(x > c for c in EQUAL) + int(x in EQUAL)
        bins[i] += 1
    return bins


def extract(download=fetch):
    check_definition(read("metadata", download), read("question", download))
    supers = {r["x"] for r in read("supers", download)}
    specialties = {r["userId"]: [r[f"specialty{i}"] for i in (1,2,3)] for r in read("experts", download)}
    check(len(supers)==89 and len(specialties)==80 and not supers.intersection(specialties) and
          sum("AI" in x for x in specialties.values()) == 33, "Roster mismatch")
    groups = aggregate(read("forecasts", download), supers, specialties)
    table = [r for r in read("table", download) if r["Forecast"] == SET]
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(HEADER)
    for g, label in GROUPS.items():
        entry, = [r for r in table if r["Group"] == label]
        values = [p for p, stage in groups[g]]
        stages = [stage for p, stage in groups[g]]
        n, middle = len(values), median(values)
        check((n,middle) == (int(entry["n_ids"]),D(entry["median"])) == REFERENCE[g], "Table 2 mismatch")
        writer.writerow([g, 2022, 2100, n, *to_bins(values), middle,
                         *(stages.count(i) for i in (1,2,3,4))])
    return output.getvalue()


def order_statistic(counts, rank):
    cumulative = 0
    for i, count in enumerate(counts):
        cumulative += count
        if cumulative >= rank:
            check(i % 2 == 1, "Middle rank in an interval, cannot reconstruct")
            return EQUAL[i//2]
    raise ValueError("Invalid rank")


def validate(text):
    reader = csv.DictReader(StringIO(text))
    rows = list(reader)
    check(reader.fieldnames == HEADER and [r["group"] for r in rows] == list(GROUPS), "Rows or units")
    for row in rows:
        check((row["elicitation_year"],row["horizon_end"]) == ("2022","2100") and None not in row,
              "Wrong horizon")
        bins = [int(row[k]) for k in BINS]
        stages = [int(row[f"stage_{j}"]) for j in range(1,5)]
        n = int(row["n"])
        check(n == sum(bins) == sum(stages) and min(bins+stages)>=0, "Invalid counts")
        a, b = (n+1)//2, (n+2)//2
        m = (order_statistic(bins, a) + order_statistic(bins, b))/2
        check((n, m) == REFERENCE[row["group"]] and m == D(row["median_pct"]), "Median or sample")
    return rows


def verify(online=False, download=fetch):
    text = (HERE / "xpt.csv").read_text(encoding="utf-8")
    rows = validate(text)
    if online:
        check(text == extract(download), "Reconstructed source disagrees")
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true")
    for row in verify(parser.parse_args().online):
        print(row["group"], "n", row["n"], "median %", row["median_pct"])
