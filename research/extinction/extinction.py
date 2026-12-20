"""Reproduce the all-cause subjective extinction median in Coleman et al., Study 2.

Only summary counts are saved. No third-party R code is executed.
"""
import argparse
import csv
from decimal import Decimal as D, ROUND_HALF_UP
import hashlib
from io import BytesIO, StringIO
from pathlib import Path
import re
from statistics import mean, median, stdev
from urllib.request import urlopen
from xml.etree import ElementTree
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
DOI = "https://doi.org/10.1038/s41598-026-39070-w"
FILES = {
    "data": ("https://osf.io/download/pbqsj/?version=1",
             "eb9586ba388ae88f81707d397a59acc07dad7aa022153a690cb720cea0e322e9"),
    "instrument": ("https://osf.io/download/8udr6/?version=1",
                   "c62d44d8897fb16c8ad80f0461b7b8be13f8f6753ade69c0edc6a76afb279580"),
    "analysis": ("https://osf.io/download/ecjnh/?version=2",
                 "ee00440883f05de37c3a4b9bb7f01b826e8e960e06094a884cdfa0ad0009c1c2"),
    "article": ("https://www.nature.com/articles/s41598-026-39070-w.pdf",
                "d5dc020794c8697dfdf795430d7d11df035b31de3a44b5703469b8de32901097"),
}
HEADER = ["study", "country", "field_month", "event", "cause", "horizon_years",
          "recruited", "excluded", "n", "below_5", "equal_5", "above_5", "median_pct", "article"]
DESIGN = ["2", "US", "2024-03", "permanent_human_extinction", "all_causes", "100"]


def check(ok, why):
    if not ok:
        raise ValueError(why)


def fetch(url):
    with urlopen(url, timeout=45) as response:
        return response.read()


def pinned(key, download):
    url, pin = FILES[key]
    data = download(url)
    check(hashlib.sha256(data).hexdigest() == pin, f"Unreviewed {key} revision")
    return data


def questionnaire(data):
    with ZipFile(BytesIO(data)) as archive:
        root = ElementTree.fromstring(archive.read("word/document.xml"))
    paragraphs = ["".join(t.text or "" for t in p.findall(".//{*}t")).strip()
                  for p in root.findall(".//{*}p")]
    i, = [i for i,p in enumerate(paragraphs) if p == "likelihood"]
    item = paragraphs[i+1]
    check(all(term in item for term in ("personally", "humanity will go extinct", "no human being",
          "ever live anymore", "next 100 years", "percent", "0 - 100")), "Question mismatch")


def observations(data):
    reader = csv.DictReader(StringIO(data.decode("utf-8-sig"), newline=""))
    check(all(reader.fieldnames.count(k)==1 for k in ("id","progress","attn","likelihood")), "Columns")
    seen = set()
    values = []
    for row in reader:
        check(row["id"] and row["id"] not in seen, "Repeated or missing row ID")
        seen.add(row["id"])
        # Study_2.R line 9, applied before looking at the outcome.
        if row["progress"] != "100" or row["attn"] != "1":
            continue
        check(row["likelihood"] not in ("", "NA", "CONSENT_REVOKED"), "Missing outcome")
        value = D(row["likelihood"])
        check(value.is_finite() and D(0) <= value <= D(100), "Invalid percent")
        values.append(value)
    return len(seen), values


def reconstruct(download=fetch):
    pinned("article", download)
    questionnaire(pinned("instrument", download))
    code = pinned("analysis", download).decode("utf-8")
    check(re.search(r"df\s*<-\s*filter\(raw_data,\s*progress == 100 & attn == 1\)",code)
          and "select(how_bad, likelihood)" in code, "Changed analysis instructions")
    recruited, values = observations(pinned("data", download))
    n = len(values)
    check((recruited,n) == (258,251), "Unexpected participant counts")
    middle = median(values)
    # Published checks are taken from the article's results on page 3.
    check(middle == 5, "Median mismatch")
    check([x.quantize(D("0.1"),rounding=ROUND_HALF_UP) for x in (mean(values),stdev(values))]
          == [D("15.4"), D("20.6")], "Published mean or SD mismatch")
    summary = StringIO()
    writer = csv.writer(summary, lineterminator="\n")
    writer.writerow(HEADER)
    writer.writerow([*DESIGN, recruited, recruited-n, n, sum(x<5 for x in values),
                     values.count(D(5)), sum(x>5 for x in values), middle, DOI])
    return summary.getvalue()


def validate(text):
    reader = csv.DictReader(StringIO(text))
    row, = list(reader)
    check(reader.fieldnames == HEADER and None not in row, "Schema mismatch")
    check([row[k] for k in HEADER[:6]] == DESIGN and row["article"] == DOI, "Different event or source")
    total, dropped, n, lt, eq, gt = [int(row[k]) for k in HEADER[6:12]]
    check((total,dropped,n) == (258,7,251) and total-dropped == n, "Denominator mismatch")
    check(min(lt,eq,gt) >= 0 and lt+eq+gt==n and n%2==1, "Bin counts")
    check(lt < (n+1)//2 <= lt+eq and D(row["median_pct"])==5, "Incorrect median rank")
    return row


def verify(online=False, download=fetch):
    text = (HERE / "extinction.csv").read_text(encoding="utf-8")
    row = validate(text)
    if online:
        check(reconstruct(download)==text, "Source and saved summary differ")
    return row


if __name__=="__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true")
    result = verify(parser.parse_args().online)
    print("US, March 2024, next 100 years, all causes, n", result["n"],
          "median subjective percent",result["median_pct"])
