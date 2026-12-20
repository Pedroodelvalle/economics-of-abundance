import json
import os
import unittest

from consumption import wdi
from decimal import Decimal


class Expenditure(unittest.TestCase):
    def setUp(self):
        self.raw = (wdi.ROOT / "raw/wdi.json").read_bytes()
        self.bulk = (wdi.ROOT / "raw/bulk.csv").read_bytes()
        self.api = wdi.parse_json(self.raw)

    def test_publication(self):
        out = wdi.verify()
        self.assertEqual(out, (wdi.ROOT / "world.csv").read_bytes())
        self.assertEqual(len(out.splitlines()), 56)
        self.assertEqual(self.api[1970, wdi.HH], Decimal("58.8219009604528"))
        self.assertEqual(self.api[2024, wdi.HH], Decimal("56.6434961928054"))
        self.assertEqual(self.api[2024, wdi.GOV], Decimal("16.6765152542934"))
        self.assertIsNone(self.api[2025, wdi.HH])
        self.assertIsNotNone(self.api[2025, wdi.GOV])
        self.assertNotIn(b"\n2025,", out)

    def test_reject_revision_duplicates_and_imputation(self):
        for key, value in (("value", 0), ("date", "2024"), ("countryiso3code", "USA"),
                           ("scale", "millions"), ("obs_status", "estimate")):
            data = json.loads(self.raw)
            data[1][0][key] = value
            with self.subTest(key=key), self.assertRaises(ValueError):
                wdi.parse_json(json.dumps(data))
        for a, b in ((wdi.VINTAGE.encode(), b"2026-11-05"), (b"56.6434961928054", b"56.64")):
            with self.assertRaises(ValueError):
                wdi.reconcile(self.api, self.bulk.replace(a, b))
        for bad in (None, True, "22", -100, 120, Decimal("NaN")):
            with self.assertRaises(ValueError):
                wdi.check_value((2001, wdi.GOV), bad)

    @unittest.skipUnless(os.environ.get("CHECK_CONSUMPTION") == "1", "live WDI")
    def test_two_live_exports(self):
        self.assertEqual(wdi.verify(True), wdi.verify())
