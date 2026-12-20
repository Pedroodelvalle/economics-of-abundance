"""Check NVIDIA fiscal Q3 Data Center revenue against two quarterly exhibits.

Runs offline by default. Optional live PDF check requires Poppler's pdftotext.
The SEC transcription and the quarterly exhibits come from the same issuer.
"""
import argparse
import csv
from datetime import date
from decimal import Decimal
from hashlib import sha256
from io import StringIO
from pathlib import Path
import re
from subprocess import run
from urllib.request import urlopen

RAW = Path(__file__).resolve().parent / "raw"
BASE = "https://s201.q4cdn.com/141608511/files/doc_financials/"
EXHIBITS = {
    "FY25Q2": (BASE + "2025/Q225/Rev_by_Mkt_Qtrly_Trend_Q225.pdf",
               "5c78971d7fdc44338a93014671a7922685e4402d6c68825d94fc0d48915533c8"),
    "FY27Q3": (BASE + "2027/Q327/Rev-by-Mkt-Qtrly-Trend-Q327.pdf",
               "52c58e2f3552bcd41cd5d87589d117ab2196e3df851e53c4d89a752d12a8361e"),
}
PERIODS = [(year, q) for year in range(2023, 2028) for q in range(1, 5)
           if (2023, 3) <= (year, q) <= (2027, 3)]
EXPECTED = {"FY25Q2": PERIODS[7::-1], "FY27Q3": PERIODS[6:]}
DATES = [date(2022, 10, 30), date(2023, 10, 29), date(2024, 10, 27),
         date(2025, 10, 26), date(2026, 10, 25)]
HEADERS = ["exhibit", "fiscal_year", "quarter", "data_center_usd_m", "total_usd_m"]


def require(condition, message):
    if not condition:
        raise ValueError(message)


def extract_pdf(report, pdf):
    require(sha256(pdf).hexdigest() == EXHIBITS[report][1], "Unreviewed PDF")
    text = run(["pdftotext", "-layout", "-", "-"], input=pdf,
               capture_output=True, check=True).stdout.decode("utf-8")
    header, = (s for s in text.splitlines() if "($ in millions)" in s)
    if report == "FY25Q2":
        periods = [(2000 + int(y), int(q)) for q, y in re.findall(r"Q(\d)\s+FY(\d\d)", header)]
    else:
        years = [int(y) for y in re.findall(r"Fiscal\s+(\d{4})", text)]
        quarters = [int(q) for q in re.findall(r"Q(\d)\b", header)]
        periods = [(years[i // 4], q) for i, q in enumerate(quarters)]
    require(periods == EXPECTED[report], "Unexpected order or coverage")

    def values(label):
        line, = (s.strip()[len(label):] for s in text.splitlines() if s.strip().startswith(label))
        cells = line.split()
        require(len(cells) == len(periods), "Missing cell")
        require(all(re.fullmatch(r"\$\d{1,3}(?:,\d{3})+", v) for v in cells), "Unexpected unit")
        return [int(v[1:].replace(",", "")) for v in cells]

    return [(report, year, f"Q{q}", dc, total) for (year, q), dc, total in
            zip(periods, values("Data Center"), values("TOTAL"))]


def read_csv(name):
    with (RAW / name).open(newline="", encoding="utf-8") as data:
        return list(csv.DictReader(data))


def validate(filings, quarterly):
    merged = {}
    for report in EXHIBITS:
        rows = [r for r in quarterly if r["exhibit"] == report]
        periods = [(int(r["fiscal_year"]), int(r["quarter"].removeprefix("Q"))) for r in rows]
        require(periods == EXPECTED[report], f"Unexpected order or coverage in {report}")
        for key, row in zip(periods, rows):
            pair = int(row["data_center_usd_m"]), int(row["total_usd_m"])
            require(row["quarter"] == f"Q{key[1]}" and 0 < pair[0] < pair[1], f"Invalid values for {key}")
            require(merged.setdefault(key, pair) == pair, f"Overlapping exhibits disagree for {key}")
    require(sorted(merged) == PERIODS and len(quarterly) == 19, "Incomplete quarterly source")
    require(len(filings) == 5, "Expected five 10-Qs")
    prefix = "https://www.sec.gov/Archives/edgar/data/1045810/0001045810"
    result = []
    for row, day, note, accession in zip(filings, DATES, (15, 15, 14, 13, 13), (166, 227, 316, 230, 101)):
        fy = day.year + 1
        require(row["fiscal_year"] == str(fy) and row["period_end"] == day.isoformat()
                and row["quarter"] == "Q3" and row["note"] == str(note), f"Incorrect period for FY{fy}")
        url = f"{prefix}{day:%y}{accession:06d}/nvda-{day:%Y%m%d}.htm"
        require(row["filing"] == url, f"Incorrect filing for FY{fy}")
        pair = int(row["data_center_usd_m"]), int(row["total_usd_m"])
        require(pair == merged[fy, 3], f"Quarterly exhibit disagrees with FY{fy} filing")
        if result:
            require(int(row["prior_year_data_center_usd_m"]) == result[-1], f"Prior year mismatch for FY{fy}")
        result.append(pair[0])
    return result


def exhibit_csv(fetch):
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(HEADERS)
    for report, (url, _) in EXHIBITS.items():
        writer.writerows(extract_pdf(report, fetch(url)))
    return output.getvalue()


def download(url):
    with urlopen(url, timeout=30) as source:
        return source.read()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true", help="Check both SHA-256 pinned NVIDIA PDFs")
    args = parser.parse_args()
    if args.online:
        require(exhibit_csv(download) == (RAW / "nvidia-trends.csv").read_text(), "PDF transcription changed")
    values = validate(read_csv("nvidia-q3.csv"), read_csv("nvidia-trends.csv"))
    print("Q3 FY2023–FY2027 USD millions", *values)
    print("Q3 FY2027 / Q3 FY2023", Decimal(values[-1]) / Decimal(values[0]))
