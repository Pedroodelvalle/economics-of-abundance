import os
import unittest
from decimal import Decimal
from nvidia import RAW, validate, read_csv, extract_pdf, exhibit_csv, download


class NvidiaTest(unittest.TestCase):
    def setUp(self):
        self.filings = read_csv("nvidia-q3.csv")
        self.trends = read_csv("nvidia-trends.csv")

    def test_values_and_units(self):
        values = validate(self.filings, self.trends)
        self.assertEqual(values, [3833, 14514, 30771, 51215, 107610])
        self.assertEqual(round(Decimal(values[-1])/Decimal(values[0]), 2), Decimal("28.07"))
        self.assertEqual(self.filings[0]["prior_year_data_center_usd_m"], "2936")

    def test_rounded_press_releases(self):
        values = validate(self.filings, self.trends)
        expected = ["3.83", "14.51", "30.8", "51.2", "107.6"]
        for amount, release in zip(values, expected):
            self.assertEqual(Decimal(release), (Decimal(amount)/1000).quantize(Decimal(release)))

    def test_tamper_filing(self):
        for key, value in {"data_center_usd_m": "271879", "total_usd_m": "107610",
                           "period_end": "2027-10-25", "quarter": "Q2", "note": "14",
                           "prior_year_data_center_usd_m": "35140",
                           "filing": self.filings[-1]["filing"].replace("000101/", "000102/")}.items():
            changed = self.filings[:-1] + [{**self.filings[-1], key: value}]
            with self.subTest(key=key), self.assertRaises(ValueError):
                validate(changed, self.trends)

    def test_tamper_overlap(self):
        self.trends[0]["data_center_usd_m"] = "26273"
        with self.assertRaisesRegex(ValueError, "Overlapping"):
            validate(self.filings, self.trends)

    def test_incomplete_or_reordered_periods(self):
        for rows in [self.trends[:-1], self.trends[::-1], self.trends + [self.trends[-1]]]:
            with self.assertRaises(ValueError):
                validate(self.filings, rows)

    def test_reject_changed_pdf_before_parsing(self):
        with self.assertRaisesRegex(ValueError, "Unreviewed PDF"):
            extract_pdf("FY27Q3", b"%PDF-1.4 tampered")

    @unittest.skipUnless(os.getenv("CHECK_NVIDIA_SOURCE") == "1", "optional live PDF verification")
    def test_pdf_sources(self):
        self.assertEqual(exhibit_csv(download), (RAW / "nvidia-trends.csv").read_text())
