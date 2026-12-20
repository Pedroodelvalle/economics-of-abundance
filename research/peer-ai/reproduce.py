"""Reproduce the PNAS peer-adoption estimates from the authors' five Claude Pro experiments."""
import argparse
from collections import Counter
import csv
from decimal import Decimal
import hashlib
from http.client import IncompleteRead
from io import BytesIO, StringIO
from itertools import groupby
from pathlib import Path
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET
from zipfile import ZipFile

from inference import estimate, require

HERE = Path(__file__).resolve().parent
SAMPLES = {1: 993, 2: 999, 5: 401, 7: 186, 8: 410}
SCENARIOS = (20, 40, 60, 80)
CORRECT = ("Entering a higher valuation for the Claude Pro subscription makes it more "
           "likely that I will receive the subscription and less likely that I will receive the bonus.")


def read_csv(filename):
    with (HERE / filename).open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream))


def serialize(rows):
    buf = StringIO()
    writer = csv.DictWriter(buf, fieldnames=rows[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue()


def published_link(article):
    # Use the public read-only OSF link published as reference 41 in the pinned paper.
    links = [node.get("{http://www.w3.org/1999/xlink}href", "")
             for node in ET.fromstring(article).iter("ext-link")]
    matches = [url for url in links if url.startswith("https://osf.io/z34mb/overview?view_only=")]
    require(len(matches) == 1, "Check the public OSF citation")
    return urlsplit(matches[0]).query


def fetch_source(request, name):
    # Retry transport failures only. No redirects, query parameters or survey records in logs.
    for attempt in range(3):
        try:
            with urlopen(request, timeout=90) as response:
                return response.read()
        except HTTPError as exc:
            if exc.code not in (408, 429, 500, 502, 503, 504):
                raise
        except (TimeoutError, ConnectionError, IncompleteRead, URLError):
            pass
        if attempt < 2:
            time.sleep(2 ** attempt)
    raise RuntimeError(f"{name}: source retrieval failed after three attempts")


def load_sources(directory):
    data = {}
    refs = read_csv("sources.csv")
    require(len(refs) == len({r["sha256"] for r in refs}) == 9, "Incomplete source manifest")
    for ref in refs:
        name, url = ref["file"], ref["url"]
        require(Path(name).name == name, "Invalid source name")
        if directory is None and name.endswith(".csv"):
            # The six separate OSF files also appear byte for byte in the signed-off archive.
            # The ZIP has already passed its digest check. Only read the specified member.
            archive = data["ai_replication_package_2026-07-14.zip"]
            with ZipFile(BytesIO(archive)) as z:
                member = "replication/data/" + name
                require(z.namelist().count(member) == 1, "Missing or duplicate replication file")
                raw = z.read(member)
        elif directory is None:
            if url.startswith("https://osf.io/download/"):
                url += "?" + published_link(data["pmc-paper.xml"])
            else:
                require(url.startswith("https://pmc-oa-opendata.s3.amazonaws.com/PMC13439080.1/"),
                        "Unreviewed host")
            request = Request(url, headers={"User-Agent": "EconomicsOfAbundanceReplication/1.0"})
            raw = fetch_source(request, name)
        else:
            raw = (directory / name).read_bytes()
        require(hashlib.sha256(raw).hexdigest() == ref["sha256"], f"{name}: SHA-256 mismatch")
        data[name] = raw
    return data


def qualtrics(raw):
    reader = csv.DictReader(StringIO(raw.decode("utf-8-sig"), newline=""))
    next(reader)  # Full question text
    next(reader)  # Qualtrics import identifiers
    return [{key.strip().lower(): value for key, value in row.items()} for row in reader]


def unique(rows, exp):
    ids = Counter(r["prolific_pid"] for r in rows)
    if exp != 5:
        return [r for r in rows if ids[r["prolific_pid"]] == 1]
    one = {}
    for r in rows:
        one.setdefault(r["prolific_pid"], r)
    return list(one.values())


def clean(exp, rows):
    people = []
    kept = unique(rows, exp)
    for row in kept:
        if exp != 5:
            if row["consent"] != "I agree to participate in the research" or row["finished"].upper() != "TRUE":
                continue
        if exp in (1, 2):
            if row["howmanykids_3"] not in {"1", "2", "3 or more"} or row["comprehension"] != CORRECT:
                continue
            require(row["treatment"] in ("0", "1"), "Unknown information condition")
            info = "risk" if row["treatment"] == "1" else "control"
        elif exp == 5:
            if not row["erosion"] or not row["belief_effect_post_1"]:
                continue
            if row["q_recaptchascore"] and float(row["q_recaptchascore"]) <= 0.5:
                continue
            require(row["erosion"] in ("yes", "no"), "Unexpected strong treatment")
            info = "risk" if row["erosion"] == "yes" else "control"
        else:
            if row.get("status") == "Survey Preview" or row["distributionchannel"] == "preview":
                continue
            if row["q_recaptchascore"] and float(row["q_recaptchascore"]) < 0.5:
                continue
            if not row["scenario"] or (exp == 8 and not row["info"]):
                continue
            require(row["scenario"] in ("20", "80"), "Unknown peer-adoption scenario")
            info = row.get("info", "none")
            require(info in ("control", "erosion", "none"), "Unexpected message")
            if info == "erosion":
                info = "risk"
        levels = SCENARIOS if exp in (1, 2, 5) else (int(row["scenario"]),)
        text = [row["q217" if exp == 7 and level == 80 else f"wtp{level}"] for level in levels]
        if len(levels) == 1 and not text[0]:
            continue
        bids = [Decimal(v) for v in text]
        require(all(v.is_finite() and v >= 0 for v in bids), "Invalid valuation")
        people.append((info, dict(zip(levels, bids))))
    require(len(people) == SAMPLES[exp], f"Unexpected sample for experiment {exp}")
    return people, dict(experiment=exp, exported=len(rows), after_id_filter=len(kept),
                        analyzed=len(people))


def cap(bid):
    return min(Decimal(60), bid)


def group_means(exp, people):
    levels = SCENARIOS if exp in (1, 2, 5) else (20, 80)
    for condition in (("all",) if exp == 7 else ("all", "control", "risk")):
        for level in levels:
            bids = [b[level] for info, b in people if (condition == "all" or info == condition)
                    and level in b]
            total = sum(cap(v) for v in bids)
            yield dict(experiment=exp, message=condition, peer_use_pct=level, n=len(bids),
                       above_cap=sum(v > 60 for v in bids), sum_usd=total,
                       mean_usd=f"{total / len(bids):.4f}")


def moments(exp, people):
    def row(key, group, values):
        return dict(experiment=exp, measure=key, group=group, n=len(values),
                    sum=sum(values), sum_squares=sum(x * x for x in values))

    if exp in (1, 2, 5):
        # Each participant responds at all four levels. Sum (level - 50)^2 = 2,000.
        slopes = [sum((x - 50) * cap(b[x]) for x in SCENARIOS) / 2000 for _, b in people]
        yield row("peer_slope", "all", slopes)
    else:
        for level, group in ((20, "baseline"), (80, "comparison")):
            yield row("peer_80_vs_20", group, [cap(b[level]) for _, b in people if level in b])
    if exp != 7:
        for message, group in (("control", "baseline"), ("risk", "comparison")):
            vals = [sum(map(cap, b.values())) / len(b) for m, b in people if m == message]
            yield row("risk_message", group, vals)


def calculate(summaries):
    groups = groupby(summaries, key=lambda row: (row["experiment"], row["measure"]))
    return [estimate(list(group)) for _, group in groups]


def reproduce(directory=None):
    sources = load_sources(directory)
    flow, means, summaries = [], [], []
    for exp in SAMPLES:
        rows = [r for name, data in sources.items() if name.startswith(f"exp{exp}_")
                for r in qualtrics(data)]
        people, counts = clean(exp, rows)
        flow.append(counts)
        means.extend(group_means(exp, people))
        summaries.extend(moments(exp, people))
    return {"samples.csv": serialize(flow), "means.csv": serialize(means),
            "moments.csv": serialize(summaries), "effects.csv": serialize(calculate(summaries))}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Folder with original files named as in sources.csv")
    parser.add_argument("--print-csv", action="store_true")
    args = parser.parse_args()
    for name, result in reproduce(args.directory).items():
        if args.print_csv:
            print(name, result, sep="\n", end="")
        else:
            require(result == (HERE / name).read_text(encoding="utf-8"), f"{name}: mismatch")
            print(f"Verified {name}")
