from decimal import Decimal as D
import os
from statistics import quantiles
import unittest

from agency.spread import ranks, quartiles
from derive import read
from grace import grace
from xpt import xpt


class ForecastSpread(unittest.TestCase):
    def test_units_and_interpolation(self):
        rows = read("agency/ranks.csv")
        self.assertEqual([quartiles(r) for r in rows],
                         [[D("0.01"), D("0.375"), D("1.106475")], [D("0.24"), 3, 12],
                          [1, 5, 20], [1, 10, 30], [D("0.1"), 5, 20]])
        for row, report in zip(rows[2:], grace.controls(), strict=True):
            q1, med, q3 = quartiles(row)
            self.assertEqual((row["item"], med, q3 - q1),
                             (report["item"], D(report["median_pct"]), D(report["iqr_pp"])))
        for patch in ({"q1_left": "-1"}, {"q3_left": "110"}, {"q2_right": "20"},
                      {"q1_right": "0.25"}, {"q2_left": "NaN"}):
            with self.assertRaises(ValueError):
                quartiles({**rows[1], **patch})

    @unittest.skipUnless(os.environ.get("CHECK_SPREAD") == "1", "live elicitation records")
    def test_original_ranks_and_independent_quantiles(self):
        expected = {}
        matrix = grace.selected(grace.MIRROR, grace.source(grace.MIRROR))
        for (item, _, _), values in zip(grace.ITEMS, grace.group(matrix), strict=True):
            expected["grace", item] = values
        supers = {r["x"] for r in xpt.read("supers", xpt.fetch)}
        experts = {r["userId"]: [r[f"specialty{i}"] for i in (1, 2, 3)]
                   for r in xpt.read("experts", xpt.fetch)}
        groups = xpt.aggregate(xpt.read("forecasts", xpt.fetch), supers, experts)
        for key, group in groups.items():
            expected["xpt", key] = [p for p, stage in group]
        for row in read("agency/ranks.csv"):
            values = expected.pop((row["source"], row["item"]))
            self.assertEqual(len(values), int(row["n"]))
            for k, value in ranks(values).items():
                self.assertEqual(value, D(row[k]))
            self.assertEqual(quantiles(values, n=4, method="inclusive"), quartiles(row))
        self.assertFalse(expected)
