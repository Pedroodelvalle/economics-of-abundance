"""Offline checks for the Netflix concentration calculation. Python 3.10+."""
import csv
from decimal import Decimal, ROUND_HALF_UP
from fractions import Fraction
import unittest

from reproduce import HERE, PERIODS, extract, fixed_hours, measure, percent
from same_half import build, compare, OTHER, points


class Method(unittest.TestCase):
    def test_ranking_and_ties(self):
        # 201 equal rows give 3 in the upper percentile and exactly 100 in the fixed cut.
        result = measure("fixture", [10] * 201)
        self.assertEqual(result["top1pct_rows"], 3)
        self.assertEqual(result["top1pct_hours"], 30)
        self.assertEqual(result["top100_hours"], 1000)
        self.assertEqual(result["named_hours"], 2010)
        self.assertEqual(result["top100_pct"], "49.75")
        self.assertEqual(result["top1pct_pct"], "1.49")

    def test_no_bonus_rank_when_count_divisible_by_100(self):
        values = [1] * 198 + [4, 10]
        result = measure("fixture", values)
        self.assertEqual(result["top1pct_rows"], 2)
        self.assertEqual(result["top1pct_hours"], 14)
        self.assertEqual(result["top100_hours"], 112)
        self.assertEqual(measure("fixture", reversed(values)), result)

    def test_invalid_inputs(self):
        for invalid in (0, -1, 1.5, None, "1", False):
            with self.assertRaises((ValueError, TypeError)):
                measure("fixture", [1] * 101 + [invalid])
        with self.assertRaises(ValueError):
            measure("fixture", [1] * 100)
        with self.assertRaisesRegex(ValueError, "workbook changed"):
            extract("2026H1", b"corrupt", "00" * 32)
        for pair in ((1, 0), (2, 1), (-1, 4)):
            with self.assertRaises(ValueError):
                percent(*pair)
        self.assertEqual(percent(1, 32), "3.13")

    def test_published_arithmetic(self):
        with (HERE / "aggregates.csv").open(encoding="utf-8", newline="") as stream:
            rows = list(csv.DictReader(stream))
        self.assertEqual(tuple(row["period"] for row in rows), PERIODS)
        for row in rows:
            n, k = int(row["named_rows"]), int(row["top1pct_rows"])
            self.assertTrue(100 * (k - 1) < n <= 100 * k)
            self.assertGreater(int(row["hour_rank_100"]), int(row["hour_rank_101"]))
            self.assertGreater(int(row["hour_rank_k"]), int(row["hour_rank_k_plus_one"]))
            total = int(row["named_hours"])
            fixed, varying = int(row["top100_hours"]), int(row["top1pct_hours"])
            self.assertTrue(0 < fixed < varying < total)
            for numerator, field in [(fixed, "top100_pct"), (varying, "top1pct_pct")]:
                # Independent exact integer check of half-up percentage rounding.
                quotient, remainder = divmod(10000 * numerator, total)
                rounded = quotient + int(2 * remainder >= total)
                self.assertEqual(f"{rounded // 100}.{rounded % 100:02}", row[field])

    def test_fixed_prefixes_and_ties(self):
        self.assertEqual(fixed_hours([2, 9, 3, 3], (1, 2, 3, 4)),
                         {"top1_hours": 9, "top2_hours": 12, "top3_hours": 15, "top4_hours": 17})
        for ranks in ((1, 1), (0,), (-1,), (True,), (1, 3), (1.5,), ()):
            with self.assertRaises(ValueError):
                fixed_hours([9, 8], ranks)
        with self.assertRaises(ValueError):
            fixed_hours([None], (1,))
        self.assertEqual(points(Fraction(-1, 2000)), "-0.001")
        self.assertEqual(points(Fraction(1, 2001)), "0.000")

    def test_all_year_pairs(self):
        # Independent decimal check of all signed changes, both group sizes and both bases.
        self.assertEqual(build(), (HERE / "same-half.csv").read_text(encoding="utf-8"))
        with (HERE / "aggregates.csv").open() as f:
            published = {r["period"]: r for r in csv.DictReader(f)}
        with (HERE / "same-half.csv").open() as f:
            comparisons = list(csv.DictReader(f))
        self.assertEqual(len(comparisons), 6)
        self.assertEqual([r["later"] for r in comparisons], list(PERIODS[2:] + PERIODS[-2:]))
        def pp(x):
            return str(x.quantize(Decimal("0.001"), rounding=ROUND_HALF_UP))
        for i, pair in enumerate(comparisons):
            group = i >= 4
            self.assertEqual(pair["denominator"], "named_plus_other" if group else "named")
            a, b = published[pair["earlier"]], published[pair["later"]]
            k1, k2 = a["top1pct_rows"], b["top1pct_rows"]
            self.assertEqual([pair["k_earlier"], pair["k_later"]], [k1, k2])
            def at(row, rank):
                t = int(row["named_hours"]) + (OTHER[row["period"]] if group else 0)
                return Decimal(row[f"top{rank}_hours"]) * 100 / t
            self.assertEqual(pair["top_one_percent_pp"], pp(at(b, k2) - at(a, k1)))
            self.assertEqual(pair["fixed_earlier_k_pp"], pp(at(b, k1) - at(a, k1)))
            self.assertEqual(pair["fixed_later_k_pp"], pp(at(b, k2) - at(a, k2)))
            self.assertEqual(pair["fixed_100_pp"], pp(at(b, 100) - at(a, 100)))
            self.assertEqual(pair["width_at_earlier_date_pp"], pp(at(a, k2) - at(a, k1)))
            self.assertEqual(pair["width_at_later_date_pp"], pp(at(b, k2) - at(b, k1)))
        last = comparisons[3]
        self.assertEqual((last["top_one_percent_pp"], last["fixed_earlier_k_pp"],
                          last["fixed_later_k_pp"], last["fixed_100_pp"]),
                         ("0.724", "-0.157", "-0.219", "0.071"))

    def test_no_unmatched_halves_or_unavailable_hours(self):
        with (HERE / "aggregates.csv").open() as f:
            rows = list(csv.DictReader(f))
        for args in [(rows[0], rows[1]), (rows[0], rows[2], True), (rows[0], rows[-1]),
                     (rows[3], {**rows[5], "top174_hours": "10"}),
                     (rows[3], {**rows[5], "top162_hours": "1"})]:
            with self.assertRaises(ValueError):
                compare(*args)

    def test_against_release_totals(self):
        with (HERE / "aggregates.csv").open(encoding="utf-8", newline="") as stream:
            rows = list(csv.DictReader(stream))
        for row in rows[:4]:
            self.assertEqual(row["grouped_hours_in_file"], "")
        self.assertEqual(int(rows[4]["grouped_hours_in_file"]), 659000000 + 98200000)
        self.assertEqual(int(rows[5]["grouped_hours_in_file"]), 757000000 + 102900000)
        # Release summaries for 2023 H2–2025 H1 are approximate or "over" thresholds.
        self.assertEqual(round(int(rows[0]["named_hours"]) / 10**9), 90)
        for row, minimum in zip(rows[1:4], [94, 94, 95]):
            self.assertGreater(int(row["named_hours"]), minimum * 10**9)
        for row, lower in zip(rows[4:], [96, 97]):
            full = int(row["named_hours"]) + int(row["grouped_hours_in_file"])
            self.assertTrue(lower * 10**9 <= full < (lower + 1) * 10**9)


if __name__ == "__main__":
    unittest.main()
