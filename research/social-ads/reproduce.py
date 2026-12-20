"""Check reported Facebook ad effects against two copies of Bakshy et al. (2012)."""
import argparse
from csv import reader
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import unicodedata
from urllib.request import Request, urlopen

HERE = Path(__file__).resolve().parent
SOURCES = {
    "Bakshy-acm.pdf": "https://www.cs.tau.ac.il/~fiat/cgt12/EC_2012/docs/p146.pdf",
    "Bakshy-arxiv.pdf": "https://arxiv.org/pdf/1206.4327v1",
}
HEADERS = {
    "samples.csv": "experiment,users,ad_ids,user_ad_pairs",
    "estimates.csv": "experiment,eligible_friends,shown_control,shown_treatment,outcome,relative_lift_pct,lower_95_pct,upper_95_pct",
    "ties.csv": "experiment,eligible_friends,outcome,lower_contact_share,higher_contact_share,difference_in_risk_ratios,lower_95,upper_95",
}
OUTCOMES = ("click", "page_like")
CONTRASTS = ("1212", "1312", "2101")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def csv_rows(name, header):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        rows = list(reader(f))
    require(rows and rows[0] == header.split(","), "Header mismatch in " + name)
    require(all(len(r) == len(rows[0]) for r in rows), "Malformed row in " + name)
    return rows[1:]


def manifest():
    rows = csv_rows("sources.csv", "file,url,sha256,locator,retrieved_utc")
    require([r[0] for r in rows] == list(SOURCES), "Unexpected documents")
    for name, url, digest, locator, date in rows:
        require(SOURCES[name] == url and re.fullmatch("[a-f0-9]{64}", digest)
                and locator and date == "2026-12-20", "Unreviewed source")
    return rows


def source(row, directory):
    name, url, digest = row[:3]
    require(SOURCES.get(name) == url, "Unreviewed source")
    if directory is None:
        request = Request(url, headers={"User-Agent": "EconomicsOfAbundanceReplication/1.0"})
        with urlopen(request, timeout=60) as response:
            require(response.url.startswith("https://"), "Insecure redirect")
            raw = response.read()
    else:
        raw = (directory / name).read_bytes()
    require(sha256(raw).hexdigest() == digest and raw.startswith(b"%PDF-"),
            "PDF hash or format changed for " + name)
    return raw


def normalize(text):
    value = re.sub(r"-\s*\n\s*", "", unicodedata.normalize("NFKC", text))
    return " ".join(value.split())


def between(text, start, stop):
    require(text.count(start) == 1, "Missing or ambiguous start: " + start)
    rest = text.split(start)[1]
    require(stop in rest, "Missing end: " + stop)
    return rest.split(stop, 1)[0]


def extract(raw):
    result = subprocess.run(["pdftotext", "-layout", "-enc", "UTF-8", "-", "-"],
                            input=raw, stdout=subprocess.PIPE, check=True)
    pages = [normalize(p) for p in result.stdout.decode("utf-8").split("\f")]
    text = " ".join(pages)
    for anchor in ("during a short period in 2011", "95% bootstrap percentile confidence intervals using R = 500",
                   "same location and typeface", "90 day period prior", "25th and 75th percentiles",
                   "p > 0.1 for clicks, p > 0.3 for likes"):
        require(anchor in text, "Method or scope changed: " + anchor)
    samples = []
    for i, page in enumerate((pages[6], pages[9]), 1):
        hits = re.findall(r"([\d,]+) users, ([\d,]+) ads? IDs, and ([\d,]+) (?:distinct )?user.ad pairs\.", page)
        require(len(hits) == 1, "Ambiguous study totals")
        samples.append([str(i)] + [s.replace(",", "") for s in hits[0]])
    passages = (
        between(pages[7], "with two affiliated peers, displaying a second peer", "When there were three affiliated peers"),
        between(pages[7], "When there were three affiliated peers", "The cue"),
        between(pages[9], "users with a single affiliated peer, referring to that peer", "This provides evidence"),
    )
    estimates = []
    # The article prints one closing bracket and parenthesis in reverse order.
    pattern = r"(\d+\.\d)% \(CI = \[(\d+\.\d)%, (\d+\.\d)%(?:\]\)|\)\])"
    for code, sentence in zip(CONTRASTS, passages):
        numbers = re.findall(pattern, sentence)
        require(len(numbers) == 2 and 0 <= sentence.find("click rate") < sentence.find("like rate"),
                "Expected two ordered relative effects")
        for outcome, triple in zip(OUTCOMES, numbers):
            estimates.append([*code, outcome, *triple])
    passage = between(pages[11], "consider ad", "That is, the relative increase")
    shares = re.findall(r"Wij = ([\d.]+) ", passage)
    differences = re.findall(r"risk ratio difference of (0\.\d{3}), CI = \[(0\.\d{3}), (0\.\d{3})\]", passage)
    require(shares == ["0", "0.045"] and len(differences) == 2
            and 0 <= passage.find("click risk ratio") < passage.find("like risk ratio"),
            "Expected two modeled differences in risk ratios")
    ties = [["2", "1", outcome, *shares, *triple] for outcome, triple in zip(OUTCOMES, differences)]
    return {"samples.csv": samples, "estimates.csv": estimates, "ties.csv": ties}


def validate(tables):
    samples = tables["samples.csv"]
    effects = tables["estimates.csv"]
    ties = tables["ties.csv"]
    require([r[0] for r in samples] == ["1", "2"], "Expected each study once")
    for _, users, ads, pairs in samples:
        require(0 < max(int(users), int(ads)) <= int(pairs) <= int(users)*int(ads)
                and min(int(users), int(ads)) > 0, "Impossible sample size")
    require([r[:-3] for r in effects] == [[*k, y] for k in CONTRASTS for y in OUTCOMES],
            "Wrong randomized comparison or endpoint")
    require([r[:-3] for r in ties] == [["2", "1", y, "0", "0.045"] for y in OUTCOMES],
            "Wrong relationship contrast")
    for rows, pattern in ((effects, r"\d+\.\d"), (ties, r"0\.\d{3}")):
        for row in rows:
            require(all(re.fullmatch(pattern, s) for s in row[-3:]), "Units or precision")
            point, lower, upper = map(float, row[-3:])
            require(lower < point < upper, "Invalid bounds for this report")
    return tables


def verify(observed, expected):
    for name in HEADERS:
        require(observed[name] == expected[name], "Report differs from " + name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Local copies of the two PDFs")
    args = parser.parse_args()
    targets = validate({key: csv_rows(key, header) for key, header in HEADERS.items()})
    for record in manifest():
        verified = validate(extract(source(record, args.directory)))
        verify(verified, targets)
        print(record[0], "verified. Matched 2 samples, 6 relative lifts and 2 differences in risk ratios.")
