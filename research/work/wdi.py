"""Reproduce the WDI employment series offline. Python 3.9+, standard library."""
import argparse
import csv
import hashlib
import io
import json
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent
SECTORS = {"AGR": "agriculture", "IND": "industry", "SRV": "services"}
CODES = tuple(f"SL.{k}.EMPL.ZS" for k in SECTORS)
YEARS = tuple(range(1991, 2026))
VINTAGE = "2026-12-16"
API_URL = ("https://api.worldbank.org/v2/country/WLD/indicator/"
           + ";".join(CODES) + "?source=2&format=json&per_page=500")
BULK_URL = "https://api.worldbank.org/v2/en/indicator/{}?downloadformat=csv"
SOURCE_SHA = "fb1661d25c2ad41f38891ddf30f00d36cbb11ce2405a247be036bc34759c8e60"
CROSSCHECK_SHA = "67723abfedc156beabda9874b3fc67d11f0fc287f0d20cb7162be49099b7c872"


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def checked_bytes(path, digest):
    data = path.read_bytes()
    require(hashlib.sha256(data).hexdigest() == digest, f"Unexpected input hash: {path.name}")
    return data


def parse_json(source):
    """Check one complete historical response, including null observations."""
    header, records = json.loads(source, parse_float=Decimal)
    require(header["lastupdated"] == VINTAGE, "WDI revision, review separately")
    require(header["page"] == header["pages"] == 1, "Unexpected pagination")
    require(header["total"] == len(records) == 198, "Incomplete response")
    seen = set()
    values = {}
    for r in records:
        year = int(r["date"])
        code = r["indicator"]["id"]
        require(code in CODES and (year, code) not in seen, "Unexpected or duplicate series key")
        seen.add((year, code))
        require(r["countryiso3code"] == "WLD" and r["country"] == {"id": "1W", "value": "World"},
                "Expected World aggregate")
        sector = SECTORS[code.split(".")[1]]
        require(r["indicator"]["value"] == f"Employment in {sector} (% of total employment) (modeled ILO estimate)",
                "Definition changed")
        require(r["obs_status"] == "" and r["unit"] == "", "Flag or scaling changed")
        value = r["value"]
        if year in YEARS:
            require(type(value) in (Decimal, int) and 0 <= value <= 100, "Missing or invalid share")
            values[year, code] = Decimal(value)
        else:
            require(1960 <= year < YEARS[0] and value is None, "Unexpected value outside interval")
    require(seen == {(year, code) for year in range(1960, 2026) for code in CODES},
            "Unbalanced response")
    for year in YEARS:
        total = sum(values[year, code] for code in CODES)
        require(abs(total - 100) <= Decimal("0.00001"), f"Invalid sector total in {year}")
    return values


def from_archives(fetch):
    """Retain just the World line of each bulk ZIP, never country microdata."""
    output = io.StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(["vintage", "region", "code", *YEARS])
    for short, code in zip(SECTORS, CODES):
        with ZipFile(io.BytesIO(fetch(short, code))) as z:
            [name] = [n for n in z.namelist() if n.startswith("API_" + code + "_DS2_en_csv_")]
            rows = list(csv.reader(io.StringIO(z.read(name).decode("utf-8-sig"))))
        require(rows[0][:2] == ["Data Source", "World Development Indicators"], "Wrong data source")
        require(rows[2][:2] == ["Last Updated Date", VINTAGE], "Bulk ZIP vintage has changed")
        cols = rows[4]
        require(cols[:4] == ["Country Name", "Country Code", "Indicator Name", "Indicator Code"],
                "Bulk schema changed")
        [wld] = [r for r in rows[5:] if r and r[1] == "WLD"]
        require(wld[0] == "World" and wld[3] == code, "Wrong aggregate or series")
        require(all(not wld[cols.index(str(y))] for y in range(1960, YEARS[0])),
                "Unexpected pre-1991 observation")
        writer.writerow([VINTAGE, wld[1], code, *(wld[cols.index(str(y))] for y in YEARS)])
    return output.getvalue().encode("utf-8")


def from_crosscheck(source):
    rows = list(csv.reader(io.StringIO(source.decode("utf-8"))))
    require(rows[0] == ["vintage", "region", "code", *map(str, YEARS)], "Bulk header mismatch")
    require(len(rows) == 4, "Missing bulk series")
    data = {}
    for row, code in zip(rows[1:], CODES):
        require(row[:3] == [VINTAGE, "WLD", code] and len(row) == len(YEARS) + 3,
                "Mislabeled bulk series")
        for year, value in zip(YEARS, row[3:]):
            data[year, code] = Decimal(value)
    return data


def download(url):
    with urlopen(url, timeout=45) as response:
        require(response.status == 200, f"Download error: {url}")
        return response.read()


def verify(online=False):
    raw = checked_bytes(ROOT / "raw/wdi.json", SOURCE_SHA)
    bulk = checked_bytes(ROOT / "raw/wdi-bulk-world.csv", CROSSCHECK_SHA)
    values = parse_json(raw)
    require(values == from_crosscheck(bulk), "API vs bulk mismatch")
    if online:
        # Revised editions must never overwrite the archived release.
        live = parse_json(download(API_URL))
        require(values == live, "WDI API cells changed")
        live_bulk = from_archives(lambda _, c: download(BULK_URL.format(c)))
        require(values == from_crosscheck(live_bulk), "WDI ZIP cells changed")
    return values


def as_csv(values, places=None):
    out = io.StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(["year", *SECTORS.values()])
    for year in YEARS:
        cells = [values[year, code] for code in CODES]
        if places is not None:
            cells = [n.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP) for n in cells]
        writer.writerow([year, *cells])
    return out.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--online", action="store_true", help="Additionally compare against the live World Bank API and bulk files")
    parser.add_argument("--places", type=int, choices=[1, 2], help="Optional display precision; full precision by default")
    args = parser.parse_args()
    print(as_csv(verify(args.online), args.places), end="")
