"""Compare each reported number with the pinned Spotify investor PDFs using Poppler."""
import argparse
import hashlib
import re
import subprocess
from pathlib import Path
from urllib.request import urlopen

from reproduce import QUARTERS, YEARS, add, read_table, reported, require


def load_pdf(source, directory):
    key, url = source["doc_id"], source["url"]
    require(re.fullmatch(r"[a-z0-9-]+", key), "Invalid document identifier")
    require(url.startswith("https://s29.q4cdn.com/175625835/files/"),
            f"{key}: unreviewed document source")
    if directory is None:
        with urlopen(url, timeout=60) as response:
            raw = response.read()
    else:
        raw = (directory / f"{key}.pdf").read_bytes()
    require(hashlib.sha256(raw).hexdigest() == source["sha256"], f"{key}: SHA-256 mismatch")
    return raw


def page(raw, number):
    process = subprocess.run(["pdftotext", "-layout", "-f", number, "-l", number,
                              "-enc", "UTF-8", "-", "-"],
                             input=raw, stdout=subprocess.PIPE, check=True)
    return " ".join(process.stdout.decode("utf-8").split())


def match_one(pattern, text, key):
    hits = re.findall(pattern, text)
    require(len(hits) == 1, f"{key}: expected exactly one matching disclosure")
    return hits[0]


def extract(source, raw, hours, users):
    period, kind = source["period"], source["kind"]
    year, q = int(period[:4]), int(period[-1])
    data = page(raw, source["mau_page"])
    if kind == "annual":
        usage = page(raw, source["hours_page"])
        amount = match_one(r"our audience streamed (\d+) billion hours of content "
                           rf"for the year ended December 31, {year}\b", usage, period)
        add(hours, year, amount)
        require("greater than zero milliseconds in the last thirty days from "
                "the period-end indicated" in data, f"{period}: review MAU definition")
        add(users, period, match_one(rf"MAUs were (\d+) million as of December 31, {year}\b",
                                     data, period))
    elif kind == "deck":
        heading = f"Q4 {year - 1} " + " ".join(f"Q{i} {year}" for i in range(1, 5))
        require(heading in data and "USERS (M)" in data, f"{year}: review deck columns")
        counts = match_one(r'Total Monthly Active Users \("MAUs"\) '
                           r'(\d+) (\d+) (\d+) (\d+) (\d+)\b', data, period)
        add(users, f"{year - 1}Q4", counts[0])
        for i, value in enumerate(counts[1:], 1):
            add(users, f"{year}Q{i}", value)
    elif kind == "letter":
        add(users, period, match_one(r"MAUs grew \d+% Y/Y to (\d+) million", data, period))
    elif kind == "interim":
        date = {1: "March 31", 2: "June 30", 3: "September 30"}[q]
        current, previous = match_one(
            rf"MAUs were (\d+) million as of {date}, {year} and "
            rf"(\d+) million as of {date}, {year - 1}\b", data, period)
        add(users, period, current)
        if year - 1 in YEARS:
            add(users, f"{year - 1}Q{q}", previous)
    else:
        raise ValueError(f"{period}: unrecognized document kind")


def crosscheck(directory=None):
    sources = read_table("sources.csv")
    require(len(sources) == len({s["sha256"] for s in sources}) == 19,
            "Expected 19 unique investor PDFs")
    hours, users = {}, {}
    for source in sources:
        extract(source, load_pdf(source, directory), hours, users)
    require(sorted(hours) == list(YEARS) and sorted(users) == list(QUARTERS),
            "Incomplete investor PDF coverage")
    require((hours, users) == reported(read_table("filings.csv")),
            "Investor PDFs disagree with SEC data")
    rows = read_table("aggregates.csv")
    require([int(r["year"]) for r in rows] == list(YEARS), "Unexpected annual series")
    for row in rows:
        year = int(row["year"])
        qsum = sum(users[f"{year}Q{q}"] for q in range(1, 5))
        # Independently derive the rounded number of tenths with integer arithmetic.
        numerator, denominator = hours[year] * 10000, 3 * qsum
        tenths = (2 * numerator + denominator) // (2 * denominator)
        expected = f"{tenths // 10}.{tenths % 10}"
        require(row["estimated_monthly_hours_per_mau"] == expected,
                f"{year}: independently computed estimate differs")
    print("Verified 19 SHA-256 digests, seven totals, 28 MAU counts and seven estimates.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Local folder containing doc_id.pdf files")
    crosscheck(parser.parse_args().directory)
