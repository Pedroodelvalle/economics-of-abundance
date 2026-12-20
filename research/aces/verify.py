"""Offline arithmetic and source audit for the ACES Overall Pick illustration.

Python 3.10+ standard library. Supply the arXiv v3 PDF for table-by-table
verification using Poppler's pdftotext -layout. No network or model calls.
"""
import csv
from decimal import Decimal as D, ROUND_HALF_UP, localcontext
import hashlib
from pathlib import Path
import re
import subprocess
import sys
import unittest

HERE = Path(__file__).resolve().parent
PDF = Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else None
PAPER_SHA256 = "b177e7e82a6fb653b80b0247e53eb496ae3b2ab5d1f87a67a0e115ee27bd227a"
MODELS = ("Claude Sonnet 4", "GPT-4.1", "Gemini 2.5 Flash")


def project_probability(base_pct, beta):
    """Appendix B.2.2 (p. 46), one badge change, all else held fixed."""
    with localcontext() as ctx:
        ctx.prec = 50
        p, b = D(base_pct) / 100, D(beta)
        if not 0 < p < 1 or not b.is_finite():
            raise ValueError("Expected 0 < base_pct < 100 and finite beta")
        shifted = p * b.exp()
        return (100 * shifted / (1 - p + shifted)).quantize(D("0.1"), rounding=ROUND_HALF_UP)


def table_cells(page, marker, offset=0):
    lines = page.splitlines()
    hits = [i for i, line in enumerate(lines) if line.strip().startswith(marker)]
    if not hits:
        raise AssertionError("Missing table row: " + marker)
    line = lines[hits[0] + offset].replace(",", "").replace("−", "-")
    return re.findall(r"-?\d+(?:\.\d+)?", line)


class ACES(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (HERE / "overall_pick.csv").open(newline="", encoding="utf-8") as f:
            cls.rows = list(csv.DictReader(f))

    def test_coverage_and_units(self):
        self.assertCountEqual(
            [(row["model"], int(row["column"])) for row in self.rows],
            [(model, col) for model in MODELS for col in range(1, 5)],
        )
        for row in self.rows:
            col = int(row["column"])
            self.assertEqual(MODELS.index(row["model"]) + 12, int(row["table"]))
            self.assertEqual(row["period"], "2025-08" if col == 1 else "2025-09")
            self.assertEqual(row["prompt_figure"], ("4", "4", "26", "27")[col-1])
            n, obs = int(row["choice_sets"]), int(row["product_observations"])
            self.assertTrue(0 < n <= 4000)
            self.assertTrue(n <= obs <= 8 * n)
            self.assertGreater(D(row["standard_error"]), 0)
            self.assertTrue(D(row["beta"]).is_finite())
            if col != 1:
                self.assertEqual((row["reported_base_pct"], row["reported_pick_pct"]), ("", ""))

    def test_published_examples(self):
        for i, model in enumerate(MODELS):
            r, = (r for r in self.rows if r["model"] == model and r["column"] == "1")
            # Independent transcription of Table 2 and the illustrative percentages on page 18.
            self.assertEqual(r["choice_sets"], ("3756", "3931", "3953")[i])
            self.assertEqual(r["product_observations"], ("25802", "25066", "25215")[i])
            self.assertEqual(r["beta"], ("1.060", "0.802", "1.897")[i])
            self.assertEqual(r["standard_error"], ("0.077", "0.083", "0.072")[i])
            self.assertEqual(r["reported_base_pct"], "10")
            self.assertEqual(r["reported_pick_pct"], ("24.3", "19.9", "42.6")[i])
            estimate = project_probability(r["reported_base_pct"], r["beta"])
            self.assertEqual(estimate, D(r["reported_pick_pct"]))

    def test_probability_contract(self):
        self.assertEqual(project_probability("10", "0"), D("10.0"))
        self.assertEqual(project_probability("50", "0"), D("50.0"))
        self.assertLess(project_probability("10", "-1"), 10)
        self.assertGreater(project_probability("10", "1"), 10)
        for p in ("-1", "0", "100", "101"):
            with self.assertRaises(ValueError):
                project_probability(p, "1")
        with self.assertRaises(ValueError):
            project_probability("10", "Infinity")

    @unittest.skipUnless(PDF, "Pass v3 PDF for full text audit")
    def test_source_pdf(self):
        self.assertEqual(hashlib.sha256(PDF.read_bytes()).hexdigest(), PAPER_SHA256)
        pages = subprocess.check_output(
            ["pdftotext", "-layout", "-enc", "UTF-8", str(PDF), "-"],
            encoding="utf-8",
        ).split("\f")
        for r in self.rows:
            table = int(r["table"])
            i = int(r["column"]) - 1
            page = pages[table + 37 - 1]
            self.assertIn(f"Table {table}:", page)
            self.assertIn(r["model"], page)
            for field, label, offset in (
                ("beta", "Overall Pick Tag", 0),
                ("standard_error", "Overall Pick Tag", 1),
                ("choice_sets", "Choice Sets (Groups)", 0),
                ("product_observations", "Observations", 0),
            ):
                self.assertEqual(table_cells(page, label, offset)[i], r[field])
                if i == 0:
                    self.assertEqual(table_cells(pages[16], label, offset)[table-12], r[field])
        self.assertIn("baseline selection probability of 10%", pages[17])
        self.assertIn("same baseline to 24.3%, 19.9%, and 42.6%", pages[17])


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0]], verbosity=2)
