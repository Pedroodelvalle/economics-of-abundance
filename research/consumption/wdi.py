"""Reconcile World Bank world aggregates. Run as python -m consumption.wdi from research/."""
import csv
import io
import json
from decimal import Decimal
from pathlib import Path
from zipfile import ZipFile

from work.wdi import BULK_URL, checked_bytes, download, require

ROOT = Path(__file__).resolve().parent
VINTAGE = "2026-12-16"
HH = "NE.CON.PRVT.ZS"
GOV = "NE.CON.GOVT.ZS"
NAMES = {HH: "Households and NPISHs", GOV: "General government"}
API_URL = ("https://api.worldbank.org/v2/country/WLD/indicator/"
           + ";".join(NAMES) + "?source=2&format=json&per_page=500")
YEARS = range(1960, 2026)
COMMON = range(1970, 2025)
SHA_API = "0c8bd4758b54d97a10ee3e46b422960baf719cd66b240d70e89e130b2575270f"
SHA_BULK = "42d9fe478a6ae2b91384e3833493cc4194261207f849509e4c83d5d9fd7b4dde"


def label(code):
    return NAMES[code] + " final consumption expenditure (% of GDP)"


def check_value(k, val):
    year, code = k
    observed = year in COMMON or (year == 2025 and code == GOV)
    if not observed:
        require(val is None, f"Check missing data pattern {k}")
        return None
    require(type(val) in (Decimal, int) and Decimal(val).is_finite() and 0 < val < 100,
            f"Missing or invalid world share {k}")
    return Decimal(val)


def parse_json(raw):
    head, rows = json.loads(raw, parse_float=Decimal)
    require(head["lastupdated"] == VINTAGE and head["page"] == head["pages"] == 1,
            "Revised or paginated data")
    require(head["total"] == len(rows) == len(NAMES)*len(YEARS), "Incomplete response")
    out = {}
    for row in rows:
        code, year = row["indicator"]["id"], int(row["date"])
        key = (year, code)
        require(code in NAMES and year in YEARS and key not in out, f"Unexpected key {key}")
        require(row["countryiso3code"] == "WLD" and row["country"] == {"id": "1W", "value": "World"},
                "Wrong region")
        require(row["indicator"]["value"] == label(code) and
                row["unit"] == row["obs_status"] == row.get("scale", "") == "", "Changed definition")
        out[key] = check_value(key, row["value"])
    return out


def csv_bytes(rows):
    out = io.StringIO()
    csv.writer(out, lineterminator="\n").writerows(rows)
    return out.getvalue().encode()


def from_archives(fetch):
    """Extract both world rows, preserving nulls for the entire period."""
    rows = [["vintage", "country", "code", *YEARS]]
    for code in NAMES:
        with ZipFile(io.BytesIO(fetch(code))) as z:
            [f] = [n for n in z.namelist() if n.startswith(f"API_{code}_DS2_en_csv_")]
            tab = list(csv.reader(io.StringIO(z.read(f).decode("utf-8-sig"))))
        require(tab[0][:2] == ["Data Source", "World Development Indicators"] and
                tab[2][:2] == ["Last Updated Date", VINTAGE], "Revised bulk source")
        columns = ["Country Name", "Country Code", "Indicator Name", "Indicator Code",
                   *map(str, YEARS)]
        require(tab[4] in (columns, columns + [""]), "Unexpected bulk years or schema")
        [world] = [r for r in tab[5:] if r and r[1] == "WLD"]
        require(world[:4] == ["World", "WLD", label(code), code] and
                len(world) == len(tab[4]) and not any(world[len(columns):]), "Wrong row")
        rows.append([VINTAGE, world[1], code, *world[4:len(columns)]])
    return csv_bytes(rows)


def reconcile(api, bulk):
    header, *rows = csv.reader(io.StringIO(bulk.decode()))
    require(header == ["vintage", "country", "code", *map(str, YEARS)] and
            len(rows) == len(NAMES), "Missing years or series")
    for row, code in zip(rows, NAMES, strict=True):
        require(row[:3] == [VINTAGE, "WLD", code], "Wrong vintage or sector")
        for year, val in zip(YEARS, row[3:], strict=True):
            k = year, code
            require(api[k] == check_value(k, Decimal(val) if val else None), f"API/ZIP mismatch {k}")
    return csv_bytes([["year", "households_and_npish_pct_gdp", "government_pct_gdp"],
                      *[[y, api[y, HH], api[y, GOV]] for y in COMMON]])


def verify(online=False):
    api = parse_json(checked_bytes(ROOT / "raw/wdi.json", SHA_API))
    out = reconcile(api, checked_bytes(ROOT / "raw/bulk.csv", SHA_BULK))
    if online:
        require(parse_json(download(API_URL)) == api, "Live WDI cells changed")
        live = from_archives(lambda c: download(BULK_URL.format(c)))
        require(reconcile(api, live) == out, "Changed bulk values")
    return out


if __name__ == "__main__":
    print(verify().decode(), end="")
