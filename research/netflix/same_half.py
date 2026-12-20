"""Compare the reporting cutoff against both endpoints, with no intermediate rounding."""
import csv
from fractions import Fraction
from io import StringIO

from reproduce import HERE, PERIODS, require


# Two backfilled notes and two explicit totals, independently read in crosscheck.py.
OTHER = {"2024H2": 581200000, "2025H1": 662600000,
         "2025H2": 757200000, "2026H1": 859900000}


def points(value):
    """Signed percentage points, three decimals, round half away from zero."""
    n, r = divmod(abs(value.numerator) * 1000, value.denominator)
    n += int(2 * r >= value.denominator)
    sign = "-" if value < 0 and n else ""
    return f"{sign}{n // 1000}.{n % 1000:03}"


def compare(a, b, add_other=False):
    previous, current = a["period"], b["period"]
    require(previous in PERIODS and current in PERIODS and
            PERIODS.index(current) - PERIODS.index(previous) == 2, "Not a same-half pair")
    k1, k2 = int(a["top1pct_rows"]), int(b["top1pct_rows"])
    for row in (a, b):
        k = int(row["top1pct_rows"])
        require(k == (int(row["named_rows"]) + 99) // 100, "Invalid one-percent group")
        require(row["top1pct_hours"] == row[f"top{k}_hours"], "Cutoff and percentile disagree")
        require(not add_other or row["period"] in OTHER, "Grouped hours unavailable")
        counts = [int(row[f"top{k}_hours"]) for k in sorted({100, k1, k2})]
        require(all(x < y for x, y in zip([0, *counts], [*counts, int(row["named_hours"])])),
                "Inconsistent nested ranks")

    def share(row, rank):
        hours = int(row["named_hours"])
        if add_other:
            hours += OTHER[row["period"]]
        return Fraction(100 * int(row[f"top{rank}_hours"]), hours)

    variable = share(b, k2) - share(a, k1)
    fixed_old = share(b, k1) - share(a, k1)
    fixed_new = share(b, k2) - share(a, k2)
    width_current = share(b, k2) - share(b, k1)
    width_previous = share(a, k2) - share(a, k1)
    require(variable == fixed_old + width_current == fixed_new + width_previous,
            "Cutoff decomposition failed")
    return dict(earlier=previous, later=current,
                denominator="named_plus_other" if add_other else "named",
                k_earlier=k1, k_later=k2,
                top_one_percent_pp=points(variable),
                fixed_earlier_k_pp=points(fixed_old),
                width_at_later_date_pp=points(width_current),
                fixed_later_k_pp=points(fixed_new),
                width_at_earlier_date_pp=points(width_previous),
                fixed_100_pp=points(share(b, 100) - share(a, 100)))


def build():
    with (HERE / "aggregates.csv").open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f))
    require(tuple(r["period"] for r in rows) == PERIODS, "Wrong coverage")
    output = []
    for grouped in (False, True):
        for a, b in zip(rows[:-2], rows[2:], strict=True):
            if grouped and (a["period"] not in OTHER or b["period"] not in OTHER):
                continue
            output.append(compare(a, b, grouped))
    dest = StringIO()
    writer = csv.DictWriter(dest, fieldnames=output[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(output)
    return dest.getvalue()


if __name__ == "__main__":
    print(build(), end="")
