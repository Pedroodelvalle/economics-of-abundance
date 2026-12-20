"""Check the Brazil Playbook's stated limit on purchases by an unsupervised agent.

This is a small reader for one identified PDF edition, not a general PDF parser.
Check the SHA-256 before reading known compressed streams. Do not execute PDF content.
"""
import argparse
import csv
from decimal import Decimal
from hashlib import sha256
from io import StringIO
from pathlib import Path
import re
from urllib.request import urlopen
import zlib

HERE = Path(__file__).resolve().parent
URL = "https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf"
PIN = "766d71cf6b3d5fc19111160c69ef8f2f3517f93509f34d9e8268d782c47b2de8"
HEADER = ["country", "field_month", "reported_n", "item", "option", "weighted_share_pct",
          "publication_month", "figure", "printed_page", "source_url"]


def check(ok, why):
    if not ok:
        raise ValueError(why)


def fetch():
    with urlopen(URL, timeout=40) as response:
        return response.read()


def stream(pdf, number):
    prefix = rb"[\n\r]" + str(number).encode() + rb" 0 obj\r<</Filter/FlateDecode/Length (\d+)>>stream[\r\n]+"
    match, = re.finditer(prefix, pdf)
    start = match.end()
    return zlib.decompress(pdf[start:start+int(match[1])]).decode("latin-1")


def text_runs(body, codes):
    # Only Tm/Td positioning and literal or mapped strings used by this edition.
    x = y = sx = sy = Decimal(0)
    for line in body.splitlines():
        if line.endswith(" Tm"):
            sx, _, _, sy, x, y = map(Decimal, line.split()[-7:-1])
        elif line.endswith(" Td"):
            dx, dy = map(Decimal, line.split()[-3:-1])
            x += sx*dx
            y += sy*dy
        elif line.endswith(("Tj","TJ")):
            text = []
            for literal, glyphs in re.findall(r"\(((?:\\.|[^\\)])*)\)|<([0-9A-F]+)>", line):
                if literal:
                    text.append(literal.replace(r"\(", "(").replace(r"\)", ")"))
                else:
                    text.extend(codes.get(glyphs[i:i+4], "?") for i in range(0,len(glyphs),4))
            yield x,y,"".join(text)


def chart(rows):
    # The seven percentages sit above the seven labels in aligned columns.
    # Pair by x position, not by the order of the PDF's drawing commands.
    labels = sorted((x,t.strip()) for x,y,t in rows if 177 < y < 178 and t.strip())
    points = sorted((x,int(t[:-1])) for x,y,t in rows if 196 < y < 197 and re.fullmatch(r"\d+%", t))
    check(len(labels)==len(points)==7 and len(set(x for x,t in labels))==7, "Unexpected chart")
    result = {}
    for (label_x, text),(point_x, value) in zip(labels,points):
        check(abs(label_x-point_x) < 30, "Misaligned PDF text")
        check(text not in result and 0 <= value <= 100, "Bad label or percentage")
        result[text] = value
    check("Never" in result, "No refusal category")
    return result["Never"]


def extract(pdf):
    check(sha256(pdf).hexdigest()==PIN, "Unreviewed Brazil Playbook edition")
    codes = {k:bytes.fromhex(v).decode("utf-16-be") for k,v in
             re.findall(r"<([0-9A-F]{4})> <([0-9A-F]+)>", stream(pdf,308))}
    pages = {k:list(text_runs(stream(pdf,k),codes)) for k in (172,198,231)}
    summary, spread, method = ("".join(t for x,y,t in pages[k]) for k in (172,198,231))
    check("Figure 11:" in spread and "maximum purchase amount" in spread and
          "purchase unsupervised" in spread and "Brazil Playbook, August 2026" in spread, "Wrong item")
    check("Visa Acceptance Solutions" in method and "weighted" in method and
          "national adult populations" in method, "Check methods and sponsor")
    base, = re.findall(r"N = ([\d,]+): [^.]{0,20}Brazilian [^.]{0,48}March 2026",spread)
    check(("N = "+base) in summary, "Base mismatch")
    plotted = chart(pages[198])
    narrative, = re.findall(r"only (\d+)% [^.]{0,20}Brazil [^.]{0,35}never [^.]{0,18}unsupervised",spread)
    earlier, = re.findall(r"Only (\d+)% [^.]{0,7}Brazilians [^.]{0,40}never [^.]{0,22}unsupervised",summary)
    check(plotted == int(narrative) == int(earlier), "Chart and narrative disagree")
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(HEADER)
    writer.writerow(["BR","2026-03",int(base.replace(",","")),"maximum_unsupervised_purchase",
                     "Never",plotted,"2026-08",11,34,URL])
    return out.getvalue()


def validate(text):
    reader = csv.DictReader(StringIO(text))
    row, = list(reader)
    check(reader.fieldnames==HEADER and None not in row, "Unexpected fields")
    check([row[k] for k in HEADER[:5]] ==
          ["BR","2026-03","2273","maximum_unsupervised_purchase","Never"], "Country, base or item changed")
    check([row[k] for k in HEADER[5:]] == ["32","2026-08","11","34",URL], "Altered value or citation")
    return row


def verify(online=False):
    text = (HERE / "brazil.csv").read_text(encoding="utf-8")
    row = validate(text)
    if online:
        check(extract(fetch())==text, "Published and reconstructed entries differ")
    return row


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true")
    data = verify(parser.parse_args().online)
    print("Brazil, March 2026, n",data["reported_n"],"Never, percent",data["weighted_share_pct"])
