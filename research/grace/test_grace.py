import csv
from decimal import Decimal as D
import hashlib
from io import StringIO
import os
from statistics import mean, stdev, quantiles
import unittest

import grace


class Espai(unittest.TestCase):
    def setUp(self):
        self.text = (grace.HERE / "grace.csv").read_text(encoding="utf-8")

    def test_saved_hashes(self):
        for filename, expected in (
            ("grace.csv", "f07fc388adc1921b57233dbf8c9a78d0e1c5d85188db934704c1ccf28bdf3b28"),
            ("published.csv", "40cd56310a4e4b24fd2ac5de0c1410b13500e13075104a3dd7ebcc3b7d1d4b4c"),
        ):
            data = (grace.HERE / filename).read_bytes()
            self.assertEqual(hashlib.sha256(data).hexdigest(), expected)

    def test_medians_sample_sizes_and_threshold(self):
        rows = grace.verify()
        self.assertEqual([(int(r["n"]), D(r["median_pct"])) for r in rows],
                         [(1321, 5), (661, 10), (655, 5)])
        self.assertEqual([int(r["gt_10"]) + int(r["eq_10"]) for r in rows], [622, 340, 270])
        self.assertEqual([int(r["gt_10"]) for r in rows], [436, 244, 182])

    def test_rejects_incorrect_horizon_denominator_or_equality(self):
        for bad in [self.text.replace("next_100_years", "end_of_2100"),
                    self.text.replace(",1321,", ",2778,"),
                    self.text.replace(",186,436,", ",0,436,"),
                    self.text.replace(",518,178,3,", ",698,0,1,"),
                    self.text.replace("extinction_basic_clean", "hlmi_value_extremelybad"),
                    self.text + self.text.splitlines()[1] + "\n"]:
            with self.assertRaises(ValueError):
                grace.validate(bad)

    def test_missing_and_zero_are_distinct(self):
        x = "#NULL!"
        self.assertEqual(grace.group([(x,x,x), ("0",x,x), (x,"100",x), (x,x,"0.02")]),
                         [[D(0)], [D(100)], [D("0.02")]])
        for wrong in [("0","1",x), (x,"NaN",x), ("-1",x,x), (x,x,"100.1")]:
            with self.assertRaises(ValueError):
                grace.group([wrong])

    def test_revision_requires_review(self):
        with self.assertRaisesRegex(ValueError, "revision"):
            grace.selected(grace.AUTHOR, b"changed")

    @unittest.skipUnless(os.getenv("CHECK_GRACE_SOURCE") == "1", "optional live sources")
    def test_live_against_independent_calculations(self):
        sources = {u:grace.source(u) for u in grace.PINS}
        grace.verify(online=True, fetch=sources.__getitem__)
        # Independent reader by column labels instead of numeric positions.
        groups = {field: [] for key,field,horizon in grace.ITEMS}
        for row in csv.DictReader(StringIO(sources[grace.MIRROR].decode("utf-8-sig"), newline="")):
            for field in groups:
                if row[field] != "#NULL!":
                    groups[field].append(D(row[field]))
        for values, report in zip(groups.values(), grace.controls()):
            a,b,c = quantiles(values,n=4,method="inclusive")
            self.assertEqual((len(values), round(mean(values),1), round(stdev(values),1), b, c-a),
                (int(report["n"]), D(report["mean_pct"]), D(report["sd_pp"]),
                 D(report["median_pct"]), D(report["iqr_pp"])))
