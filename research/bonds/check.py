"""Brazilian survey waves. Only publicly tabulated shares and documentation."""
import csv
from decimal import Decimal as D, ROUND_HALF_UP
from hashlib import sha256
import io
import json
from pathlib import Path
import re
import subprocess
from xml.etree import ElementTree as ET

ROOT = Path(__file__).parent
WAVES = [(2, "1991–92", 1993, 1782), (3, "1997", 1998, 1143), (5, "2006", 2010, 1500),
         (6, "2014", 2014, 1486), (7, "2018", 2022, 1762)]


def check(ok, context):
    if not ok:
        raise ValueError(context)


def local(file, digest):
    data = (ROOT / file).read_bytes()
    check(sha256(data).hexdigest() == digest, f"Review {file} before changing the pin")
    return list(csv.DictReader(io.StringIO(data.decode())))


def values():
    return local("brazil.csv", "93d3d56ec9d45d1f7cd78126ed3843e942ebeba41993b587ccf4d1dd68451a16")


def series(rows):
    check([(int(r["wave"]), r["label"], int(r["owid_year"]), int(r["n"])) for r in rows] == WAVES,
          "Wave, field time or sample")
    out = []
    for r in rows:
        first = r["wave"] == "2"
        check(r["friends_item"] == ("Amigos e conhecidos" if first else "Amigos"), "Wording")
        item = {"field": r["label"], "n": int(r["n"])}
        for topic in ("family", "friends"):
            very, rather = [D(r[f"{topic}_{option}_pct"]) for option in ("very", "rather")]
            check(0 <= very <= very + rather <= 100, "Not disjoint percentages")
            item[topic] = float(very.quantize(D("0.1"), rounding=ROUND_HALF_UP))
        out.append(item)
    return out


def check_owid(rows, topic, csv_data, api):
    reader = csv.reader(io.StringIO(csv_data.decode("utf-8-sig")))
    check(next(reader) == ["Entity", "Code", "Year", "Very important", "Rather important",
                           "Not very important", "Not at all important", "Don't know", "No answer"],
          "Grapher categories changed")
    selected = [c for c in reader if c[1] == "BRA"]
    for cells, r in zip(selected, rows, strict=True):
        year = r["owid_year"]
        check(len(cells) == 9 and cells[:3] == ["Brazil", "BRA", year], "Unexpected sample")
        # A blank is absent, not an imputed zero.
        blank = [i for i, v in enumerate(cells) if not v]
        check(blank == ([6] if topic == "family" and year == "1998" else []), "Missing category")
        shares = [D(v) for v in cells[3:] if v]
        check(all(0 <= x <= 100 for x in shares) and abs(sum(shares) - 100) < D("0.0001"), "Total")
        for col, option in enumerate(["very", "rather"]):
            check(D(cells[3+col]) == D(r[f"{topic}_{option}_pct"]), "Grapher value")
    for data, option in zip(api, ["very", "rather"], strict=True):
        obj = json.loads(data, parse_float=D)
        actual = [(str(y), x) for e, y, x in zip(obj["entities"], obj["years"], obj["values"], strict=True)
                  if e == 37]
        check(actual == [(r["owid_year"], D(r[f"{topic}_{option}_pct"])) for r in rows],
              "Indicator API disagrees")


def check_dictionary(r, data):
    root = ET.fromstring(data)
    check([x.get("abbr") for x in root.findall(".//{*}nation")] == ["BRA"], "Country")
    check([x.get("date") for x in root.findall(".//{*}collDate")] == [r["start"], r["end"]], "Timing")
    for topic in ("family", "friends"):
        field = r[topic + "_field"]
        [var] = [x for x in root.findall(".//{*}var") if x.get("name") == field]
        check(topic in var.findtext("{*}labl").lower(), "Wrong item")
        groups = var.findall("{*}catgry")
        check(sum(int(x.findtext("{*}catStat")) for x in groups) == int(r["n"]), "National case count")
        labels = {c.findtext("{*}catValu").strip(): c.findtext("{*}labl", "").strip() for c in groups}
        check(labels["1"] == "Very important" and labels["2"] == "Rather important", "Wrong codes")


def check_report(r, text):
    for topic in ("family", "friends"):
        field = r[topic + "_field"]
        [start] = re.finditer(rf"(?m)^{field}\.-", text)
        rest = text[start.end():]
        section = re.split(r"(?m)^\(N\)\s+\(", rest, maxsplit=1)
        check(len(section) == 2 and section[1].startswith(f'{int(r["n"]):,})'), "National table N")
        check(topic in section[0].lower(), "Wrong publication item")
        for option in ("very", "rather"):
            [cell] = re.findall(rf"(?m)^{option.title()} important\s+(\d+\.\d)\s", section[0])
            value = D(r[f"{topic}_{option}_pct"]).quantize(D("0.1"), rounding=ROUND_HALF_UP)
            check(D(cell) == value, f'{field} {topic} {option} {cell} vs {value}')


def verify(folder=None):
    rows = values()
    series(rows)
    manifest = local("sources.csv", "11d43dc367a9a6438db58664ff7a3f5df16932665deeac5b12ba43a08642a2e5")
    data = {}
    for f in manifest:
        name = f["name"]
        if folder is not None:
            raw = (Path(folder) / name).read_bytes()
        else:
            raw = subprocess.check_output(["curl", "--proto", "=https", "-fsSL", "--max-time", "90",
                                           "--retry", "2", f["url"]])
        check(sha256(raw).hexdigest() == f["sha256"], f"Changed file {name}")
        data[name] = raw
    for topic, var in [("family", 1076279), ("friends", 1076287)]:
        check_owid(rows, topic, data[topic+".csv"], [data[f"{i}.data.json"] for i in (var, var+1)])
    for r in rows:
        check_dictionary(r, data[r["study"] + ".xml"])
        check(data[r["questionnaire"]+".pdf"].startswith(b"%PDF-"), "Questionnaire")
        if r["report"]:
            pdf = data[r["report"] + ".pdf"]
            content = subprocess.check_output(["pdftotext", "-layout", "-", "-"], input=pdf)
            check_report(r, content.decode())
    print("Verified 20 published percentages twice, 16 printed cells and 10 sample/field checks.")


if __name__ == "__main__":
    verify()
