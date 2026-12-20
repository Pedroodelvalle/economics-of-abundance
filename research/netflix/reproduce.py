"""Verify the published Netflix observation table using Python 3.10+ (stdlib)."""

import argparse
import csv
from decimal import Decimal, ROUND_HALF_UP
from hashlib import sha256
from io import BytesIO, StringIO
from pathlib import Path
from urllib.request import urlopen
from xml.etree import ElementTree as ET
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
PERIODS = ("2023H2", "2024H1", "2024H2", "2025H1", "2025H2", "2026H1")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def percent(numerator, denominator):
    require(0 <= numerator <= denominator and denominator > 0, "Invalid share")
    value = Decimal(100 * numerator) / denominator
    return str(value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def measure(period, hours):
    """One value per separately reported line, independent of worksheet order."""
    ranked = sorted(hours, reverse=True)
    n = len(ranked)
    require(n > 100 and all(type(h) is int and h > 0 for h in ranked), period)
    total = sum(ranked)
    k = (n + 99) // 100  # Smallest integer covering at least one percent of rows.
    top100 = sum(ranked[:100])
    top1pct = sum(ranked[:k])
    return {
        "period": period,
        "named_rows": n,
        "named_hours": total,
        "top100_hours": top100,
        "top100_pct": percent(top100, total),
        "top1pct_rows": k,
        "top1pct_hours": top1pct,
        "top1pct_pct": percent(top1pct, total),
        "hour_rank_100": ranked[99],
        "hour_rank_101": ranked[100],
        "hour_rank_k": ranked[k - 1],
        "hour_rank_k_plus_one": ranked[k],
    }


def fixed_hours(hours, ranks):
    """Take the same number of rows in every report, ties included up to k."""
    ordered = sorted(hours, reverse=True)
    require(all(type(n) is int and n > 0 for n in ordered), "Invalid watch time")
    require(ranks and len(ranks) == len(set(ranks)), "Expected distinct cutoffs")
    require(all(type(k) is int and 0 < k <= len(ordered) for k in ranks), "Invalid cutoff")
    return {f"top{k}_hours": sum(ordered[:k]) for k in ranks}


def cells(row, strings):
    for cell in row.findall("{*}c"):
        value = cell.findtext("{*}v")
        if value is None:
            continue
        require(cell.find("{*}f") is None, "Unreviewed formula")
        column = cell.get("r").rstrip("0123456789")
        yield column, strings[int(value)] if cell.get("t") == "s" else value


def extract(period, raw, digest):
    require(sha256(raw).hexdigest() == digest, f"{period}: workbook changed")
    expected_tabs = ("TV", "Film") if period < "2025H1" else ("Shows", "Movies")
    months = "January to June" if period.endswith("H1") else "July to December"
    grouped = period >= "2025H2"
    hours, grouped_hours = [], []
    with ZipFile(BytesIO(raw)) as book:
        def xml(name):
            return ET.fromstring(book.read(f"xl/{name}.xml"))

        tabs = tuple(tab.get("name") for tab in xml("workbook").find("{*}sheets"))
        require(tabs == expected_tabs, f"{period}: unexpected worksheets")
        strings = ["".join(si.itertext()) for si in xml("sharedStrings")]
        for i, tab in enumerate(tabs, 1):
            sheet = xml(f"worksheets/sheet{i}").find("{*}sheetData")
            other = "Other " + tab
            label = f"Views from {months} {period[:4]}" + ("* (see footnote)" if grouped else "")
            headers = {}
            subtotal, notes, entries = [], [], []
            for row in sheet:
                pos = int(row.get("r"))
                c = dict(cells(row, strings))
                if not c:
                    continue
                if pos <= 6:
                    headers[pos] = c
                    continue
                context = f"{period}/{tab}/{pos}"
                title = c.get("B", "")
                require(bool(title.strip()), f"{context}: missing title")
                if grouped and set(c) == {"B"} and title.startswith("*"):
                    require("<50k views" in title, f"{context}: footnote changed")
                    notes.append(title)
                    continue
                value = int(c["E"])
                require(value > 0 and value % 100000 == 0, f"{context}: hours")
                if title == other:
                    require(grouped and c["C"] == c["G"] == "*", f"{context}: group")
                    subtotal.append(value)
                    continue
                require(c["C"] in ("Yes", "No"), f"{context}: availability")
                views = int(c["G"])
                require(views > 0 and views % 100000 == 0, f"{context}: views")
                entries.append(value)
            require(headers[3]["B"] == label, f"{period}: reporting period")
            require(headers[6]["B"] == "Title" and headers[6]["E"] == "Hours Viewed"
                    and headers[6]["G"] == "Views", f"{period}: headers")
            require(len(subtotal) == len(notes) == int(grouped), f"{period}: grouping")
            require(len(entries) > 100, f"{period}/{tab}: truncated worksheet")
            hours.extend(entries)
            grouped_hours.extend(subtotal)
    return {**measure(period, hours), "grouped_hours_in_file": sum(grouped_hours) if grouped else "",
            **fixed_hours(hours, (156, 160, 162, 165, 174))}


def reproduce(directory=None):
    with (HERE / "sources.csv").open(encoding="utf-8", newline="") as stream:
        sources = list(csv.DictReader(stream))
    require(tuple(row["period"] for row in sources) == PERIODS, "Unexpected periods")
    observations = []
    for source in sources:
        period = source["period"]
        if directory is None:
            url = source["xlsx"]
            require(url.startswith("https://assets.ctfassets.net/4cd45et68cgf/"),
                    f"{period}: unreviewed source")
            with urlopen(url, timeout=60) as response:
                raw = response.read()
        else:
            raw = (directory / f"{period}.xlsx").read_bytes()
        observations.append(extract(period, raw, source["sha256"]))
    out = StringIO()
    writer = csv.DictWriter(out, fieldnames=observations[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(observations)
    return out.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Use local files such as 2024H1.xlsx")
    parser.add_argument("--print-csv", action="store_true", help="Print a candidate table instead of checking")
    args = parser.parse_args()
    actual = reproduce(args.directory)
    if args.print_csv:
        print(actual, end="")
    else:
        expected = (HERE / "aggregates.csv").read_text(encoding="utf-8")
        require(actual == expected, "Reproduced table disagrees with aggregates.csv")
        print("Verified all six pinned workbooks and all published aggregate fields.")
