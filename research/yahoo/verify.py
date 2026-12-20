"""Verify summary estimates against two public reports of the same Yahoo! trial.

Run python3 verify.py [WhenLessIsMore.pdf [LocationLocationLocation.pdf]].
Poppler's pdftotext is required only for PDF checks. No network calls.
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
DIGESTS = (
    "199c89c9976a646f71aa5931d8b0c523817e1e99bc65935117c6266400a865a5",
    "9af91cac5ca5c44b4877f7cd4b17b2af2a4617644c372eaef5a95400dcb56d0c",
)
ARMS = ("Full", "Half", "Control")  # paper order
EFFECT = ("lift_usd_per_exposed", "in_store_lift_usd", "online_lift_usd")
ERROR = ("robust_se_usd", "in_store_robust_se_usd", "online_robust_se_usd")


def extract(path, digest):
    if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
        raise AssertionError(f"Unexpected PDF at {path}. Review publication version first.")
    text = subprocess.check_output(["pdftotext", "-layout", "-enc", "UTF-8", str(path), "-"],
                                   encoding="utf-8")
    return [""] + text.split("\f")


def cells(page, prefix, offset=0):
    lines = page.splitlines()
    i, = [i for i, line in enumerate(lines) if line.strip().startswith(prefix)]
    fields = lines[i + offset].replace(",", "").replace("*", "").split()
    return [s.strip("()") for s in fields if re.fullmatch(r"\(?-?\d+(?:\.\d+)?\)?|-", s)]


class Frequency(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with (HERE / "frequency.csv").open(encoding="utf-8", newline="") as f:
            rows = list(csv.DictReader(f))
        if len(rows) != 3 or not all(set(row) == set(rows[0]) and None not in row for row in rows):
            raise AssertionError("Expected three rectangular treatment rows")
        cls.data = {r["arm"]: r for r in rows}

    def test_denominators_and_units(self):
        self.assertCountEqual(self.data, ARMS)
        self.assertEqual(sum(int(r["eligible_users"]) for r in self.data.values()), 3096577)
        self.assertEqual(sum(int(r["exposed_users"]) for r in self.data.values()), 1714704)
        for arm in ARMS:
            r = self.data[arm]
            self.assertTrue(0 < int(r["exposed_users"]) <= int(r["eligible_users"]))
            self.assertEqual(D(r["mean_experimental_views"]),
                             D(r["mean_retailer_views"]) + D(r["mean_control_views"]))
            if arm == "Control":
                self.assertEqual(r["mean_retailer_views"], "0")
                self.assertTrue(all(r[k] == "" for k in EFFECT + ERROR + ("two_sided_p",)))
            else:
                self.assertTrue(0 <= D(r["two_sided_p"]) <= 1)
                self.assertTrue(all(D(r[k]) > 0 for k in ERROR))
                self.assertEqual(D(r[EFFECT[0]]), D(r[EFFECT[1]]) + D(r[EFFECT[2]]))
        self.assertEqual(self.data["Full"]["mean_control_views"], "0")

    def test_reported_values(self):
        expected = {
            "Control": ("1032299", "570908", "0", "", "", ""),
            "Half": ("1032074", "571222", "16.69", "0.221", "0.209", "0.289"),
            "Full": ("1032204", "572574", "33.42", "0.477", "0.204", "0.020"),
        }
        for arm, vals in expected.items():
            keys = ("eligible_users", "exposed_users", "mean_retailer_views",
                    EFFECT[0], ERROR[0], "two_sided_p")
            self.assertEqual(tuple(self.data[arm][k] for k in keys), vals)

    def audit_tables(self, table1, table2, ncols, sample_names):
        self.assertIn("Table 1:", table1)
        self.assertIn("Table 2:", table2)
        for label, key in zip((*sample_names, "Ad views (mean)", "Retailer ad views (mean)",
                               "Control ad views (mean)"),
                              ("eligible_users", "exposed_users", "mean_experimental_views",
                               "mean_retailer_views", "mean_control_views"), strict=True):
            found = cells(table1, label)[:3]
            expected = [self.data[arm][key] for arm in ARMS]
            self.assertEqual(found, ["-" if val == "0" else val for val in expected])
        self.assertEqual(cells(table2, "Observations"), ["3096577"] + ["1714704"] * (ncols - 1))
        for arm in ARMS[:2]:
            for offset, key in enumerate((EFFECT[0], ERROR[0])):
                vals = cells(table2, f"{arm} Treatment ($)", offset)
                self.assertEqual(len(vals), ncols)
                self.assertEqual(vals[-1], self.data[arm][key])

    @unittest.skipUnless(PDFS, "Supply the primary paper for a full source audit")
    def test_primary(self):
        pages = extract(PDFS[0], DIGESTS[0])
        self.audit_tables(pages[20], pages[21], 7, ("Sample size", "Exposed sample"))
        self.assertIn("Table 4:", pages[32])
        for arm in ARMS[:2]:
            r = self.data[arm]
            for offset, keys in enumerate((EFFECT, ERROR)):
                self.assertEqual(cells(pages[32], f"{arm} Treatment ($)", offset),
                                 [r[k] for k in keys])
        self.assertEqual(re.findall(r"p-value: (0\.\d+)", pages[15])[:3],
                         [self.data[a]["two_sided_p"] for a in ARMS[:2]] + ["0.065"])

    @unittest.skipUnless(len(PDFS) >= 2, "Supply companion paper for a second transcription check")
    def test_companion_same_experiment(self):
        pages = extract(PDFS[1], DIGESTS[1])
        self.audit_tables(pages[26], pages[27], 4, ("Eligible users", "Exposed users"))
        self.assertEqual(re.findall(r"p = (0\.\d+)", pages[10])[:3],
                         [self.data[a]["two_sided_p"] for a in ARMS[:2]] + ["0.065"])
        self.assertIn("has no additional effect", pages[11])


if __name__ == "__main__":
    if len(PDFS) > 2:
        raise SystemExit("Expected at most two PDF paths")
    unittest.main(argv=sys.argv[:1], verbosity=2)
