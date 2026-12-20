"""Offline checks on the released Spotify data, transformations and failure behavior."""
import unittest
from decimal import Decimal
from unittest.mock import patch

from crosscheck import load_pdf
from reproduce import HERE, estimate, read_table, reported, reproduce


class SpotifyTest(unittest.TestCase):
    def test_complete_release(self):
        self.assertEqual(reproduce(), (HERE / "aggregates.csv").read_text(encoding="utf-8"))
        hours, users = reported(read_table("filings.csv"))
        self.assertEqual(len(hours), 7)
        self.assertEqual(len(users), 28)
        self.assertEqual(users["2019Q2"], 232)
        self.assertEqual(users["2025Q4"], 751)

    def test_units_and_averaging(self):
        mean, result = estimate(3, [10, 20, 30, 40])
        self.assertEqual(mean, Decimal(25))
        self.assertEqual(result, Decimal("10.0"))
        self.assertEqual(estimate(73, [217, 232, 248, 271])[1], Decimal("25.1"))
        self.assertEqual(estimate(211, [678, 696, 713, 751])[1], Decimal("24.8"))

    def test_round_half_up_once(self):
        # 3 billion hours / (200 million accounts * 12 months) = 1.25 hours.
        self.assertEqual(estimate(3, [200] * 4)[1], Decimal("1.3"))
        self.assertEqual(estimate(1, [20, 20, 20, 21])[0], Decimal("20.25"))

    def test_incomplete_or_invalid_inputs_fail(self):
        for snapshots in ([1, 2, 3], [1, 2, 3, 0]):
            with self.assertRaises(ValueError):
                estimate(1, snapshots)
        rows = read_table("filings.csv")
        for broken in (rows[1:], rows + [rows[0]]):
            with self.assertRaises(ValueError):
                reported(broken)
        rows[0]["annual_hours_billion"] = "0"
        with self.assertRaises(ValueError):
            reported(rows)

    def test_conflicting_prior_year_fails(self):
        rows = read_table("filings.csv")
        next(r for r in rows if r["period"] == "2021Q2")["prior_year_mau_million"] = "300"
        with self.assertRaisesRegex(ValueError, "2020Q2: conflicting"):
            reported(rows)

    def test_source_change_fails_before_parsing(self):
        source = read_table("sources.csv")[0]
        with patch("pathlib.Path.read_bytes", return_value=b"changed"):
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                load_pdf(source, HERE)


if __name__ == "__main__":
    unittest.main()
