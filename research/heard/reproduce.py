"""Recreate the four recipient groups for the six-item feeling-heard outcome."""
import argparse
import csv
from hashlib import sha256
from io import BytesIO, StringIO
from itertools import product
import math
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from xml.etree import ElementTree
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
ITEMS = ("understood", "validated", "affirmed", "seen", "accepted", "caredfor")
LEVELS = ("human", "ai")
GROUPS = tuple(product(LEVELS, repeat=2))  # actual source, then source shown
T95 = 1.965237913863769  # Student t, 451 df, 97.5th percentile


def require(ok, why):
    if not ok:
        raise ValueError(why)


def read(name):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def serialize(rows):
    buf = StringIO()
    writer = csv.DictWriter(buf, fieldnames=rows[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue()


def source(row, directory):
    name, url = row["file"], row["url"]
    require(Path(name).name == name and url.startswith((
        "https://pmc-oa-opendata.s3.amazonaws.com/PMC10998586.1/",
        "https://osf.io/download/")), "Unreviewed source")
    if directory is not None:
        raw = (directory / name).read_bytes()
    else:
        req = Request(url, headers={"User-Agent": "EconomicsOfAbundanceReplication/1.0"})
        for retry in range(3):
            try:
                with urlopen(req, timeout=60) as response:
                    raw = response.read()
                break
            except HTTPError as err:
                if err.code not in (502, 503, 504) or retry == 2:
                    raise
    require(sha256(raw).hexdigest() == row["sha256"], f"{name}: SHA-256 mismatch")
    return raw


def verify_instrument(raw):
    with ZipFile(BytesIO(raw)) as doc:
        text = "".join(ElementTree.fromstring(doc.read("word/document.xml")).itertext())
    normalized = re.sub("[^a-z0-9]", "", text.lower())
    require("1stronglydisagree" in normalized and "7stronglyagree" in normalized, "Scale changed")
    for item in ITEMS:
        require("readingthisresponsemakesmefeel" + item in normalized, f"Missing item {item}")


def score(row):
    require(all(row[k] in ("1", "2", "3", "4", "5", "6", "7") for k in ITEMS),
            "Invalid or missing item")
    total = sum(int(row[k]) for k in ITEMS)
    require(abs(total / 6 - float(row["feelheard"])) < 1e-8, "Composite disagrees")
    return total


def cells(raw):
    groups = {k: [] for k in GROUPS}
    ids = set()
    for r in csv.DictReader(StringIO(raw.decode("utf-8-sig"), newline="")):
        require(r["id"] and r["id"] not in ids, "Missing or duplicate ID")
        ids.add(r["id"])
        group = r["responseR"].removesuffix(" response"), r["labelR"].removesuffix(" label")
        require(group in groups, "Unknown experimental condition")
        groups[group].append(score(r))
    require([len(v) for v in groups.values()] == [111, 110, 110, 124], "Unexpected sample")
    result = []
    for (author, label), values in groups.items():
        total, squares = sum(values), sum(x*x for x in values)
        n, mean, sd = summary(len(values), total, squares)
        result.append(dict(actual_source=author, shown_source=label, n=n,
                           mean=f"{mean:.6f}", sd=f"{sd:.6f}", sum_item_totals=total,
                           sum_squared_item_totals=squares))
    return result


def summary(n, total, squares):
    require(n > 1 and 6*n <= total <= 42*n and total**2 <= n*squares, "Impossible moments")
    return n, total / (6*n), math.sqrt((n*squares - total**2) / (36*n*(n-1)))


def p_value(t):
    # For df=451, substitution x=sqrt(df)*tan(u) gives a cos(u)^450 integral.
    u = math.atan(abs(t) / math.sqrt(451))
    part, full = u, math.pi/2
    for k in range(2, 451, 2):
        part = (math.sin(u) * math.cos(u)**(k-1) + (k-1)*part) / k
        full *= (k-1)/k
    return max(0, 1 - part/full)


def contrasts(rows):
    require([(r["actual_source"], r["shown_source"]) for r in rows] == list(GROUPS),
            "Missing or repeated group")
    m = [summary(int(r["n"]), int(r["sum_item_totals"]), int(r["sum_squared_item_totals"]))
         for r in rows]
    require([n for n, _, _ in m] == [111, 110, 110, 124], "Unexpected sample")
    mse = sum((n-1) * sd**2 for n, _, sd in m) / 451
    results = []
    for name, plus, minus in (("ai_label_on_human_reply", 1, 0),
                              ("ai_label_on_ai_reply", 3, 2),
                              ("correctly_labeled_ai_vs_human", 3, 0)):
        delta = m[plus][1] - m[minus][1]
        se = math.sqrt(mse * (1/m[plus][0] + 1/m[minus][0]))
        p = p_value(delta/se)
        results.append(dict(comparison=name, difference=f"{delta:.6f}", se=f"{se:.6f}",
                            lower_95=f"{delta-T95*se:.6f}", upper_95=f"{delta+T95*se:.6f}",
                            t=f"{delta/se:.6f}", df=451,
                            p_two_sided="<0.001" if p < .001 else f"{p:.3f}"))
    return results


def check_paper(rows, article):
    # Table 1, feeling-heard column. Pool raw counts, never rounded group means.
    paper = list(ElementTree.fromstring(article).iter("tr"))
    for factor, row_ids in (("actual_source", (1, 2)), ("shown_source", (4, 5))):
        for value, index in zip(("ai", "human"), row_ids):
            selected = [r for r in rows if r[factor] == value]
            _, mean, sd = summary(*(sum(r[k] for r in selected)
                                    for k in ("n", "sum_item_totals", "sum_squared_item_totals")))
            require(paper[index][1].text == f"{mean:.2f} ({sd:.2f})", "Published margin differs")


def reproduce(directory=None):
    manifest = read("sources.csv")
    require(len(manifest) == len({r["sha256"] for r in manifest}) == 7, "Incomplete manifest")
    inputs = {r["file"]: source(r, directory) for r in manifest}
    verify_instrument(inputs["Study Material.docx"])
    rows = cells(inputs["Being Heard by AI OSF.csv"])
    check_paper(rows, inputs["pnas.xml"])
    return {"cells.csv": serialize(rows), "contrasts.csv": serialize(contrasts(rows))}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Folder containing the seven pinned originals")
    parser.add_argument("--print-csv", action="store_true")
    args = parser.parse_args()
    for filename, result in reproduce(args.directory).items():
        if args.print_csv:
            print(filename, result, sep="\n", end="")
        else:
            require(result == (HERE / filename).read_text(encoding="utf-8"), f"{filename}: mismatch")
            print(f"Verified {filename}")
