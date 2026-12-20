"""Audit Pew ATP 111 creator questions against the public questionnaire, p. 11."""
import csv
import hashlib
from pathlib import Path
import re
import subprocess
import sys
import unittest

HERE = Path(__file__).resolve().parent
PDF = Path(sys.argv[1]).resolve() if len(sys.argv) == 2 else None
SHA256 = "81357c02b52531261df07e544e291af385eb78b3797cbdd21175b657e4c37c8d"
ITEMS = {
    "ONLSHOP3": [("yes", "40"), ("no", "52"), ("unsure", "8")],
    "ONLSHOP4": [("yes", "30"), ("no", "63"), ("unsure", "7")],
    "ONLSHOP5": [("a_lot", "3"), ("a_little", "36"), ("not_at_all", "61")],
}
LABELS = {"yes": "Yes,", "no": "No,", "unsure": "Not sure",
          "a_lot": "A lot", "a_little": "A little", "not_at_all": "Not at all"}


class Creators(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (HERE / "pew.csv").open(encoding="utf-8", newline="") as f:
            cls.rows = list(csv.DictReader(f))

    def test_responses(self):
        self.assertEqual(len(self.rows), 9)
        for item, expected in ITEMS.items():
            group = [r for r in self.rows if r["item"] == item]
            self.assertEqual([(r["category"], r["weighted_percent"]) for r in group], expected)
            for r in group:
                self.assertEqual((r["site_country"], r["wave"], r["field_start"], r["field_end"]),
                                 ("US", "111", "2022-07-05", "2022-07-17"))
                self.assertEqual((r["respondents"], r["no_answer_lt_pct"]), ("4628", "0.5"))
                self.assertTrue(0 <= int(r["weighted_percent"]) <= 100)

    @unittest.skipUnless(PDF, "Provide questionnaire PDF for source verification")
    def test_questionnaire(self):
        self.assertEqual(hashlib.sha256(PDF.read_bytes()).hexdigest(), SHA256)
        text = subprocess.check_output(["pdftotext", "-layout", "-enc", "UTF-8", str(PDF), "-"],
                                       encoding="utf-8")
        p = [""] + [" ".join(page.split()) for page in text.split("\f")]
        self.assertIn("WAVE 111 JULY 2022", p[9])
        self.assertIn("JULY 5-17, 2022", p[9])
        self.assertIn("N=6,034", p[9])
        self.assertIn("LESS THAN 0.5%", p[9])
        anchors = "ASK IF SOCIAL MEDIA USER (SNSUSE=1) [N=4,628]:"
        blocks = p[11].split(anchors)[1:]
        self.assertEqual(len(blocks), 3)
        for block, item in zip(blocks, ITEMS, strict=True):
            self.assertTrue(block.startswith(" " + item + " "))
            answers = block.split("Jul 5-17, 2022 ")[1]
            self.assertIn("* No answer", answers)
            self.assertEqual(re.findall(r"\b\d+\b", answers),
                             [r["weighted_percent"] for r in self.rows if r["item"] == item])
            for r in self.rows:
                if r["item"] == item:
                    self.assertIn(r["weighted_percent"] + " " + LABELS[r["category"]], answers)


if __name__ == "__main__":
    if len(sys.argv) > 2:
        raise SystemExit("Expected a single PDF path")
    unittest.main(argv=sys.argv[:1], verbosity=2)
