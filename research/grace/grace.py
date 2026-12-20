"""Audit the three 2023 ESPAI extinction-or-disempowerment questions.

Use only the authors' cleaned percentage fields, keeping each wording separate.
No row-level survey records are saved by this script.
"""
import argparse
import csv
from decimal import Decimal as D, ROUND_HALF_UP
import hashlib
from io import StringIO
from pathlib import Path
from statistics import median
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
AUTHOR = "https://docs.google.com/spreadsheets/d/1aOydfhZHuVwU_fwTgE0_O_-8p-uMrRDYV5R5QnwOMGI/export?format=csv"
MIRROR = "https://raw.githubusercontent.com/tadamcz/espai/5bea2ed3014d5360d1599bad989d3252d3b8ba3c/data/2023%20ESPAI%20-%20Cleaned%20and%20Anonymized%20Responses.csv"
PINS = {
    AUTHOR: "a29c4df0c0f7b53ba092e694beb5cfd8d1e89ccd0172fe7e78a37e29a9827a80",
    MIRROR: "9a7b19010bc6b5f07463dd80a1784b8b8258c8d6e30d8bc70bd623d8a88d5b72",
}
ITEMS = [
    ("advances", "extinction_basic_clean", "unspecified"),
    ("inability_to_control", "extinction_controlproblem_clean", "unspecified"),
    ("advances_100_years", "extinction_100years_clean", "next_100_years"),
]
BINS = ["lt_5", "eq_5", "gt_5_lt_10", "eq_10", "gt_10"]
HEADER = ["item", "field", "survey_year", "horizon", "n", *BINS, "median_pct"]
CONTROL = ["item", "n", "mean_pct", "sd_pp", "median_pct", "iqr_pp", "fig_e9_ge_10_pct"]
MISSING = "#NULL!"


def check(ok, why):
    if not ok:
        raise ValueError(why)


def source(url):
    with urlopen(url, timeout=45) as response:
        return response.read()


def selected(url, data):
    check(hashlib.sha256(data).hexdigest() == PINS[url], "Source revision requires review")
    reader = csv.reader(StringIO(data.decode("utf-8-sig"), newline=""))
    header = next(reader)
    check(len(header) == 461, "Unexpected columns")
    columns = [field for _, field, _ in ITEMS]
    check(all(header.count(f) == 1 for f in columns), "Missing or ambiguous field")
    indices = [header.index(f) for f in columns]
    flags = [header.index(x) for x in ("any_response", "Finished", "freq_extinction_below0above100")]
    result = []
    partial = [0, 0, 0]
    for row in reader:
        check(len(row) == len(header), "Ragged response file")
        cells = tuple(row[i] for i in indices)
        result.append(cells)
        if any(x != MISSING for x in cells):
            response, finished, out_of_range = (row[i] for i in flags)
            check(response == "1" and finished in ("1", "0") and out_of_range == "0", "Flag mismatch")
            for j, value in enumerate(cells):
                partial[j] += value != MISSING and finished == "0"
    check(len(result) == 3270 and partial == [15, 11, 3], "Changed coverage")
    return result


def group(matrix):
    groups = [[] for _ in ITEMS]
    for row in matrix:
        check(len(row) == 3 and sum(v != MISSING for v in row) <= 1, "More than one wording")
        for i, raw in enumerate(row):
            if raw == MISSING:
                continue
            value = D(raw)
            check(value.is_finite() and 0 <= value <= 100, "Invalid probability")
            groups[i].append(value)
    return groups


def quartile(values, numerator):
    # Linear interpolation at zero-based (n-1)*p. Values must be sorted.
    i, fraction = divmod((len(values) - 1) * numerator, 4)
    return values[i] + D(fraction) * (values[i+1] - values[i]) / 4


def round_to(value, unit="0.1"):
    return value.quantize(D(unit), rounding=ROUND_HALF_UP)


def controls():
    with (HERE / "published.csv").open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        check(reader.fieldnames == CONTROL, "Wrong published fields")
        result = list(reader)
    check([r["item"] for r in result] == [k for k, _, _ in ITEMS], "Wrong published groups")
    return result


def extract(matrix):
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(HEADER)
    for (key, field, horizon), values, pub in zip(ITEMS, group(matrix), controls()):
        values.sort()
        n = len(values)
        check(n == int(pub["n"]), "Sample size disagrees with paper")
        mean = sum(values) / n
        sd = (sum((v - mean)**2 for v in values) / (n-1)).sqrt()
        iqr = quartile(values, 3) - quartile(values, 1)
        check([round_to(mean), round_to(sd), median(values), iqr] ==
              [D(pub[k]) for k in ("mean_pct", "sd_pp", "median_pct", "iqr_pp")],
              "Table 2 disagreement")
        counts = [sum(v < 5 for v in values), values.count(5), sum(5 < v < 10 for v in values),
                  values.count(10), sum(v > 10 for v in values)]
        writer.writerow([key, field, 2023, horizon, n, *counts, median(values)])
    validate(output.getvalue())
    return output.getvalue()


def validate(text):
    reader = csv.DictReader(StringIO(text))
    check(reader.fieldnames == HEADER, "Invalid headers")
    rows = list(reader)
    check(len(rows) == len(ITEMS), "Missing or duplicated item")
    for row, (key, field, horizon), pub in zip(rows, ITEMS, controls()):
        check([row[k] for k in HEADER[:4]] == [key, field, "2023", horizon] and None not in row,
              "Wrong question or horizon")
        n = int(row["n"])
        bins = [int(row[k]) for k in BINS]
        check(min(bins) >= 0 and n == int(pub["n"]) == sum(bins) and n % 2 == 1, "Counts")
        # With odd n the middle rank must fall in an exact-value bin.
        rank = (n+1)//2
        answer, = [value for i, value in ((1, 5), (3, 10))
                   if sum(bins[:i]) < rank <= sum(bins[:i+1])]
        check(answer == D(row["median_pct"]) == D(pub["median_pct"]), "Wrong median")
        inclusive = round_to(D(100) * (bins[3]+bins[4]) / n, "1")
        strict = round_to(D(100) * bins[4] / n, "1")
        check(inclusive == D(pub["fig_e9_ge_10_pct"]) and strict != inclusive, "Threshold mismatch")
    return rows


def verify(online=False, fetch=source):
    data = (HERE / "grace.csv").read_text(encoding="utf-8")
    rows = validate(data)
    if online:
        original = selected(AUTHOR, fetch(AUTHOR))
        archive = selected(MIRROR, fetch(MIRROR))
        check(original == archive, "Published and archived item fields disagree")
        check(extract(original) == data, "Source reconstruction differs")
    return rows


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true")
    for row in verify(parser.parse_args().online):
        print(row["field"], "n", row["n"], "median %", row["median_pct"])
