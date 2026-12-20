"""First public forecast vintage. Run from research/ with python3 -B -m forecasts.forecast."""
from dataclasses import dataclass
from decimal import Decimal as D, ROUND_HALF_UP
from pathlib import Path
import csv
import io
import json
from datetime import date

HERE = Path(__file__).resolve().parent
ISSUED = "2026-12-20"


@dataclass(frozen=True)
class Spec:
    series: str
    key: str
    value: str
    first: int
    last: int
    method: str
    places: int
    unit: str


SPECS = {
    "services": Spec("world", "year", "services", 1991, 2025, "drift5", 1, "percent"),
    "viewing": Spec("netflix", "period", "top", 4047, 4052, "season2", 2, "percent"),
    "listening": Spec("spotify", "year", "monthly", 2019, 2025, "mean3", 1, "hours"),
    "revenue": Spec("ebay", "year", "take", 2022, 2025, "mean3", 2, "USD/100"),
    "income": Spec("ebay", "year", "operating", 2022, 2025, "mean3", 2, "USD/100"),
}


def require(condition, msg):
    if not condition:
        raise ValueError(msg)


def rounded(x, precision):
    return D(str(x)).quantize(D(1).scaleb(-precision), rounding=ROUND_HALF_UP)


def label(s, index):
    if s.key == "period":
        return f"{index//2}H{1 + index%2}"
    return str(index)


def inputs(series, s):
    rows = series[s.series]
    labels = [label(s, i) for i in range(s.first, s.last + 1)]
    require([r[s.key] for r in rows[:len(labels)]] == labels, "Missing or reordered periods")
    vals = [D(str(r[s.value])) for r in rows[:len(labels)]]
    require(all(v.is_finite() and 0 < v < 100 for v in vals), "Check historical units")
    return list(zip(labels, vals, strict=True))


def predict(s, history):
    """Each target sits two observations ahead. Use nothing after the origin."""
    if s.method == "drift5":
        pred = history[-1] + (history[-1] - history[-6]) * 2 / 5
    elif s.method == "season2":
        pred = (history[-1] + history[-3]) / 2
    elif s.method == "mean3":
        require(len(history) >= 3, "Short moving average")
        pred = sum(history[-3:]) / 3
    else:
        raise ValueError("Unknown method")
    return rounded(pred, s.places)


def evaluate(s, prediction, naive, actual):
    actual = rounded(actual, s.places)
    return (actual, abs(actual - prediction), abs(actual - naive))


def build(series):
    ledger, history = [], []
    for key, s in SPECS.items():
        data = inputs(series, s)
        dates, values = zip(*data)
        errors, baseline = [], []
        minimum = 6 if s.method == "drift5" else 3
        for length in range(minimum, len(values)-1):
            estimate = predict(s, values[:length])
            naive = rounded(values[length-1], s.places)
            actual, err, base_err = evaluate(s, estimate, naive, values[length+1])
            errors.append(err)
            baseline.append(base_err)
            history.append([key, dates[length-1], dates[length+1], estimate, naive, actual, err, base_err])
        def mae(v):
            return str(rounded(sum(v)/len(v), 2)) if v else None
        ledger.append(dict(id=key, issued=ISSUED, origin=dates[-1], target=label(s, s.last + 2),
                           method=s.method, unit=s.unit, estimate=str(predict(s, values)),
                           baseline=str(rounded(values[-1], s.places)), comparisons=len(errors),
                           mae=mae(errors), baselineMae=mae(baseline)))
    stages = series["comfort"]
    require([(r["stage"], r["share"]) for r in (stages[0], stages[3])] ==
            [("research_recommend", 56), ("order_within_limits", 39)], "Recheck US survey")
    require([r["family"] for r in series["bonds"][:5]] == [90.4, 92.6, 86.4, 87.4, 85.3],
            "Recheck Brazilian surveys")
    stream = io.StringIO()
    writer = csv.writer(stream, lineterminator="\n")
    writer.writerow("id origin target estimate last_value actual absolute_error last_value_error".split())
    writer.writerows(history)
    return json.dumps(ledger, indent=2, ensure_ascii=False) + "\n", stream.getvalue()


def check_survey(survey, answers):
    """Adjudicate comparable *published estimates*, never individuals or transactions."""
    require(survey in ("permission", "family"), "Unknown survey")
    fields = {"permission": {"orders", "advice"}, "family": {"family"}}[survey]
    require(answers.keys() == fields, "Unexpected response categories")
    amounts = {k: D(str(v)) for k, v in answers.items()}
    require(all(v.is_finite() and 0 <= v <= 100 for v in amounts.values()), "Out of bounds")
    if survey == "permission":
        return 39 < amounts["orders"] < 50 and amounts["orders"] < amounts["advice"]
    return amounts["family"] >= 80


def score(id_, period, received, comparable, **observations):
    """Call only after external review of period, vintage, definitions and sources."""
    require(id_ in (*SPECS, "permission", "family"), "Unknown id")
    require(isinstance(comparable, bool), "Comparability must be explicit")
    limit = {"permission": "2029-12-31", "family": "2032-12-31"}.get(id_, "2029-12-31")
    day = date.fromisoformat(received)
    require(day.isoformat() == received and day > date.fromisoformat(ISSUED), "Invalid release date")
    if not comparable or received > limit or not observations:
        return {"status": "unresolved"}
    if id_ in SPECS:
        s = SPECS[id_]
        row, = [r for r in json.loads((HERE/"ledger.json").read_text()) if r["id"] == id_]
        require(row["target"] == period and observations.keys() == {"actual"}, "Wrong period or unit")
        end = "2027-06-30" if period == "2027H1" else "2027-12-31"
        require(received > end, "Not a completed period")
        actual = D(str(observations["actual"]))
        require(actual.is_finite() and (s.unit == "USD/100" or
                0 <= actual <= (100 if s.unit == "percent" else 31*24)), "Invalid actual")
        obs, err, base = evaluate(s, D(row["estimate"]), D(row["baseline"]), actual)
        result = dict(status="scored", actual=str(obs), error=str(err), baselineError=str(base))
        if id_ in ("services", "viewing"):
            passes = actual > 50 if id_ == "services" else actual < 20
            result["directional"] = "met" if passes else "missed"
        return result
    require("2027-01-01" <= period <= received and date.fromisoformat(period).isoformat() == period,
            "Field date")
    return {"status": "met" if check_survey(id_, observations) else "missed"}


if __name__ == "__main__":
    from derive import make
    ledger, history = build(make())
    for name, s in (("ledger.json", ledger), ("history.csv", history)):
        require((HERE/name).read_text(encoding="utf-8") == s, f"Review vintage changes in {name}")
    print(ledger)
