"""Optional independent re-extraction with openpyxl 3.1.5, SQLite and integer ratios."""

import argparse
import csv
from hashlib import sha256
from io import BytesIO
from pathlib import Path
import re
import sqlite3
from urllib.request import urlopen

from openpyxl import load_workbook

from same_half import OTHER

HERE = Path(__file__).resolve().parent


def check(actual, expected, where):
    if actual != expected:
        raise ValueError(f"{where}: expected {expected!r}, obtained {actual!r}")


def share(numerator, denominator):
    whole, remainder = divmod(numerator * 10000, denominator)
    whole += int(2 * remainder >= denominator)
    return f"{whole // 100}.{whole % 100:02d}"


def table(filename):
    with (HERE / filename).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def verify(directory=None):
    observations = table("aggregates.csv")
    sources = table("sources.csv")
    check(len(sources), 6, "source count")
    check(len(observations), 6, "observation count")
    other_hours = {}
    db = sqlite3.connect(":memory:")
    db.execute("CREATE TABLE viewing(hours INTEGER NOT NULL)")
    for source, row in zip(sources, observations):
        period = source["period"]
        check(period, row["period"], "period")
        if directory is None:
            with urlopen(source["xlsx"], timeout=60) as f:
                raw = f.read()
        else:
            raw = (directory / f"{period}.xlsx").read_bytes()
        check(sha256(raw).hexdigest(), source["sha256"], period)
        book = load_workbook(BytesIO(raw), data_only=True, read_only=True)
        db.execute("DELETE FROM viewing")
        grouped = 0
        for sheet in book.worksheets:
            for values in sheet.iter_rows(min_row=7, min_col=2, max_col=7, values_only=True):
                title, _, _, hours, _, views = values
                # Alternate inclusion rule. Numeric Views identifies individual rows.
                if type(views) is int:
                    check(type(hours), int, period)
                    db.execute("INSERT INTO viewing VALUES (?)", (hours,))
                elif type(hours) is int:
                    check(title in {"Other Movies", "Other Shows"}, True, period)
                    grouped += hours
                elif title is not None:
                    match = re.search(r'in (20\d\d) (H[12]) totalled ([\d,]+) view hours\.', title)
                    if not match:
                        raise ValueError(f"{period}: unexpected footnote")
                    past = match[1] + match[2]
                    amount = int(match[3].replace(",", ""))
                    check(other_hours.setdefault(past, amount), amount, past)
        book.close()
        if grouped:
            other_hours[period] = grouped
        check(grouped, int(row["grouped_hours_in_file"] or 0), period)
        n, total = db.execute("SELECT COUNT(*), SUM(hours) FROM viewing").fetchone()
        check(n, int(row["named_rows"]), period)
        check(total, int(row["named_hours"]), period)
        k = next(i for i in range(1, n) if i * 100 >= n)
        check(k, int(row["top1pct_rows"]), period)
        # Every one-percent rank observed in the six reports, held fixed in turn.
        for limit in {int(x["top1pct_rows"]) for x in observations}:
            subtotal, = db.execute(
                "SELECT SUM(hours) FROM (SELECT hours FROM viewing ORDER BY hours DESC LIMIT ?)",
                (limit,)
            ).fetchone()
            check(subtotal, int(row[f"top{limit}_hours"]), f"{period} at {limit}")
        for prefix, limit, last, first in (
            ("top100", 100, "100", "101"), ("top1pct", k, "k", "k_plus_one")
        ):
            subtotal, low = db.execute(
                "SELECT SUM(hours), MIN(hours) FROM "
                "(SELECT hours FROM viewing ORDER BY hours DESC LIMIT ?)", (limit,)
            ).fetchone()
            below = db.execute(
                "SELECT hours FROM viewing ORDER BY hours DESC LIMIT 1 OFFSET ?", (limit,)
            ).fetchone()[0]
            check(low, int(row["hour_rank_" + last]), period)
            check(below, int(row["hour_rank_" + first]), period)
            check(subtotal, int(row[prefix + "_hours"]), period)
            check(share(subtotal, total), row[prefix + "_pct"], period)
    db.close()
    check(other_hours, OTHER, "grouped rows including backfills")
    print("All six reports and fixed cutoffs agree with aggregates.csv.")
    print("Sensitivity with Other in denominator only")
    for row in observations:
        period = row["period"]
        if period in other_hours:
            total = int(row["named_hours"]) + other_hours[period]
            print(period, total, share(int(row["top100_hours"]), total),
                  share(int(row["top1pct_hours"]), total))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Use local files such as 2024H1.xlsx")
    verify(parser.parse_args().directory)
