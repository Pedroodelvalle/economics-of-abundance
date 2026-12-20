"""Audit reported pass-through estimates. Python 3.10+ and Poppler for PDF mode."""
import csv
from decimal import Decimal as D, ROUND_HALF_UP
from hashlib import sha256
from html.parser import HTMLParser
from io import StringIO
from pathlib import Path
import re
import subprocess
import sys
import unicodedata
import unittest
from urllib.request import Request, urlopen
import json

ROOT = Path(__file__).resolve().parent
ARGS = sys.argv[1:] if __name__ == "__main__" else []
PINS = {
    "source.json": "bbdf1afa38bdc293bbb4ebd76497e06784e58d72f1b72c896594dfee6d223935",
    "estimates.csv": "131dacc6e6e6c368c23fbb8a321bb90ff5240b2d04647439b9cea890da3be1e0",
}


def require(valid, message):
    if not valid:
        raise ValueError(message)


def checked(data, pin):
    require(sha256(data).hexdigest() == pin, "Source fingerprint differs. Review before using.")
    return data


def local():
    files = {k: checked((ROOT / k).read_bytes().replace(b"\r\n", b"\n"), v).decode()
             for k, v in PINS.items()}
    return json.loads(files["source.json"]), list(csv.DictReader(StringIO(files["estimates.csv"])))


def rounded(x, step):
    return x.quantize(D(step), rounding=ROUND_HALF_UP)


def arithmetic(meta, rows):
    require(meta["bag_kg"] == 90 and meta["markets"] == 60, "design")
    groups = meta["subsidies"]
    require([(g["arm"], g["markets"], g["kes_per_bag"]) for g in groups] ==
            [("low", 45, 200), ("high", 15, 400)], "subsidy allocation")
    for g in groups:
        require(rounded(-D(g["kes_per_bag"]) / meta["bag_kg"], "0.01") ==
                D(g["published_cost_change_kes_per_kg"]), "per-bag vs per-kg units")
    by_id = {r["id"]: r for r in rows}
    require(len(rows) == len(by_id) == 12, "duplicate or absent rows")
    for r in rows:
        t, k = r["table"], r["id"]
        n = {"1": 1860, "3": 454, "5": 1776, "H.4": 1255 if k == "no_large" else 1743}[t]
        require(int(r["n"]) == n, f"base for {k}")
        require(r["observation"] == ("market_week" if t == "3" else "trader_market_week"), k)
        scale = {"1": 100, "H.4": 100, "3": -1, "5": 1}[t]
        require(D(r["estimate"]) * scale == D(r["display_estimate"]), f"effect direction for {k}")
        require(D(r["se"]) * abs(scale) == D(r["display_se"]) > 0, f"SE for {k}")
        if t in ("1", "H.4"):
            require(r["outcome"] == "price_kes_kg" and r["display_unit"] == "percent_of_cost_cut", k)
        if t == "3":
            require(r["regressor"] == "cost_change" and r["display_unit"].endswith("_per_1_kes_kg_cut"), k)
    # Exactly one excluded instrument. Compare the ratio of displayed coefficients at table precision.
    first = by_id["offered_traders_present"]
    reduced, iv = by_id["entry_offer_price"], by_id["entrant_price_iv"]
    require(reduced["regressor"] == first["regressor"] == "entry_offer", "first stage / reduced form")
    require(iv["regressor"] == "entrants_instrumented", "IV estimand")
    require(rounded(D(reduced["estimate"]) / D(first["estimate"]), "0.001") == D(iv["estimate"]),
            "IV ratio")
    # With one instrument, F equals t squared before rounding. Each reported number is rounded.
    beta, se = D(first["estimate"]), D(first["se"])
    lower = ((beta - D("0.0005")) / (se + D("0.00005"))) ** 2
    upper = ((beta + D("0.0005")) / (se - D("0.00005"))) ** 2
    require(lower <= D("111.95") and upper >= D("111.85"), "first-stage F outside rounding range")


class Registry(HTMLParser):
    """Pin the selected study fields, excluding the site's changing HTML wrappers."""
    def __init__(self):
        super().__init__()
        self.entries = []

    def handle_data(self, data):
        line = " ".join(data.split())
        if line.startswith(("Last registered on March", "https://doi.org/10.1257/rct.",
                            "2016-03-14", "2016-07-01", "The primary outcome measure",
                            "The unit of randomization", "Randomization done in office")):
            self.entries.append(line)


def registry_check(meta, html):
    parser = Registry()
    parser.feed(html.decode())
    body = "\n".join(parser.entries)
    checked(body.encode(), meta["files"]["registry"]["selected_text_sha256"])
    for value in (meta["registration"], meta["registered_intervention_start"],
                  meta["registered_intervention_end"], "prices and quantities of maize",
                  "60 markets", "randomized order"):
        require(value in body, value)


def pdf_pages(source, raw):
    checked(raw, source["sha256"])
    raw_text = subprocess.run(
        ["pdftotext", "-layout", "-enc", "UTF-8", "-", "-"],
        input=raw, stdout=subprocess.PIPE, check=True, timeout=45).stdout.decode()
    plain = unicodedata.normalize("NFKC", raw_text).translate(str.maketrans(
        {"\u00ad": "", "\u200b": "", "−": "-", "–": "-", "—": "-", ",": ""}))
    return ["\n".join(" ".join(x.split()) for x in page.splitlines() if x.strip())
            for page in plain.split("\f")]


def line_group(page, label, offset=0):
    lines = page.splitlines()
    indices = [i for i, x in enumerate(lines) if x.startswith(label + " ") and not x.startswith("Number entrants Number incumbents")]
    require(len(indices) == 1, f"Expected a unique row for {label}")
    line = lines[indices[0] + offset]
    if offset == 0:
        line = line.removeprefix(label + " ")
    return [v.strip("()") for v in line.split()]


def cell(page, label, pos, column, appendix=False):
    mean, n = ("Mean Dep Var", "N") if appendix else ("Mean dependent variable", "Observations")
    return (line_group(page, label)[pos], line_group(page, label, 1)[pos],
            line_group(page, mean)[column - 1], line_group(page, n)[column - 1])


def extract_main(record, raw):
    pages = pdf_pages(record, raw)
    p = {t: pages[i-1].split("Notes:")[0] for t, i in record["pdf_pages"].items()}
    for t, expected_n in [("1", 2), ("3", 5), ("5", 4)]:
        require("Table " + t + "-" in p[t], "wrong table")
        for fe in ("Market fixed effects", "Week fixed effects"):
            require(line_group(p[t], fe) == ["Yes"] * expected_n, fe)
    body = " ".join(" ".join(pages).split())
    for phrase in ("AEARCTR-0000682", "45 markets received", "200Ksh/90kg",
                   "15 markets received", "400Ksh/90kg", "traders in the market to give equal weight",
                   "22.4 percent", "four weeks in a row", "first 75 90kg bags", "1.5 percent of traders"):
        require(phrase in body, phrase)
    entry_page = pages[record["pdf_pages"]["5"] - 1]
    require("p-valueof0.077" in "".join(entry_page.split()), "entry IV p-value")
    require(line_group(p["5"], "F-statistic FS") == ["111.9"], "first-stage F")
    # Table 3 column 2 uses indicators. The continuous cost-change row skips that column.
    layout = [
        ("overall", "1", 1, "Cost change", 0), ("low", "1", 2, "Cost change-low", 0),
        ("high", "1", 2, "Cost change-high", 0),
        ("transaction_count", "3", 1, "Cost change", 0), ("transaction_size", "3", 4, "Cost change", 2),
        ("volume", "3", 5, "Cost change", 3), ("offered_traders_present", "5", 1, "Entry market", 0),
        ("other_traders_present", "5", 2, "Entry market", 1), ("entry_offer_price", "5", 3, "Entry market", 2),
        ("entrant_price_iv", "5", 4, "Number entrants", 0),
    ]
    return {k: (t, str(col), *cell(p[t], label, pos, col)) for k, t, col, label, pos in layout}


def extract_appendix(record, raw, expected):
    pages = pdf_pages(record, raw)
    p = {t: pages[i-1] for t, i in record["pdf_pages"].items()}
    for t, page in p.items():
        require(f"Table {t}:" in page and "-2.22" in page and "-4.44" in page, "cost units")
        require(cell(page, "Cost Change", 0, 1, True) == expected[2:], "appendix benchmark")
    require("Sample All No Large No Donors" in p["H.4"], "sensitivity sample order")
    return {key: ("H.4", str(i), *cell(p["H.4"], "Cost Change", i - 1, i, True))
            for i, key in [(2, "no_large"), (3, "no_donors")]}


def read_source(index, record):
    if ARGS != ["--download"]:
        return Path(ARGS[index]).read_bytes()
    req = Request(record["url"], headers={
        "User-Agent": "EconomicsOfAbundance/1.0 (+https://github.com/Pedroodelvalle/economics-of-abundance)"})
    with urlopen(req, timeout=90) as response:
        return response.read()


class Audit(unittest.TestCase):
    def test_extract_and_arithmetic(self):
        arithmetic(*local())

    def test_reject_mutations(self):
        cases = [("overall", "estimate", "0.776"), ("overall", "display_se", "0.0434"),
                 ("low", "n", "45"), ("transaction_size", "display_estimate", "3.143"),
                 ("volume", "observation", "trader_market_week"), ("entry_offer_price", "regressor", "cost_change"),
                 ("no_donors", "n", "1255"), ("offered_traders_present", "se", "0.061"),
                 ("entrant_price_iv", "regressor", "entry_offer")]
        for key, field, new in cases:
            meta, rows = local()
            next(r for r in rows if r["id"] == key)[field] = new
            with self.subTest(key=key, field=field), self.assertRaises(ValueError):
                arithmetic(meta, rows)
        meta, rows = local()
        meta["subsidies"][0]["published_cost_change_kes_per_kg"] = "-200"
        with self.assertRaises(ValueError):
            arithmetic(meta, rows)

    def test_reject_inconsistent_cross_equation_results(self):
        for target, field, bad in [("entrant_price_iv", "estimate", "-0.284"),
                                   ("offered_traders_present", "se", "0.0610")]:
            meta, rows = local()
            row = next(r for r in rows if r["id"] == target)
            row[field] = row["display_" + field] = bad
            with self.subTest(target=target), self.assertRaises(ValueError):
                arithmetic(meta, rows)

    def test_reject_changed_sources(self):
        meta, _ = local()
        with self.assertRaises(ValueError):
            registry_check(meta, b"changed page")
        with self.assertRaises(ValueError):
            pdf_pages(meta["files"]["article"], b"changed PDF")

    @unittest.skipUnless(ARGS, "Use --download or give source file paths for the original document checks")
    def test_original_tables(self):
        meta, rows = local()
        files = meta["files"]
        main = extract_main(files["article"], read_source(0, files["article"]))
        second = extract_main(files["second_copy"], read_source(1, files["second_copy"]))
        self.assertEqual(main, second)
        annex = extract_appendix(files["appendix"], read_source(2, files["appendix"]), main["overall"])
        registry_check(meta, read_source(3, files["registry"]))
        fields = ["table", "column", "estimate", "se", "outcome_mean", "n"]
        self.assertEqual(main | annex, {row["id"]: tuple(row[k] for k in fields) for row in rows})


if __name__ == "__main__":
    if ARGS and ARGS != ["--download"] and len(ARGS) != 4:
        raise SystemExit("Use python3 verify.py [--download | article.pdf second.pdf appendix.pdf registry.html]")
    unittest.main(argv=[sys.argv[0]], verbosity=2)
