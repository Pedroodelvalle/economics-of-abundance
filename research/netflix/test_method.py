"""Offline checks for the Netflix concentration calculation. Python 3.10+."""
import csv
import unittest

from reproduce import HERE, PERIODS, extract, measure, percent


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
