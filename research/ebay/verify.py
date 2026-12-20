"""Check eBay's reported take rate and the operating income / GMV comparison."""
import csv
from decimal import Decimal as D, ROUND_HALF_UP
from hashlib import sha256
from pathlib import Path
import re
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parent
# Cross-read from eBay's two annual reports (PDF). CSV is the HTML 10-K transcription.
REPORT = [
    ("2022", "9795", "73900", "13.25", "2350"),
    ("2023", "10112", "73206", "13.81", "1941"),
    ("2024", "10283", "74667", "13.77", "2318"),
    ("2025", "11100", "79609", "13.94", "2277"),
]
DIGESTS = (
    "10530b8314c4dc49f9737b938f28ead7a70212885c35919fb361d145401f37fb",
    "ed9d42c34c3ab1beb248e3cd0d382c42bbdc67c2430b9925edc5d65389fdefe3",
)


def ratio(numerator, gmv):
    n, d = D(numerator), D(gmv)
    if not all(x.is_finite() for x in (n, d)) or d <= 0:
        raise ValueError("Expected finite amounts and strictly positive GMV")
    return (100 * n / d).quantize(D("0.01"), rounding=ROUND_HALF_UP)


def derive(net, gmv, take, operating):
    if ratio(net, gmv) != D(take):
        raise ValueError("As-reported net revenue/GMV disagrees with the filing")
    return D(take), ratio(operating, gmv)


def parse_pdf(filename, digest):
    if sha256(Path(filename).read_bytes()).hexdigest() != digest:
        raise ValueError("File revision needs review")
    txt = subprocess.check_output(["pdftotext", "-layout", filename, "-"], encoding="utf-8")
    return [""] + [" ".join(p.replace("$", "").replace(",", "").split()) for p in txt.split("\f")]


def audit_pdf(annual, quarter):
    ar, q4 = [parse_pdf(file, pin) for file, pin in zip((annual, quarter), DIGESTS, strict=True)]
    def demand(pattern, page):
        if not re.search(pattern, page):
            raise ValueError(f"Missing {pattern} on the specified page")
    # Ignore FX-neutral columns. The as-reported year is followed by the exchange
    # rate effect, the neutral amount and the as-reported previous year.
    for i in (2, 1):
        for col, title in ((1, "Net revenues"), (2, "GMV")):
            demand(rf"{title} {REPORT[i][col]} \(?\d+\)? \d+ {REPORT[i-1][col]}\b", ar[44])
        demand(rf"Take rate {re.escape(REPORT[i][3])} *% {re.escape(REPORT[i-1][3])} *%", ar[44])
    demand("Income from operations " + " ".join(r[4] for r in REPORT[2::-1]), ar[65])
    for col, label in ((1, "Net revenues"), (4, "Income from operations")):
        demand(rf"{label} \d+ \d+ {REPORT[3][col]} {REPORT[2][col]}\b", q4[7])
    # The release reports rounded GMV only. Exact 2025 GMV and take rate were
    # double-read from the SEC HTML and PDF filings, not inferred from 79.6.
    bill = (D(REPORT[3][2]) / 1000).quantize(D(".1"), rounding=ROUND_HALF_UP)
    demand(rf"GMV was {re.escape(str(bill))} billion", q4[2])


class Checks(unittest.TestCase):
    def test_against_filing(self):
        with (ROOT / "figures.csv").open(newline="", encoding="utf-8") as f:
            rows = list(csv.reader(f))
        self.assertEqual(rows[0], ["year", "net_revenues_usd_m", "gmv_usd_m",
                                   "reported_take_pct", "operating_income_usd_m"])
        self.assertEqual([tuple(row) for row in rows[1:]], REPORT)
        result = [derive(*r[1:]) for r in rows[1:]]
        self.assertEqual([income for _, income in result], list(map(D, ("3.18", "2.65", "3.10", "2.86"))))
        self.assertGreater(result[3][0], result[2][0])
        self.assertLess(result[3][1], result[2][1])

    def test_invalid_inputs(self):
        for gmv in (0, -1, "NaN"):
            with self.assertRaises(ValueError):
                ratio(10, gmv)
        self.assertEqual(ratio(1, 32), D("3.13"))
        self.assertEqual(ratio(-1, 32), D("-3.13"))
        with self.assertRaises(ValueError):
            derive("11100", "78896", "13.94", "2277")  # FX-neutral GMV by mistake


if __name__ == "__main__":
    if len(sys.argv) == 3:
        audit_pdf(*sys.argv[1:])
        print("Both investor PDFs checked")
    elif len(sys.argv) != 1:
        raise SystemExit("Usage: python3 verify.py [ebay-20241231.pdf q425.pdf]")
    unittest.main(argv=sys.argv[:1], verbosity=2)
