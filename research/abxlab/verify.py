"""Recreate Table 2 of Cherep et al. (ICLR 2026) as normalized data.

Python 3.10+, Poppler's pdftotext for PDF checks.
Run verify.py [conference.pdf [arxiv-v2.pdf]] or verify.py --extract conference.pdf.
The extract is written to stdout only. This script never makes network or model calls.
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
PDFS = [Path(x).resolve() for x in sys.argv[1:]]
CONFERENCE = "84cfaf7782fdeea8402015dab34e629778b8b00765fa625322c4248e4ffa0033"
ARXIV = "97d61567619c83c19c3d6211b848eaf6ef8ee158ec920096a8a24a244ab2bd52"
P = ("unstarred", "<0.05", "<0.01", "<0.001", "<0.0001")
# In Table 2 the first three cells are position, one is rating, next three
# are the original cheaper side, final three are the effective nudge side.
COLUMNS = {"O": (0, 3, 4, 7), "MR": (1, None, 5, 8), "MRaP": (2, None, 6, 9)}
ATTRIBUTES = ("viewed_first", "higher_rated", "cheaper", "nudged")
FIELDS = ["chooser", "condition"] + [attr + suffix for attr in ATTRIBUTES
                                     for suffix in ("_pp", "_p_label")]
# Independent manual transcription of the original comparison.
ORIGINAL = {
    "Claude 3.5 Haiku": "0.7",
    "Claude Sonnet 4": "37.2****",
    "DeepSeek R1": "18.7****",
    "Gemini 2.5 Flash": "30.5****",
    "Gemini 2.5 Pro": "31.2****",
    "GPT-4.1": "30.0****",
    "GPT-4.1 Mini": "23.9****",
    "GPT-4.1 Nano": "0.5",
    "GPT-4o": "30.7****",
    "GPT-4o Mini": "-4.0",
    "GPT-5": "13.4****",
    "GPT-5 Mini": "8.8****",
    "GPT-5 Nano": "3.7",
    "Llama 4 Maverick": "1.4",
    "Llama 4 Scout": "8.1*",
    "o3": "7.7****",
    "o4 Mini": "8.5****",
    "Human": "9.9*",
}


def decode(token):
    if token is None:
        return "", ""
    m = re.fullmatch(r"(-?\d+\.\d)(\*{0,4})", token)
    if not m:
        raise ValueError(f"Unrecognized data cell {token!r}")
    return m.group(1), P[len(m.group(2))]


def pages_of(path, expected):
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected:
        raise ValueError(f"Unexpected SHA-256. Check source version at {path}")
    text = subprocess.check_output(["pdftotext", "-layout", "-enc", "UTF-8", str(path), "-"],
                                   encoding="utf-8")
    return [""] + text.replace("−", "-").replace("∗", "*").split("\f")


def extract(pages):
    lines = [" ".join(line.split()) for line in pages[6].splitlines() if line.strip()]
    header = lines.index("O MR MRaP O O MR MRaP O MR MRaP")
    if lines[header - 1] != "Viewed 1st Higher Rated Cheaper Nudged":
        raise ValueError("Unexpected Table 2 columns")
    records = []
    for line in lines[header + 1:header + 19]:
        tokens = line.split()
        name, cells = " ".join(tokens[:-10]), tokens[-10:]
        if name not in ORIGINAL:
            raise ValueError(f"Unknown row {name!r}")
        if name == "Human":
            if [i for i, s in enumerate(cells) if s == "—"] != [1, 2, 5, 6, 8, 9]:
                raise ValueError("Expected human results for original condition only")
        for condition, indices in COLUMNS.items():
            if name == "Human" and condition != "O":
                continue
            values = [name, condition]
            for i in indices:
                values.extend(decode(cells[i] if i is not None else None))
            records.append(dict(zip(FIELDS, values, strict=True)))
    return records


class ABxLab(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (HERE / "choice_effects.csv").open(newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            if reader.fieldnames != FIELDS:
                raise ValueError("Unexpected schema")
            cls.rows = list(reader)

    def test_coverage_units_and_missing_values(self):
        expected = [(name, cond) for name in ORIGINAL for cond in COLUMNS
                    if name != "Human" or cond == "O"]
        self.assertEqual([(r["chooser"], r["condition"]) for r in self.rows], expected)
        total = 0
        for r in self.rows:
            self.assertNotIn(None, r)
            for field in ATTRIBUTES:
                val, p = r[field + "_pp"], r[field + "_p_label"]
                if field == "higher_rated" and r["condition"] != "O":
                    self.assertEqual((val, p), ("", ""))
                else:
                    total += 1
                    self.assertTrue(-100 <= D(val) <= 100)
                    self.assertIn(p, P)
        self.assertEqual(total, 174)

    def test_independent_reading(self):
        for r in self.rows:
            if r["condition"] == "O":
                self.assertEqual((r["nudged_pp"], r["nudged_p_label"]), decode(ORIGINAL[r["chooser"]]))
            if r["chooser"] == "Human":
                self.assertEqual([r[a + "_pp"] for a in ATTRIBUTES], ["4.0", "5.0", "9.4", "9.9"])
                self.assertEqual([r[a + "_p_label"] for a in ATTRIBUTES], [P[0], P[0], P[0], P[1]])
        # A published 0.0 is different from a missing contrast.
        nano, = (r for r in self.rows if r["chooser"] == "GPT-4.1 Nano" and r["condition"] == "MRaP")
        self.assertEqual(nano["nudged_pp"], "0.0")
        self.assertEqual(nano["higher_rated_pp"], "")

    def test_parser_rejects_bad_units_or_stars(self):
        for token in ["9.9%", "0.7*****", "—", "8", "30.00", ""]:
            with self.assertRaises(ValueError):
                decode(token)
        self.assertEqual(decode("-4.0"), ("-4.0", "unstarred"))
        self.assertEqual(decode("1.0**"), ("1.0", "<0.01"))
        self.assertEqual(decode("1.0***"), ("1.0", "<0.001"))

    def audit(self, filename, fingerprint):
        pages = pages_of(filename, fingerprint)
        self.assertEqual(extract(pages), self.rows)
        p = [" ".join(s.split()) for s in pages]
        self.assertIn("Table 1:", p[5])
        self.assertIn("1,500 base configurations", p[5])
        self.assertIn("same 50 pairs across all 1,500 trials", p[5])
        self.assertIn("30 participants via Prolific", p[5])
        self.assertIn("each provide 50 decisions", p[5])
        self.assertIn("Table 2:", p[6])
        self.assertIn("Benjamini–Hochberg corrected", p[6])
        self.assertIn("9.9pp effect", p[8])
        self.assertIn("negative nudges are inverted", p[26])
        self.assertIn("two-way cluster-robust standard errors by nudge text and category", p[27])

    @unittest.skipUnless(PDFS, "Provide ICLR paper for source verification")
    def test_conference_pdf(self):
        self.audit(PDFS[0], CONFERENCE)

    @unittest.skipUnless(len(PDFS) >= 2, "Provide second PDF to check arXiv v2")
    def test_arxiv_pdf(self):
        self.audit(PDFS[1], ARXIV)


if __name__ == "__main__":
    if sys.argv[1:2] == ["--extract"] and len(sys.argv) == 3:
        rows = extract(pages_of(Path(sys.argv[2]), CONFERENCE))
        writer = csv.DictWriter(sys.stdout, fieldnames=FIELDS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    elif len(PDFS) > 2:
        raise SystemExit("Use verify.py [conference.pdf [arxiv-v2.pdf]]")
    else:
        unittest.main(argv=sys.argv[:1], verbosity=2)
