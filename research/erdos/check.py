"""Statement coverage at fixed monthly cuts of teorth/erdosproblems. Stdlib only."""
import argparse
import csv
from datetime import datetime, timezone
from hashlib import sha256
from io import StringIO
from pathlib import Path
import re
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
PIN = "77a93b3cd751c80ddd5005cb95a05d356600458e"
HISTORY_SHA = "3080b258982524cbaa4a0ef49d37112204ff303e426a959533d635fd8dd6c587"
MONTHS = ["2025-12"] + [f"2026-{i:02}" for i in range(1, 12)]
HEADER = ["month", "timestamp_utc", "total_problems", "formalized_statements", "commit", "yaml_sha256"]


def digest(raw):
    return sha256(raw).hexdigest()


def fetch(commit, filename):
    if not re.fullmatch("[a-f0-9]{40}", commit):
        raise ValueError("Expected a Git commit")
    with urlopen(f"https://raw.githubusercontent.com/teorth/erdosproblems/{commit}/data/{filename}",
                 timeout=60) as src:
        return src.read()


def select(history):
    picks = {}
    for row in csv.DictReader(StringIO(history.decode())):
        instant = datetime.strptime(row["date"], "%Y-%m-%d %H:%M:%S %z").astimezone(timezone.utc)
        key = instant.strftime("%Y-%m")
        if key in MONTHS:
            if key in picks and instant == picks[key][0]:
                raise ValueError("Ambiguous observation time")
            if key not in picks or instant > picks[key][0]:
                picks[key] = (instant, row)
    if set(picks) != set(MONTHS):
        raise ValueError("Incomplete history")
    return picks


def count(snapshot):
    # Deliberately strict for these twelve layouts. Reject new YAML structures.
    chunks = re.split(r"(?m)^- number: ", snapshot.decode())
    if chunks.pop(0).strip() or not chunks:
        raise ValueError("Unexpected collection")
    ids, yes = set(), 0
    for block in chunks:
        number = re.fullmatch(r'"(\d+)"', block.splitlines()[0])
        flags = re.findall(r'(?m)^  formalized:\n    state: "(yes|no)"$', block)
        if not number or number[1] in ids or len(flags) != 1 or block.count("  formalized:") != 1:
            raise ValueError("Duplicate entry or unexpected formalized.state")
        ids.add(number[1])
        yes += int(flags[0] == "yes")
    return len(ids), yes


def reproduce(directory=None):
    raw = (directory / "history.csv").read_bytes() if directory else fetch(PIN, "statistics_history.csv")
    if digest(raw) != HISTORY_SHA:
        raise ValueError("Expected the pinned history")
    picks = select(raw)
    out = StringIO()
    writer = csv.writer(out, lineterminator="\n")
    writer.writerow(HEADER)
    for key in MONTHS:
        instant, row = picks[key]
        commit = row["commit"]
        raw = ((directory / "months" / f"{key}.yaml").read_bytes()
               if directory else fetch(commit, "problems.yaml"))
        total, yes = count(raw)
        if (total, yes) != (int(row["total_problems"]), int(row["lean_formalized"])):
            raise ValueError(f"Recount disagrees with history at {key}")
        writer.writerow([key, instant.isoformat(), total, yes, commit, digest(raw)])
    return out.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--directory", type=Path, help="Local history.csv and months/YYYY-MM.yaml")
    parser.add_argument("--print", action="store_true", dest="emit")
    args = parser.parse_args()
    data = reproduce(args.directory)
    if args.emit:
        print(data, end="")
    elif data != (ROOT / "statements.csv").read_text(encoding="utf-8"):
        raise SystemExit("Review changes in observed dates, counts, commits or hashes")
    else:
        print("12 monthly snapshots agree with the history and committed CSV")
