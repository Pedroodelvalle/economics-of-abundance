"""Verify the Project Deal source extract. Only Python 3.10+ stdlib is required."""
import csv
from decimal import Decimal, ROUND_HALF_UP
import hashlib
import io
import json
from pathlib import Path
import re
import sys
import unittest
from urllib.request import Request, urlopen
import zlib

HERE = Path(__file__).resolve().parent
LOCAL_SHA = {
    "source.json": "711369b671870294d1c021d01efbc3fb229e01576a354db326fa7d51a5d3377b",
    "market.csv": "852909cc121f8c313bca6e3440b7d2d6844cd03b5ea9a7a88c678fc5a5b27741",
}
ARGS = sys.argv[1:] if __name__ == "__main__" else []


def require(ok, context):
    if not ok:
        raise ValueError(context)


def check_bytes(data, sha):
    require(hashlib.sha256(data).hexdigest() == sha, "File differs from the reviewed release")
    return data


def read_local(name):
    raw = (HERE / name).read_bytes().replace(b"\r\n", b"\n")
    return check_bytes(raw, LOCAL_SHA[name]).decode("utf-8")


def read_files():
    meta = json.loads(read_local("source.json"))
    rows = list(csv.DictReader(io.StringIO(read_local("market.csv"))))
    return meta, rows


def arithmetic(meta, rows):
    require(meta["participants"] == meta["sellers_listing_items"] == 69, "volunteer pool")
    require(meta["initial_credit_usd_per_participant"] == 100, "gift-card credit")
    for field in ("invited_count", "unique_buyer_count", "verified_delivery_count", "post_agreement_veto_rule"):
        require(meta[field] is None, "No published measure for " + field)
    require(meta["consequential_run"] == "A", "only A was used for exchanges")
    require([r["run"] for r in rows] == list("ABCD"), "missing, extra or reordered runs")
    for row in rows:
        run = row["run"]
        require(row["use"] == ("exchange" if run == "A" else "simulation"), "market scope")
        require(row["visible_to_colleagues"] == ("yes" if run in "AB" else "no"), "visibility")
        models = "opus_4.5" if run in "AD" else "opus_4.5_or_haiku_4.5"
        require(row["model_assignment"] == models, "assignment")
        listed = int(row["items_listed"])
        sold = int(row["items_classified_sold"])
        rate = Decimal(row["sale_rate_pct"])
        require(listed == 575 and 0 < sold <= listed, "inventory")
        require((100 * Decimal(sold) / listed).quantize(Decimal("0.1"), ROUND_HALF_UP) == rate, "item rate")
        # Published precision differs. Check overlap of the possible dollar totals.
        mean = Decimal(row["mean_price_usd_if_sold"])
        total = int(row["total_value_usd"])
        require(mean > 0 and abs(mean * sold - total) <= sold * Decimal("0.005") + Decimal("0.50"),
                "incompatible price and value precision")
    # The appendix's totals include simulations. These sums only detect transcription errors.
    require(sum(int(r["items_classified_sold"]) for r in rows) == 782, "pooled sale records")
    require(sum(int(r["total_value_usd"]) for r in rows) == 15676, "pooled value")


# The stream layouts below apply only to the two exact PDFs above.
# Verify both hashes before parsing. These are not general PDF readers.
def read_main(raw):
    def inflate(obj):
        segment = raw.split(f"\n{obj} 0 obj".encode(), 1)[1].split(b"endobj", 1)[0]
        return zlib.decompress(segment.split(b"stream\n", 1)[1])
    # Map embedded glyph IDs in the report's page body to their Unicode characters.
    maps = {}
    for font, seq in [(4,260), (5,264), (6,268), (7,272), (14,276), (15,280), (16,284), (17,288)]:
        chars = maps[font] = {}
        cmap = inflate(seq)
        for line in cmap.splitlines():
            if not line.startswith(b"<") or b"FFFF" in line:
                continue
            nums = [int(v,16) for v in re.findall(rb"<([0-9A-F]{4})>",line)]
            if len(nums) == 2:
                chars[nums[0]] = chr(nums[1])
            elif len(nums) == 3:
                first,last,code = nums
                for i in range(first,last+1):
                    chars[i] = chr(code+i-first)
    out = {}
    for page, obj in [(2,28), (3,32), (4,36)]:
        text = []
        for font, data in re.findall(rb'/F(\d+) [\d.]+ Tf(.*?)ET',inflate(obj),re.S):
            for val in re.findall(rb'<([0-9A-F]+)> Tj', data):
                for glyph in re.findall(rb'....',val):
                    text.append(maps[int(font)].get(int(glyph,16),'?'))
        out[page] = ''.join(text)
    return out

def read_appendix(raw):
    pages = []
    for stream in re.finditer(rb"(?m)^stream\n",raw):
        data = zlib.decompress(raw[stream.end():])
        rows = []
        for text in re.findall(rb"\[(.+?)\]TJ",data):
            fragments = []
            for word,dist in re.findall(rb"\(([^)]*)\)|(-?\d+)",text):
                if word:
                    fragments.append(word.replace(b"\\050", b"(").replace(b"\\051", b")").decode("latin1"))
                elif int(dist) <= -175:
                    fragments.append(" ")
            rows.append("".join(fragments))
        pages.append(" ".join(rows))
        if len(pages)==2:
            return pages


def compare_sources(meta, rows, report, appendix):
    check_bytes(report, meta["report_sha256"])
    check_bytes(appendix, meta["appendix_sha256"])
    body = read_main(report)
    design, table = read_appendix(appendix)
    require("December 2025" in body[2] and "San Francisco" in body[2], "study location and month")
    require("69 Anthropic employees" in body[3] and "self-selected" in body[3], "recruitment")
    require("what our volunteers wanted to sell" in body[3] and "interested in buying" in body[3],
            "elicitation of preferences")
    require("no human intervention" in body[3], "no real-time approval")
    require("Run A, an all-Opus market" in body[4] and "exchanged their goods" in body[4], "exchange run")
    require("69 agents struck 186 deals" in body[4], "separate report count, units unreconciled")
    require("physical goods agreed to in run A" in design, "run A exchange")
    require("All Opus 4.5 50% Opus 4.5 / 50% Haiku 4.5 (randomized) Public A B Private D C" in design,
            "Table 1")
    require("payout equaled $100 plus the net value" in table and "gift card" in table, "payout")
    require("Total participants 69 Participants who listed items 69" in table, "Table 2")
    require("Each run has the same 575 listed items across the same 69 sellers" in table, "inventory")
    pattern = (r"([ABCD]) (All Opus|Mixed \(Opus/Haiku\)) (\d+) (\d+) "
               r"([\d.]+)% \$([\d.]+) \$([\d,]+)")
    published = re.findall(pattern, table.split("Table 3:")[1].split("Table 4:")[0])
    require(len(published) == len(rows) == 4, "Table 3 row count")
    for row, (run, models, listed, sold, rate, mean, total) in zip(rows, published):
        assignment = "opus_4.5" if models == "All Opus" else "opus_4.5_or_haiku_4.5"
        require([row[key] for key in ("run", "model_assignment", "items_listed", "items_classified_sold",
                                      "sale_rate_pct", "mean_price_usd_if_sold", "total_value_usd")] ==
                [run, assignment, listed, sold, rate, mean, total.replace(",", "")], "Table 3 row " + run)
    require("Total 2,300 782 34.0% $20.05 $15,676" in table, "Table 3 totals")


class Audit(unittest.TestCase):
    def test_reviewed_extract(self):
        arithmetic(*read_files())

    def test_negative_mutations(self):
        for i, key, bad in [(0, "items_classified_sold", "186"), (0, "items_listed", "2300"),
                            (0, "sale_rate_pct", "35.9"), (0, "total_value_usd", "4011"),
                            (1, "use", "exchange"), (2, "visible_to_colleagues", "yes"),
                            (3, "model_assignment", "opus_4.5_or_haiku_4.5")]:
            meta, rows = read_files()
            rows[i][key] = bad
            with self.subTest(key=key), self.assertRaises(ValueError):
                arithmetic(meta, rows)
        for key, bad in [("invited_count", 69), ("verified_delivery_count", 206),
                         ("unique_buyer_count", 69), ("post_agreement_veto_rule", "forbidden")]:
            meta, rows = read_files()
            meta[key] = bad
            with self.subTest(key=key), self.assertRaises(ValueError):
                arithmetic(meta, rows)

    def test_changed_files_rejected(self):
        meta, _ = read_files()
        for key in ("report_sha256", "appendix_sha256"):
            with self.assertRaises(ValueError):
                check_bytes(b"%PDF-1.4 modified", meta[key])

    @unittest.skipUnless(ARGS, "Pass --download or paths to the report and appendix")
    def test_original_pdfs(self):
        meta, rows = read_files()
        if ARGS == ["--download"]:
            blobs = []
            for url in [meta["report_url"], meta["appendix_url"]]:
                req = Request(url, headers={
                    "User-Agent": "EconomicsOfAbundance/1.0 (+https://github.com/Pedroodelvalle/economics-of-abundance)",
                    "Accept": "application/pdf",
                })
                with urlopen(req, timeout=90) as response:
                    blobs.append(response.read())
        else:
            blobs = [Path(f).read_bytes() for f in ARGS]
        compare_sources(meta, rows, *blobs)
        rows[0]["items_classified_sold"] = "186"
        with self.assertRaises(ValueError):
            compare_sources(meta, rows, *blobs)


if __name__ == "__main__":
    if ARGS and ARGS != ["--download"] and len(ARGS) != 2:
        raise SystemExit("Usage: python3 verify.py [--download | report.pdf appendix.pdf]")
    unittest.main(argv=[sys.argv[0]], verbosity=2)
