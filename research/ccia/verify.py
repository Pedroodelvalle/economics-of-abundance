"""Audit five illustrated figures of a single US survey. Python 3.10+, stdlib only.

By default validate the local extract. Add the PDF path or --download to
verify the source. Images are embedded, so the data are manually transcribed.
Geometry tests are a separate check on the transcription, not an estimator.
"""
import csv
import hashlib
import json
from pathlib import Path
import re
import sys
import unittest
from urllib.request import urlopen
import zlib

HERE = Path(__file__).resolve().parent
SOURCE = json.loads((HERE / "source.json").read_text(encoding="utf-8"))
SHA = "b1dffe096260a0c0edf0621cb534dca8858421af547b364f72e7fc99730b38b7"
URL = "https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf"
BASE = ("CCIA-MC-shopping-202609", "US", "2026-09-17", "2026-09-20", "2252")
BASE_KEYS = ("survey", "country", "field_start", "field_end", "n")
# Read from the printed labels, in the source's row order. Independent of bar lengths.
PRINTED = {
    41: ((28,), (18,), (17,), (13,), (11,), (14,)),
    43: ((28, 24), (25, 23), (19, 23), (12, 13), (8, 8), (8, 9)),
    44: ((26,), (16,), (13,), (27,), (11,), (7,)),
    45: ((28, 28, 12, 18, 14, 56), (23, 25, 14, 24, 14, 48),
         (20, 26, 15, 25, 14, 46), (17, 21, 16, 32, 14, 39)),
    46: ((20, 27, 15, 21, 16, 48), (24, 27, 13, 19, 17, 51),
         (22, 29, 13, 18, 18, 51), (26, 31, 11, 15, 18, 56),
         (27, 28, 11, 18, 15, 55)),
}
NAMES = {
    41: ("aware_but_no_use", "unaware", "search_compare_track_or_build_cart_without_purchase",
         "automatic_purchase_under_predefined_rules", "purchase_after_specific_approval", "unsure"),
    43: ("unchanged", "switched_to_another_familiar_option", "undecided_help_choosing_a_familiar_option",
         "first_purchase_from_seller_or_brand", "no_purchase", "unknown"),
    44: ("seller_or_brand_site_or_app", "inside_ai_tool", "social_platform", "physical_store",
         "no_purchase", "unknown"),
    45: ("research_recommend", "assemble_cart", "order_after_approval", "order_within_limits"),
    46: ("ai_recommendations_trusted_at_least_as_much_as_friends_or_family",
         "prefer_multi_retailer_recommendations_to_single_retailer",
         "find_previously_unknown_products_or_brands", "easier_to_compare_prices_and_find_deals",
         "more_likely_to_use_if_memory_is_under_user_control"),
}
REVIEW = ("human_decides_and_orders", "human_reviews_and_orders", "human_approves_each_order_ai_places_it",
          "human_sets_rules_ai_orders_without_per_order_approval")
FIELDS = {
    41: ("first_applicable_response", "weighted_pct"),
    43: ("reported_effect", "retailer_pct", "brand_or_product_pct"),
    44: ("place", "weighted_pct"),
    45: ("stage", "review_and_order", "very_comfortable_pct", "somewhat_comfortable_pct",
         "somewhat_uncomfortable_pct", "very_uncomfortable_pct", "unsure_pct", "comfortable_published_pct"),
    46: ("statement", "strongly_agree_pct", "somewhat_agree_pct", "somewhat_disagree_pct",
         "strongly_disagree_pct", "unsure_pct", "agree_published_pct"),
}
FILES = {41: ("experience.csv", 52), 43: ("influence.csv", 53), 44: ("checkout.csv", 54),
         45: ("comfort.csv", 55), 46: ("attitudes.csv", 56)}
SHOPPERS = BASE[:-1] + ("1323",)


def read_rows(fig):
    with (HERE / FILES[fig][0]).open(newline="", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        if tuple(reader.fieldnames) != BASE_KEYS + ("figure", "row") + FIELDS[fig]:
            raise ValueError("Unexpected column names")
        return list(reader)


def validate(fig, rows):
    if len(rows) != len(PRINTED[fig]):
        raise ValueError("Missing or duplicate row")
    for i, row in enumerate(rows):
        expected_base = SHOPPERS if fig in (43, 44) else BASE
        if tuple(row[key] for key in BASE_KEYS) != expected_base:
            raise ValueError("Different denominator, country or survey")
        if None in row or (row["figure"], row["row"]) != (str(fig), str(i + 1)):
            raise ValueError("Unexpected row identity")
        if row[FIELDS[fig][0]] != NAMES[fig][i] or (fig == 45 and row["review_and_order"] != REVIEW[i]):
            raise ValueError("Wrong response category")
        raw = tuple(row[key] for key in FIELDS[fig] if key.endswith("_pct"))
        if raw != tuple(map(str, PRINTED[fig][i])):
            raise ValueError("Mismatch with printed shares, including independently rounded totals")
        if fig in (45, 46):
            v = tuple(map(int, raw))
            if abs(sum(v[:5]) - 100) > 2 or abs(v[0] + v[1] - v[5]) > 1:
                raise ValueError("Inconsistent with whole-percent rounding")


def require_digest(blob):
    if hashlib.sha256(blob).hexdigest() != SHA:
        raise ValueError("Report changed. Check the version before using it.")


def source_image(pdf, obj, height):
    # These five XObjects in the pinned PDF are raw 1500px RGB Flate streams.
    m = re.search(rb"\b%d 0 obj\s*<<(.*?)>>stream\r?\n" % obj, pdf, re.S)
    if not m or not all(t in m[1] for t in (b"/FlateDecode", b"/Width 1500", b"/Subtype/Image",
                                            b"/Height %d" % height, b"/BitsPerComponent 8")):
        raise ValueError("Figure missing")
    size = int(re.search(rb"/Length\s*(\d+)", m[1])[1])
    image = zlib.decompress(pdf[m.end():m.end() + size])
    if len(image) != 3 * 1500 * height:
        raise ValueError("Unexpected color space or dimensions")
    return image


def shopping_columns(pdf, fig):
    """Read the printed blue and orange columns from top to baseline."""
    # PDF object, 0% tick y, 30% tick y, center of each column by response
    obj, bottom, top, positions = {
        43: (264, 514, 209, [(229, 313), (440, 525), (652, 737),
                             (864, 949), (1076, 1161), (1288, 1373)]),
        44: (269, 556, 225, [(268,), (481,), (694,), (907,), (1120,), (1333,)]),
    }[fig]
    image = source_image(pdf, obj, 720)
    for centers in positions:
        shares = []
        for x, color in zip(centers, ("2a78d6", "eb6834")):
            rgb = bytes.fromhex(color)
            ys = [y for y in range(top, bottom)
                  if image[(1500*y+x)*3:(1500*y+x+1)*3] == rgb]
            if not ys or ys != list(range(ys[0], bottom)):
                raise ValueError("Missing column, wrong color or inconsistent baseline")
            shares.append(len(ys) * 30 / (bottom - top))
        yield tuple(shares)


def bar_readings(pdf, fig):
    """Read solid-color runs on scanlines above the numbers in the original chart."""
    # object, height, zero tick x, end tick x, axis maximum, scanlines (px)
    obj, height, left, right, maximum, scan = {
        41: (257, 656, 551, 1347, 30, [140, 207, 275, 343, 411, 479]),
        45: (274, 760, 503, 1340, 100, [180, 282, 384, 486]),
        46: (279, 860, 478, 1389, 100, [172, 276, 372, 470, 568]),
    }[fig]
    image = source_image(pdf, obj, height)
    colors = ("1f3a5f",) if fig == 41 else ("1f4e8c", "5b9bd5", "f4a582", "d6604d", "d9d9d9")
    for y in scan:
        spans = []
        for color in colors:
            rgb = bytes.fromhex(color)
            xvals = [x for x in range(left, right)
                     if image[(y * 1500 + x)*3:(y * 1500 + x + 1)*3] == rgb]
            if not xvals or len(xvals) != xvals[-1] + 1 - xvals[0]:
                raise ValueError("Unrecognized bar encoding")
            spans.append((xvals[0], xvals[-1] + 1))
        scale = maximum / (right - left)
        if fig == 41:
            yield ((spans[0][1] - left) * scale,)
        else:
            # Move dividing lines to the center of the light stroke between segments.
            edges = [left] + [(a[1] + b[0]) / 2 for a, b in zip(spans, spans[1:])] + [right]
            shares = [(b - a) * scale for a, b in zip(edges, edges[1:])]
            yield tuple(shares + [(edges[2] - left) * scale])


class Audit(unittest.TestCase):
    def test_metadata_and_extraction(self):
        self.assertEqual(tuple(str(SOURCE[k]) for k in BASE_KEYS), BASE)
        self.assertEqual((SOURCE["source_url"], SOURCE["sha256"]), (URL, SHA))
        self.assertEqual(SOURCE["method_page"], 65)
        self.assertEqual(SOURCE["reported_full_sample_margin_of_error_pp"], 2)
        self.assertEqual([(s["figure"], s["file"], s["page"]) for s in SOURCE["items"]],
                         [(fig, *v) for fig, v in FILES.items()])
        for fig in FILES:
            validate(fig, read_rows(fig))

    def test_shopping_subgroup(self):
        self.assertEqual(SOURCE["shopping_subgroup"], {
            "n": 1323, "base": "US adults who used an AI tool while shopping"})
        a, b = SOURCE["items"][1:3]
        self.assertEqual((a["n"], b["n"]), (1323, 1323))
        records = read_rows(43)
        # Printed summaries and separate categories agree at displayed precision.
        for key, total in (("retailer", 56), ("brand_or_product", 59)):
            shares = [int(row[key + "_pct"]) for row in records]
            self.assertEqual(sum(shares), 100)
            self.assertEqual(sum(shares[1:4]), total)
            self.assertEqual(a[key + "_influence_pct"], total)
        # Retain both reports of no purchase. Do not infer a rate among buyers.
        self.assertEqual((records[4]["retailer_pct"], records[4]["brand_or_product_pct"],
                          read_rows(44)[4]["weighted_pct"]), ("8", "8", "11"))
        self.assertEqual(sum(int(r["weighted_pct"]) for r in read_rows(44)), 100)

    def test_rejects_mixed_denominators_and_outcomes(self):
        for fig, key, value in [(43, "n", "2252"), (44, "n", "2252"),
                                (43, "retailer_pct", "24"), (43, "brand_or_product_pct", "28"),
                                (44, "place", "automatic_checkout"), (44, "weighted_pct", "16")]:
            rows = read_rows(fig)
            rows[0][key] = value
            with self.assertRaises(ValueError):
                validate(fig, rows)

    def test_rounding_is_preserved(self):
        self.assertEqual(sum(int(r["weighted_pct"]) for r in read_rows(41)), 101)
        for fig, i, displayed_sum, reported in ((45, 3, 38, 39), (46, 0, 47, 48), (46, 3, 57, 56)):
            row = read_rows(fig)[i]
            values = [int(row[key]) for key in FIELDS[fig] if key.endswith("_pct")]
            self.assertEqual((sum(values[:2]), values[-1]), (displayed_sum, reported))

    def test_rejects_reconstructed_or_misaligned_values(self):
        for fig, i, key, bad in ((45, 3, "comfortable_published_pct", "38"), (45, 3, "stage", "unlimited"),
                                 (45, 2, "review_and_order", REVIEW[3]), (41, 3, "n", "1323"),
                                 (45, 0, "country", "GB"), (41, 0, "field_start", "2026-10-01"),
                                 (46, 0, "agree_published_pct", "47"), (41, 5, "weighted_pct", "13")):
            rows = read_rows(fig)
            rows[i][key] = bad
            with self.assertRaises(ValueError):
                validate(fig, rows)
        with self.assertRaises(ValueError):
            validate(45, read_rows(45)[:-1])
        with self.assertRaises(ValueError):
            require_digest(b"unverified text or revised report")

    @unittest.skipUnless(len(sys.argv) == 2, "Supply report PDF or --download to verify source")
    def test_report_and_chart_geometry(self):
        if sys.argv[1] == "--download":
            with urlopen(URL, timeout=60) as f:
                blob = f.read()
        else:
            blob = Path(sys.argv[1]).read_bytes()
        require_digest(blob)
        for fig in FILES:
            rows = read_rows(fig)
            readings = shopping_columns if fig in (43, 44) else bar_readings
            for row, measurements in zip(rows, readings(blob, fig), strict=True):
                vals = [int(row[key]) for key in FIELDS[fig] if key.endswith("_pct")]
                # Whole-percent printing plus up to two raster pixels per segment.
                tol = 0.5 + 2 * {41: 30 / 796, 43: 30 / 305, 44: 30 / 331,
                                 45: 100 / 837, 46: 100 / 911}[fig]
                for expected, measured in zip(vals, measurements, strict=True):
                    with self.subTest(figure=fig, row=row["row"], expected=expected):
                        self.assertAlmostEqual(expected, measured, delta=tol)


if __name__ == "__main__":
    if len(sys.argv) > 2:
        raise SystemExit("Use verify.py [report.pdf | --download]")
    unittest.main(argv=sys.argv[:1], verbosity=2)
