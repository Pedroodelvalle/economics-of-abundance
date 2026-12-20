"""Offline audit of reported presale results. No API or network calls.

Python 3.10+. Supply arXiv:2510.12049v6 PDF to verify the source with Poppler.
"""
import csv
from decimal import Decimal as D
import hashlib
from pathlib import Path
import re
import subprocess
import sys
import unittest

HERE = Path(__file__).resolve().parent
PDF = Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else None
DIGEST = "96855871cf4ebc78d265abfbf2725b104c52f6d6f8e3fc2664ce0073ff0cea98"
P = {"": "unstarred", "*": "<0.1", "**": "<0.05", "***": "<0.01"}


def pp(probability_coefficient):
    """Convert a difference on the [0, 1] probability scale to percentage points."""
    p = D(probability_coefficient)
    if not p.is_finite() or abs(p) > 1:
        raise ValueError("expected probability change in [-1, 1]")
    return 100 * p


def table(lines, prefix):
    hit, = (i for i, l in enumerate(lines) if l.startswith(prefix))
    return lines[hit:]


def tokens(line):
    return [s.strip("()%").replace(",", "") for s in line.split()]


class Presale(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (HERE / "orders.csv").open(encoding="utf-8", newline="") as f:
            cls.rows = list(csv.DictReader(f))

    def test_controls_and_units(self):
        self.assertEqual([r["column"] for r in self.rows], list("1234"))
        self.assertEqual(int(self.rows[0]["n_consumers"]), 15457 + 29157)
        for i, r in enumerate(self.rows):
            self.assertNotIn(None, r)
            self.assertEqual(r["control"], ("No Service", "Human Reply")[i % 2])
            self.assertEqual(r["treatment"], ("GenAI Reply", "GenAI+Human Reply")[i // 2])
            self.assertEqual(int(r["n_consumers"]), (44614, 44736, 30345, 30467)[i])
            self.assertEqual(pp(r["order_probability_effect"]), D(r["order_effect_pp"]))
            self.assertEqual(pp(r["order_probability_se"]), D(r["order_se_pp"]))
            self.assertGreater(D(r["order_se_pp"]), 0)
            self.assertGreater(D(r["sales_se_usd"]), 0)
            self.assertGreater(D(r["order_effect_pp"]) * D(r["order_relative_pct"]), 0)
            self.assertGreater(D(r["sales_effect_usd"]) * D(r["sales_relative_pct"]), 0)
            for k in ("sales_p_label", "order_p_label"):
                self.assertIn(r[k], P.values())

    def test_pp_examples(self):
        self.assertEqual(pp("0"), 0)
        self.assertEqual(pp("1"), 100)
        self.assertEqual(pp("-1"), -100)
        self.assertEqual(pp("-0.000768"), D("-0.0768"))
        for p in ("1.31", "-3", "Infinity", "NaN"):
            with self.assertRaises(ValueError):
                pp(p)
        self.assertEqual([r["order_effect_pp"] for r in self.rows],
                         ["1.31", "-0.0768", "1.75", "0.358"])
        self.assertEqual([r["order_se_pp"] for r in self.rows],
                         ["0.252", "0.259", "0.291", "0.304"])

    @unittest.skipUnless(PDF, "Pass arXiv v6 PDF for full source audit")
    def test_source(self):
        self.assertEqual(hashlib.sha256(PDF.read_bytes()).hexdigest(), DIGEST)
        text = subprocess.check_output(["pdftotext", "-layout", "-enc", "UTF-8", str(PDF), "-"],
                                       encoding="utf-8")
        pages = [[]] + [[" ".join(line.split()) for line in page.splitlines() if line.strip()]
                        for page in text.replace("−", "-").split("\f")]
        self.assertIn("arXiv:2510.12049v6", text)
        self.assertIn("N. of Consumers 15,457 29,157", pages[40])
        self.assertIn("entry-day cohort fixed effects", " ".join(pages[41]))
        for report, unit, effect_key, se_key in (
            ("C1", "sales", "sales_effect_usd", "sales_se_usd"),
            ("C2", "order", "order_probability_effect", "order_probability_se"),
        ):
            block = table(pages[42], f"Table {report}:")
            self.assertEqual(block[1], "Treatment: " + " ".join(r["treatment"] for r in self.rows))
            self.assertEqual(block[2], "Control: " + " ".join(r["control"] for r in self.rows))
            self.assertEqual(block[3], "(1) (2) (3) (4)")
            if report == "C2":
                block = table(block, "Extensive margin: Conversion Rate")
            first = next(i for i, l in enumerate(block) if l.startswith("Treat "))
            coeff, se, rel, n = map(tokens, block[first:first + 4])
            self.assertEqual([coeff[0], rel[0], n[0]], ["Treat", "Change", "Observations"])
            self.assertEqual([len(coeff), len(se), len(rel), len(n)], [5, 4, 5, 5])
            for j, r in enumerate(self.rows, 1):
                raw = coeff[j]
                value, stars = re.fullmatch(r"(-?\d+\.\d+)(\**)", raw).groups()
                self.assertEqual(value, r[effect_key])
                self.assertEqual(P[stars], r[unit + "_p_label"])
                self.assertEqual(se[j - 1], r[se_key])
                self.assertEqual(rel[j], r[unit + "_relative_pct"])
                self.assertEqual(n[j], r["n_consumers"])
        # Main specification also appears verbatim in Tables 4 and 5.
        r = self.rows[0]
        for page, key, error in ((17, "sales_effect_usd", "sales_se_usd"),
                                 (21, "order_probability_effect", "order_probability_se")):
            row = table(pages[page], "Pre-sale Service Chatbot ")
            self.assertEqual(tokens(row[0])[3], r[key] + "***")
            self.assertEqual(tokens(row[0])[5], r["n_consumers"])
            self.assertEqual(tokens(row[1])[0], r[error])


if __name__ == "__main__":
    if len(sys.argv) > 2:
        raise SystemExit("Expected a single PDF path")
    unittest.main(argv=sys.argv[:1], verbosity=2)
