"""Rebuild same-item agreement from public contingency counts. No personal records."""
from collections import Counter
import csv
from fractions import Fraction
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
TRIALS = ("binary", "attraction", "compromise")
PRODUCTS = ("Printer", "TV", "Cell")
MENUS = {
    trial: [(f"Bin.{p}_TC" if trial == "binary" else f"{trial[:4].title()}_{p}") for p in PRODUCTS]
    for trial in TRIALS
}
OPTIONS = {key: tuple(range(1, 3 if t == "binary" else 4)) for t in TRIALS for key in MENUS[t]}
RUNS = ("default", "zero")
FIELDS = ("run", "menu", "human", "model", "count")


def check(test, reason):
    if not test:
        raise ValueError(reason)


def group(rows):
    expected = {(run, q, i, j) for run in RUNS for q, ids in OPTIONS.items()
                for i, j in product(ids, repeat=2)}
    tables = {(run, q): Counter() for run in RUNS for q in OPTIONS}
    for row in rows:
        check(set(row) == set(FIELDS), "unexpected column")
        run, q, i, j, n = (row[k] for k in FIELDS)
        i, j, n = int(i), int(j), int(n)
        key = run, q, i, j
        check(n >= 0 and key in expected, "duplicate, unexpected or negative cell")
        expected.remove(key)
        tables[run, q][i, j] = n
    check(not expected, "missing cell, including structural zero")
    return tables


def score(cells):
    """Return number of pairs, exact hits, peer-mode hits and expected other-profile hits."""
    people, models = Counter(), Counter()
    for (i, j), count in cells.items():
        people[i] += count
        models[j] += count
    n = sum(people.values())
    check(n > 1, "no other participant")
    exact = sum(count for (i, j), count in cells.items() if i == j)
    popular = 0
    for answer, count in people.items():
        if not count:
            continue
        peers = {k: v - int(answer == k) for k, v in people.items()}
        leaders = [k for k, v in peers.items() if v == max(peers.values())]
        check(len(leaders) == 1, "tie after exclusion, review prediction rule")
        popular += count * int(leaders[0] == answer)
    others = Fraction(sum(h * models[k] for k, h in people.items()) - exact, n - 1)
    return n, exact, popular, others


def totals(rows, run="default"):
    check(run in RUNS, "unknown run")
    tables = group(rows)
    results = {}
    for kind, names in MENUS.items():
        t = tuple(map(sum, zip(*(score(tables[run, name]) for name in names))))
        check(t[0] == 501 and all(0 <= value <= t[0] for value in t[1:]), "wrong denominator")
        results[kind] = t
    return results


def read():
    with (HERE / "counts.csv").open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


if __name__ == "__main__":
    for name in RUNS:
        for trial, (n, exact, common, other) in totals(read(), name).items():
            print(name, trial, n, exact, common, *(f"{100*float(x)/n:.2f}%" for x in (exact, common, other)))
