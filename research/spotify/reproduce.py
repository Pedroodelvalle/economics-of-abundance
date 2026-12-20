"""Recompute the annual Spotify estimates from the SEC filing transcriptions."""
import argparse
import csv
import re
from decimal import Decimal, ROUND_HALF_UP
from io import StringIO
from pathlib import Path

HERE = Path(__file__).resolve().parent
YEARS = tuple(range(2019, 2026))
QUARTERS = tuple(f"{y}Q{q}" for y in YEARS for q in range(1, 5))
INTERIM = tuple(f"{y}Q{q}" for y in (2020, 2021, 2023, 2025) for q in range(1, 4))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def read_table(filename):
    with (HERE / filename).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def add(values, key, value):
    require(re.fullmatch(r"[1-9]\d*", value), f"{key}: expected a positive whole number")
    require(values.setdefault(key, int(value)) == int(value), f"{key}: conflicting reports")


def reported(rows):
    hours, users = {}, {}
    periods = sorted([f"{y}Q4" for y in YEARS] + list(INTERIM))
    require(sorted(r["period"] for r in rows) == periods, "Unexpected or missing filing")
    require(len({r["url"] for r in rows}) == len(rows), "Duplicate filing URL")
    for r in rows:
        period = r["period"]
        year, quarter = int(period[:4]), period[4:]
        require(r["url"].startswith("https://www.sec.gov/Archives/edgar/data/1639920/"),
                f"{period}: unreviewed filing source")
        add(users, period, r["mau_million"])
        if quarter == "Q4":
            require(r["form"] == "20-F" and not r["prior_year_mau_million"],
                    f"{period}: invalid annual input")
            add(hours, year, r["annual_hours_billion"])
        else:
            require(r["form"] == "6-K" and not r["annual_hours_billion"],
                    f"{period}: invalid interim input")
            add(users, f"{year - 1}{quarter}", r["prior_year_mau_million"])
    require(sorted(hours) == list(YEARS) and sorted(users) == list(QUARTERS),
            "Incomplete year or quarter")
    return hours, users


def estimate(billions, snapshots):
    require(len(snapshots) == 4 and all(m > 0 for m in snapshots) and billions > 0,
            "Expected four positive MAU counts and positive hours")
    mean = Decimal(sum(snapshots)) / 4
    ratio = Decimal(billions * 1000) / (12 * mean)
    return mean, ratio.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)


def reproduce():
    hours, users = reported(read_table("filings.csv"))
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["year", "annual_hours_billion", "q1_mau_million", "q2_mau_million",
                     "q3_mau_million", "q4_mau_million", "mean_mau_million",
                     "estimated_monthly_hours_per_mau"])
    for year in YEARS:
        snapshots = [users[f"{year}Q{q}"] for q in range(1, 5)]
        mean, ratio = estimate(hours[year], snapshots)
        # MAUs are rounded to millions. Preserve an exact average, including quarter units.
        writer.writerow([year, hours[year], *snapshots, f"{mean:.2f}", ratio])
    return output.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--print-csv", action="store_true", help="Print a candidate table")
    args = parser.parse_args()
    result = reproduce()
    if args.print_csv:
        print(result, end="")
    else:
        require(result == (HERE / "aggregates.csv").read_text(encoding="utf-8"),
                "Reproduced table disagrees with aggregates.csv")
        print("Verified all seven annual estimates from the SEC filing transcriptions.")
