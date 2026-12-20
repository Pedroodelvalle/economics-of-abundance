"""Reconcile printed tables and study-level descriptives. No model is refitted here."""
import csv
from decimal import Decimal as D
from hashlib import sha256
import io
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
import unittest

from work.wdi import checked_bytes, require

ROOT = Path(__file__).resolve().parent
PEW = "https://www.pewresearch.org/global/wp-content/uploads/sites/2/2021/11/PG_11.18.21_meaning-in-life_fullreport.pdf"
FU = "https://ndownloader.figshare.com/files/56857187"
FILES = {
    PEW: "d4c7e70b1c8c7133ad1a17ed0aacaba6cea235377f0cedb2eaba663bcb42f472",
    FU: "379f9481c603a389d2655954b5d6f97ef7db8ca2f8944658d568f9da5cfb141f",
}
ONLINE = os.environ.get("CHECK_SURVEYS") == "1"
GIFT_FIELDS = ("close_mean", "close_sd", "acquaintance_mean", "acquaintance_sd")
CATEGORIES = ["Family and children", "Friends, community and other relationships"]


def pdf_pages(url):
    with TemporaryDirectory() as tmp:
        pdf = Path(tmp) / "source.pdf"
        subprocess.run(["curl", "-fsSL", "--proto", "=https", "--max-time", "90",
                        "--retry", "2", url, "-o", pdf], check=True)
        require(sha256(pdf.read_bytes()).hexdigest() == FILES[url], f"Review changed PDF {url}")
        data = subprocess.check_output(["pdftotext", "-layout" if url == PEW else "-raw", pdf, "-"])
    return [""] + data.decode().split("\f")


def mentions(rows):
    require(len(rows) == 17 and len({r["public"] for r in rows}) == 17, "Public count")
    for row in rows:
        for category in ("family", "community"):
            group = [int(row[f"{category}_{k}"]) for k in ("not", "mentioned", "dk")]
            require(all(0 <= n <= 100 for n in group) and abs(sum(group) - 100) <= 1,
                    "Out of range or rounding error")
        require(row["family_dk"] == row["community_dk"], "Nonresponse differs across codes")


def topline(page, label):
    _, first, *_ = page.split("Q36.")
    flat = " ".join(first.split())
    require(f"satisfying? {label} Not mentioned Mentioned DK/Refused Total" in flat,
            "Wrong item or column order")
    matches = re.findall(r"^ *([a-zA-Z ]+?) +Spring, 2021 +(\d+) +(\d+) +(\d+) +100 *$",
                         first, re.M)
    require(len(matches) == len({m[0] for m in matches}) == 17, "Incomplete topline")
    return matches


def gifts(rows):
    require([r["study"] for r in rows] == list("12345"), "Include all five studies in order")
    expected = ["birthday", "birthday", "wedding", "secret_santa", "housewarming"]
    require([r["scenario"] for r in rows] == expected, "Wrong occasion")
    for row in rows:
        n, excluded, final = (int(row[k]) for k in ("initial", "excluded", "analyzed"))
        require(0 < final == n - excluded < n, "Sample flow")
        for field in GIFT_FIELDS:
            value = D(row[field])
            require(value.is_finite() and (1 <= value <= 10 if field.endswith("mean")
                                           else 0 < value < 5), "Unexpected rating or dispersion")


def check_fu(pages, rows):
    p = [" ".join(s.split()).replace("‐", "-") for s in pages]
    require("10.1002/mar.22050" in p[1] and "10-point scale (1 = not at all likely, 10 = extremely likely)" in p[24],
            "Wrong article or rating scale")
    for row, start, sample in zip(rows, (8, 10, 12, 14, 17), (9, 10, 12, 14, 18), strict=True):
        result = p[int(row["pdf_result_page"])]
        n, final = row["initial"], row["analyzed"]
        excluded = {"7": "Seven", "20": "Twenty"}.get(row["excluded"], row["excluded"])
        require(re.search(rf"\b{n} (?:prolific )?(?:participants|respondents)", p[start]) and
                f"{excluded} participants" in p[sample] and
                f"final sample of {final} participants" in p[sample] and
                "United Kingdom only" in p[sample], f"Sample, study {row['study']}")
        close, sd, distant, other_sd = (row[k] for k in GIFT_FIELDS)
        if row["study"] == "1":
            pair = f"M = {close}, SD = {sd}) than in the hi-bye friend condition (M = {distant}, SD = {other_sd}"
        else:
            pair = f"Mclose = {close}, SD = {sd} vs. Mhi-bye = {distant}, SD = {other_sd}"
        require(result.count(pair) == 1, f"Group order or printed result, study {row['study']}")


class Sources(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        def load(name, digest):
            raw = checked_bytes(ROOT / name, digest)
            return list(csv.DictReader(io.StringIO(raw.decode())))
        cls.ties = load("ties/mentions.csv", "185bf29ab7ce4c30f07f3899d650cce4922f0baf288c1c439ebd6cb47a23560c")
        cls.ratings = load("gifts/studies.csv", "5187ae3bcef4a83af73edaa37a4a96990d76fddbef67aab0ebd284e21038a347")

    def test_percentages(self):
        mentions(self.ties)
        self.assertEqual(self.ties[0]["family_mentioned"], "49")
        for patch in ({"family_dk": "22"}, {"family_not": "0"}, {"public": "Canada"}):
            with self.assertRaises(ValueError):
                mentions([{**self.ties[0], **patch}, *self.ties[1:]])

    def test_ratings(self):
        gifts(self.ratings)
        for patch in ({"initial": "209"}, {"excluded": "0"}, {"acquaintance_mean": "65.7"},
                      {"close_sd": "-1"}, {"study": "4"}, {"scenario": "wedding"}):
            with self.assertRaises(ValueError):
                gifts([{**self.ratings[0], **patch}, *self.ratings[1:]])
        with self.assertRaises(ValueError):
            gifts(self.ratings[:4])

    @unittest.skipUnless(ONLINE, "Pew report")
    def test_pew_pdf(self):
        pages = pdf_pages(PEW)
        overview = " ".join(" ".join(pages[4:8]).split())
        for x in ("16,254", "2,596", "18,850", "14 of the 17"):
            self.assertIn(x, overview)
        for page, code, label in [(79, "family", CATEGORIES[0]), (80, "community", CATEGORIES[1])]:
            tab = topline(pages[page], label)
            self.assertEqual(tab, [(r["public"], r[code + "_not"], r[code + "_mentioned"],
                                    r[code + "_dk"]) for r in self.ties])
        with self.assertRaises(ValueError):
            topline(pages[79], CATEGORIES[1])

        # Printed percentages are rounded. Q36 includes 19 topic tables and a final
        # response-status table, which cannot rank as a source of meaning.
        items = "\n".join(pages[79:]).split("Q36.")[1:]
        self.assertEqual(len(items), 20)
        self.assertIn("Provided", items[-1])
        shares = {r["public"]: {} for r in self.ties}
        for table in items[:-1]:
            label = " ".join(table.split()).split("satisfying? ")[1].split("Not mentioned")[0].strip()
            for country, _, value, _ in topline("Q36." + table, label):
                shares[country][label] = int(value)
        self.assertTrue(all(len(data) == 19 for data in shares.values()))
        leaders = {p: sorted(k for k, x in v.items() if x == max(v.values())) for p, v in shares.items()}
        self.assertEqual(sum(top == [CATEGORIES[0]] for top in leaders.values()), 13)
        self.assertEqual([p for p, v in leaders.items() if CATEGORIES[0] in v and len(v) > 1], ["Italy"])
        self.assertEqual(leaders["Italy"], [CATEGORIES[0], "Occupation and career"])
        self.assertEqual(shares["Italy"][CATEGORIES[0]], 43)

    @unittest.skipUnless(ONLINE, "Fu et al. paper")
    def test_fu_pdf(self):
        pages = pdf_pages(FU)
        check_fu(pages, self.ratings)
        with self.assertRaises(ValueError):
            check_fu(pages, [{**self.ratings[0], "close_mean": "6.57"}, *self.ratings[1:]])
