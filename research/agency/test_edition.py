"""Guard specific, reviewed numerical claims and references in both reading editions."""
import csv
import json
import re
import unittest

from derive import HERE, make, number

ROOT = HERE / "agency"


def tokens_from_edition(edition):
    body = (ROOT / edition).read_text(encoding="utf-8").split("<!-- reading -->")[1]
    prose = re.sub(r"\]\([^)]+\)", "]", body)
    pt = "pt-BR" in edition
    if pt:
        prose = prose.replace("5 mil pessoas", "5000 pessoas").replace("GPT-4.1", "GPT-4,1")
    numbers = re.findall(r"\d+(?:[.,]\d+)?%?", prose)
    return [v.replace(".", "").replace(",", ".") if pt else v.replace(",", "") for v in numbers]


def pct(value, digits=0):
    return f"{number(value, digits):.{digits}f}%"


class ReadingEditions(unittest.TestCase):
    def test_figure_sequence_and_units(self):
        data = make()
        cc = data["comfort"]
        [br] = data["brazil"]
        _, cp, persuade = data["chats"]
        gold, _, _, pooled = data["status"]
        [italy] = [r for r in data["ties"] if r["place"] == "Italy"]
        [share] = [r for r in data["consumption"] if r["year"] == "2024"]
        supers, experts = data["xpt"]
        choices = data["influence"]
        change = choices[1]
        basic, control, future = data["grace"]
        deal = json.loads((HERE / "deal/source.json").read_text(encoding="utf-8"))
        people = sum(int(r["n"]) for r in csv.DictReader(
            (HERE / "heard/cells.csv").read_text(encoding="utf-8").splitlines()))
        strict, second = data["panels"]
        self.assertEqual((strict["median"], strict["years"]), (second["median"], second["years"]))
        _, urgent = data["urgency"]
        family = data["bonds"]
        self.assertTrue(all(row["family"] > 85 for row in family))
        # Pew's ranking is independently evaluated across all Q36 responses online.
        expected = [
            "2026", str(cc[0]["n"]), *(pct(r["share"]) for r in cc),
            pct(data["experience"][3]["share"]), str(br["n"]), "2026", pct(br["share"]),
            str(deal["participants"]), str(urgent["n"]), pct(urgent["control"], 1),
            pct(urgent["scarce"], 1), str(data["matches"][0]["n"]), "4.1",
            *(pct(r[c], 2) for r in data["matches"] for c in ("model", "popular")),
            pct(cp["promoted"], 1), pct(persuade["promoted"], 1),
            "2021", "13", str(len(data["ties"])), pct(italy["family"]),
            "85%", family[0]["field"][:4], family[-1]["field"],
            pct(family[1]["friends"], 1), family[1]["field"],
            pct(family[-1]["friends"], 1), family[-1]["field"],
            pct(gold["share"], 1), pct(pooled["share"], 1), pct(data["attitudes"][0]["share"]),
            "1", "10", str(people), share["year"], pct(share["households"], 1),
            str(change["n"]), *(pct(sum(row[k] for row in choices[1:4])) for k in ("shop", "product")),
            pct(change["shop"]), pct(change["product"]),
            str(supers["year"]), "5000", str(supers["end"]), pct(supers["median"], 3),
            str(supers["n"]), pct(experts["median"]), str(experts["n"]),
            pct(experts["q1"], 2), pct(experts["q3"]), str(basic["year"]),
            pct(basic["median"]), pct(control["median"]), "100", pct(future["median"]),
            str(strict["years"]), pct(strict["median"]),
        ]
        for edition in ("choice.md", "choice.pt-BR.md"):
            self.assertEqual(tokens_from_edition(edition), expected, edition)

    def test_bilingual_links(self):
        def links(filename):
            body = (ROOT / filename).read_text(encoding="utf-8").split("<!-- reading -->")[1]
            self.assertEqual(len(re.findall("^## ", body, re.M)), 7)
            urls = re.findall(r"\]\(([^)]+)\)", body)
            for link in urls:
                if link.startswith("../") and "/src/assets/" not in link:
                    self.assertTrue((ROOT / link).is_file(), link)
            return urls
        self.assertEqual(links("choice.md"), links("choice.pt-BR.md"))
