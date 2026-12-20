"""Reconstruct two historical o3 API list prices without executing external code."""

import argparse
import csv
from decimal import Decimal
from hashlib import sha256
from html.parser import HTMLParser
from io import StringIO
import json
from pathlib import Path
import re
from urllib.request import urlopen

DATA = Path(__file__).resolve().parent / "o3.csv"
COOKBOOK = "https://raw.githubusercontent.com/openai/openai-cookbook/e60a4251bb6e9a4cec1869ae474744d1acbcfb48/examples/partners/model_selection_guide/model_selection_guide.ipynb"
NOTEBOOK_SHA256 = "4600eac55de52c77275a1bb4bc159d2ae65fadc4f17483432662326c2b13b6d2"
NOTICE = "https://community.openai.com/t/o3-is-80-cheaper-and-introducing-o3-pro/1284925"
CHANGELOG = "https://developers.openai.com/api/docs/changelog"
MODEL = "https://developers.openai.com/api/docs/models/o3"
SNAPSHOT = "o3-2025-04-16"
HEADER = ["period", "model_snapshot", "input_usd_per_million_tokens",
          "output_usd_per_million_tokens", "source_url"]
SOURCES = {"2025-04": COOKBOOK, "2025-06": NOTICE}


def check(condition, message):
    if not condition:
        raise ValueError(message)


def unique(pattern, text):
    matches = re.findall(pattern, text)
    check(len(matches) == 1, f"Expected one match for {pattern!r}, found {len(matches)}")
    return matches[0]


def april(data):
    check(sha256(data).hexdigest() == NOTEBOOK_SHA256, "Unreviewed notebook")
    # Read markdown only, never execute the notebook.
    table, = [s for c in json.loads(data)["cells"] if c["cell_type"] == "markdown"
              if "6.1 Price and Utility Table (Apr 2025)" in (s := "".join(c["source"]))]
    check("Input Price (per 1M tokens) | Output Price (per 1M tokens)" in table, "Unexpected unit")
    amounts = []
    for effort in ("low", "med", "high"):
        pattern = (rf"\| o3 \({effort}\) \| 200K \| \$(\d+\.\d+)\* "
                   r"\| \$(\d+\.\d+)\* \|")
        amounts.append(tuple(map(Decimal, unique(pattern, table.replace("\\$", "$")))))
    check(len(set(amounts)) == 1, "Effort settings have different prices")
    return amounts[0]


class Page(HTMLParser):
    def __init__(self, data):
        super().__init__()
        self.visible = []
        self.schema = []
        self.skip = False
        self.in_schema = False
        self.feed(data.decode("utf-8"))
        self.close()
        self.body = " ".join(" ".join(self.visible).split())

    def handle_starttag(self, tag, attrs):
        self.skip = tag in {"script", "style"} or self.skip
        self.in_schema = tag == "script" and dict(attrs).get("type") == "application/ld+json"

    def handle_endtag(self, tag):
        if tag in {"script", "style"}:
            self.skip = self.in_schema = False

    def handle_data(self, data):
        if self.in_schema:
            self.schema.append(json.loads(data))
        elif not self.skip:
            self.visible.append(data)


def june(data):
    # Read only the pinned first post. Ignore replies and generated image captions.
    post, = [item["mainEntity"] for item in Page(data).schema if item.get("@type") == "QAPage"]
    check(post["author"]["name"] == "edwinarbus" and
          post["datePublished"].startswith("2025-06-10T"), "Unexpected announcement")
    text = " ".join(post["text"].split()).split("o3-pro:")[0]
    check("Same exact model" in text and "Now in effect" in text, "Model or timing changed")
    cut = unique(r"cutting the price of o3 by (\d+)%", text)
    prices = unique(r"o3: Input: \$(\d+(?:\.\d+)?) / 1M tokens Output: \$(\d+(?:\.\d+)?) / 1M tokens", text)
    return tuple(map(Decimal, prices)), Decimal(cut)


def check_docs(log, model, prices):
    body = Page(log).body
    for label, event, keyword in [("April, 2025", "Apr 16", "reasoning models, o3 and o4-mini"),
                                  ("June, 2025", "Jun 10", "Prices for the o3 model have also been reduced")]:
        check(label in body, "Missing changelog month")
        month = re.split(r" [A-Z][a-z]+, 20\d\d ", body.split(label)[1])[0]
        check(event + " Feature " in month, "Missing changelog event")
        item = month.split(event + " Feature ")[1]
        line = re.split(r"\b[A-Z][a-z]{2} \d+ (?:Feature|Update) ", item)[0]
        check(keyword in line, "Changelog mismatch")
    body = Page(model).body
    check("available snapshots and aliases for o3" in body, "Missing snapshot list")
    snapshots = body.split("available snapshots and aliases for o3")[1].split("Rate limits")[0]
    check(set(re.findall(r"o3-\d{4}-\d\d-\d\d", snapshots)) == {SNAPSHOT}, "Snapshot list changed")
    check("200,000 context window" in body, "Unexpected context window")
    # Standard rates precede the quick comparison. The separate batch table follows it.
    standard = body.split("Quick comparison")[0]
    advertised = unique(r"Text tokens Per 1M tokens .{0,60}?Input \$([\d.]+) Cached input \$[\d.]+ Output \$([\d.]+)", standard)
    check(tuple(map(Decimal, advertised)) == prices, "Published model rates disagree")


def validate(rows):
    check([r["period"] for r in rows] == list(SOURCES), "Expected April and June 2025 in order")
    rates = []
    for row in rows:
        check(list(row) == HEADER and row["model_snapshot"] == SNAPSHOT and
              row["source_url"] == SOURCES[row["period"]], "Metadata or units differ")
        pair = tuple(Decimal(row[k]) for k in HEADER[2:4])
        check(all(v.is_finite() and v > 0 for v in pair), "Invalid price")
        rates.append(pair)
    falls = tuple(100 * (before - after) / before for before, after in zip(*rates))
    check(falls == (80, 80), "Published reduction not reproduced")
    check(rates == [(10, 40), (2, 8)], "Unexpected USD amounts")
    return falls


def fetch(url):
    with urlopen(url, timeout=25) as source:
        return source.read()


def reconstruct(download=fetch):
    previous = april(download(COOKBOOK))
    current, reported_cut = june(download(NOTICE))
    check_docs(download(CHANGELOG), download(MODEL), current)
    output = StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(HEADER)
    for (period, source), (incoming, outgoing) in zip(SOURCES.items(), (previous, current)):
        check(all(value == value.quantize(Decimal("0.01")) for value in (incoming, outgoing)),
              "Price requires finer precision")
        writer.writerow([period, SNAPSHOT, f"{incoming:.2f}", f"{outgoing:.2f}", source])
    falls = validate(list(csv.DictReader(StringIO(output.getvalue()))))
    check(falls == (reported_cut, reported_cut), "Announcement contradicts extracted rate change")
    return output.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true", help="Compare with live issuer documents")
    args = parser.parse_args()
    saved = DATA.read_text(encoding="utf-8")
    if args.online:
        check(saved == reconstruct(), "Source values or metadata changed")
    print("Decrease, percent (input, output)", *validate(list(csv.DictReader(StringIO(saved)))))
