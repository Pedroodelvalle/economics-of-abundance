import csv
from decimal import Decimal
import os
import unittest
from o3 import DATA, SNAPSHOT, april, check_docs, reconstruct, validate


class O3Prices(unittest.TestCase):
    def setUp(self):
        with DATA.open(encoding="utf-8", newline="") as fh:
            self.rows = list(csv.DictReader(fh))

    def test_levels_and_units(self):
        self.assertEqual(validate(self.rows), (80, 80))
        self.assertEqual(len(self.rows), 2)
        self.assertEqual([r["model_snapshot"] for r in self.rows], [SNAPSHOT, SNAPSHOT])
        # Independent integer check in cents. No weighting across token types.
        for col in ("input_usd_per_million_tokens", "output_usd_per_million_tokens"):
            before, after = [int(Decimal(r[col]) * 100) for r in self.rows]
            self.assertEqual(before, 5 * after)
            self.assertEqual((before, after), (1000, 200) if col.startswith("input") else (4000, 800))

    def test_no_silent_selection_of_cheap_rate(self):
        for key, value in [("input_usd_per_million_tokens", "0.50"),  # cached
                           ("output_usd_per_million_tokens", "4.00"),  # batch
                           ("input_usd_per_million_tokens", "NaN"),
                           ("output_usd_per_million_tokens", "0"),
                           ("model_snapshot", "o3-pro"),
                           ("period", "2025-07"),
                           ("source_url", self.rows[0]["source_url"])]:
            changed = [self.rows[0], {**self.rows[1], key: value}]
            with self.subTest(key=key, value=value), self.assertRaises(ValueError):
                validate(changed)

    def test_equal_ratios_cannot_hide_changed_units(self):
        for row in self.rows:
            for field in list(row)[2:4]:
                row[field] = str(Decimal(row[field]) / 1000)
        with self.assertRaisesRegex(ValueError, "USD"):
            validate(self.rows)

    def test_reject_invented_month_or_reversed_dates(self):
        for rows in [self.rows[:1], self.rows[::-1], self.rows + [self.rows[-1]]]:
            with self.assertRaises(ValueError):
                validate(rows)

    def test_unreviewed_notebook_fails_closed(self):
        with self.assertRaisesRegex(ValueError, "Unreviewed notebook"):
            april(b"{}")

    def test_standard_not_batch_or_cached(self):
        log = (b"June, 2025 Jun 10 Feature Prices for the o3 model have also been reduced "
               b"April, 2025 Apr 16 Feature reasoning models, o3 and o4-mini")
        model = (b"200,000 context window Text tokens Per 1M tokens Input $2.00 Cached input $0.50 Output $8.00 "
                 b"Quick comparison Text tokens Per 1M tokens Input $1.00 Cached input $0.25 Output $4.00 "
                 b"available snapshots and aliases for o3 o3-2025-04-16 Rate limits")
        check_docs(log, model, (2, 8))
        for rates in [(1, 4), (Decimal("0.50"), 8)]:
            with self.assertRaises(ValueError):
                check_docs(log, model, rates)
        with self.assertRaises(ValueError):
            check_docs(log.replace(b"Jun 10", b"Jun 11"), model, (2, 8))
        with self.assertRaises(ValueError):
            check_docs(log, model.replace(b"o3-2025-04-16", b"o3-2025-05-16"), (2, 8))

    @unittest.skipUnless(os.getenv("CHECK_O3_SOURCE") == "1", "optional live check")
    def test_direct_sources(self):
        self.assertEqual(reconstruct(), DATA.read_text(encoding="utf-8"))
