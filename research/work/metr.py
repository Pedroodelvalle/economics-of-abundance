"""Independent reproduction of METR's early-2025 completion-time coefficient.

Use Python 3.9+ and its standard library. Data are checked in memory, never saved.
"""
import csv
import hashlib
import io
import json
import math
from collections import Counter, defaultdict
from statistics import NormalDist, mean
from urllib.request import urlopen

COMMIT = "7ff2d7670235f531dff77eff58355bd77392f396"
REPOSITORY = "METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs"
URL = f"https://raw.githubusercontent.com/{REPOSITORY}/{COMMIT}/data_complete.csv"
SHA256 = "1493fc46dc379b15d2c39273fa7a7ee98767ff0d90dea113f300d7338f165746"


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def download():
    with urlopen(URL, timeout=45) as response:
        require(response.status == 200, "Source unavailable")
        return response.read()


def verify(raw):
    require(hashlib.sha256(raw).hexdigest() == SHA256, "Unexpected METR input hash")
    rows = list(csv.DictReader(io.StringIO(raw.decode("utf-8"))))
    require(len(rows) == 246 and {int(r["issue_id"]) for r in rows} == set(range(1, 247)),
            "Invalid task count or duplicated IDs")
    require(len({r["dev_id"] for r in rows}) == 16, "Unexpected number of developers")
    require(Counter(r["ai_treatment"] for r in rows) == {"0.0": 110, "1.0": 136},
            "Unexpected treatment assignment counts")
    missing = Counter(r["ai_treatment"] for r in rows if r["post_review_implementation_time"] == "")
    require(missing == {"0.0": 7, "1.0": 9}, "Unexpected blank review times")
    return rows


def inputs(rows, missing="arm-mean"):
    require(missing in {"arm-mean", "drop", "zero"}, "Unknown missingness policy")
    review = "post_review_implementation_time"
    groups = defaultdict(list)
    for r in rows:
        if r[review] != "":
            value = float(r[review])
            require(math.isfinite(value) and value >= 0, "Invalid review time")
            groups[r["ai_treatment"]].append(value)
    estimates = {g: mean(values) for g, values in groups.items()}
    for r in rows:
        if r[review] == "" and missing == "drop":
            continue
        arm = r["ai_treatment"]
        fill = 0 if missing == "zero" else estimates[arm]
        add = float(r[review]) if r[review] != "" else fill
        initial = float(r["initial_implementation_time"])
        forecast = float(r["predicted_time_no_ai"])
        require(math.isfinite(initial) and math.isfinite(forecast) and initial > 0 and forecast > 0,
                "Input times must be finite and positive")
        yield float(arm), math.log(forecast), math.log(initial + add), r["dev_id"]


def dot(x, y):
    return math.fsum(a * b for a, b in zip(x, y))


def estimate(sample):
    """OLS via orthogonal projections on intercept, log forecast and assignment."""
    a, x, y, dev = zip(*sample)
    n, g = len(a), len(set(dev))
    require(n > 3 and g > 1, "Insufficient observations")
    xm, ym, am = mean(x), mean(y), mean(a)
    z = [xi - xm for xi in x]
    z2 = dot(z, z)
    require(z2 > 0, "Constant forecast")
    ax = dot(a, z) / z2
    yx = dot(y, z) / z2
    v = [ai - am - ax * zi for ai, zi in zip(a, z)]
    v2 = dot(v, v)
    require(v2 > 0, "No variation in treatment after controls")
    beta = dot(v, y) / v2
    e = [yi - ym - yx * zi - beta * vi for yi, zi, vi in zip(y, z, v)]
    h = [1 / n + zi**2 / z2 + vi**2 / v2 for zi, vi in zip(z, v)]
    require(max(h) < 1, "Unit leverage prevents HC3 estimation")
    scores = [vi * ei / v2 for vi, ei in zip(v, e)]
    clusters = defaultdict(float)
    for developer, score in zip(dev, scores):
        clusters[developer] += score
    variance = {
        "HC3": math.fsum((s / (1 - hi))**2 for s, hi in zip(scores, h)),
        "homoskedastic": dot(e, e) / ((n - 3) * v2),
        "clustered": g / (g - 1) * (n - 1) / (n - 3) * math.fsum(s**2 for s in clusters.values()),
    }
    critical = NormalDist().inv_cdf(0.975)
    intervals = {key: [math.expm1(beta + sign * critical * math.sqrt(value))
                       for sign in (-1, 1)] for key, value in variance.items()}
    return {"n": n, "developers": g, "coefficient": beta, "change": math.expm1(beta), "ci95": intervals}


if __name__ == "__main__":
    records = verify(download())
    result = {method: estimate(inputs(records, method)) for method in ("arm-mean", "drop", "zero")}
    print(json.dumps(result, indent=2, allow_nan=False))
