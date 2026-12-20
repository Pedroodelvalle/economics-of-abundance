"""Recompute take-up and OLS estimates for the two Indonesian offer experiments."""
import argparse
import csv
import hashlib
import io
import math
from pathlib import Path
import struct
from urllib.request import Request, urlopen

HERE = Path(__file__).resolve().parent
ARMS = ("gold", "standard", "merit", "no_news", "news")
COMPARISONS = {
    "platinum_vs_gold": (("standard", "merit"), "gold"),
    "standard_vs_gold": (("standard",), "gold"),
    "merit_vs_standard": (("merit",), "standard"),
    "eligibility_news": (("news",), "no_news"),
}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def table(name):
    with (HERE / name).open(encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def serialize(rows):
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=rows[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return buf.getvalue()


def load(source, directory):
    name, url = source["file"], source["url"]
    require(Path(name).name == name, "Bad file name")
    require(url.startswith(("https://dataverse.harvard.edu/api/access/datafile/",
                            "https://home.uchicago.edu/~bursztyn/")), "Unreviewed URL")
    if directory is None:
        request = Request(url, headers={"User-Agent": "EconomicsOfAbundanceReplication/1.0"})
        with urlopen(request, timeout=60) as response:
            raw = response.read()
    else:
        raw = (directory / name).read_bytes()
    require(hashlib.sha256(raw).hexdigest() == source["sha256"], f"{name}: SHA-256 mismatch")
    return raw


def read_stata(raw):
    """Numeric-only reader for these two Stata 118 files. No source script is run."""
    def block(tag):
        opening, closing = f"<{tag}>".encode(), f"</{tag}>".encode()
        require(raw.count(opening) == raw.count(closing) == 1, f"Unexpected {tag} block")
        return raw.split(opening, 1)[1].split(closing, 1)[0]

    require(block("release") == b"118" and block("byteorder") == b"LSF", "Stata format")
    k = struct.unpack("<H", block("K"))[0]
    n = struct.unpack("<Q", block("N"))[0]
    names = block("varnames")
    require(len(names) == 129 * k, "Stata names")
    names = [names[i:i + 129].split(b"\0")[0].decode() for i in range(0, len(names), 129)]
    require(len(set(names)) == k, "Duplicate column")
    types = struct.unpack(f"<{k}H", block("variable_types"))
    fmt = {65530: "b", 65528: "i", 65527: "f"}
    require(set(types) <= fmt.keys(), "Unexpected column type")
    row = struct.Struct("<" + "".join(fmt[t] for t in types))
    data = block("data")
    require(len(data) == n * row.size, "Truncated Stata data")
    missing = {65530: 101, 65528: 2147483621, 65527: 2**127}
    return [{key: None if value >= missing[t] else value
             for key, t, value in zip(names, types, vals)}
            for vals in row.iter_unpack(data)]


def observations(exp, rows):
    require(len(rows) == {1: 1260, 2: 180}[exp], "Unexpected assigned count")
    output = []
    for r in rows:
        if exp == 1:
            labels = [r[k] for k in ("Gold_benefits", "Platinum_upgrade", "Platinum_upgrade_merit")]
            require(sorted(labels) == [0, 0, 1] and r["platinum"] == sum(labels[1:]),
                    "Bad arm assignment")
            arm, y = ARMS[labels.index(1)], r["decision"]
            require(r["strata"] in range(1, 7), "Unknown stratum")
            controls = [int(r["strata"] == j) for j in range(2, 7)]
            controls.extend(r[f"caller_{j}"] for j in range(2, 10))
            if not r["exclude"]:
                require(sum(r[f"caller_{j}"] for j in range(1, 10)) == 1, "Caller ID")
        else:
            require(r["T"] in (0, 1), "Bad arm assignment")
            arm, y = ("news" if r["T"] else "no_news"), r["Y"]
            controls = [r["income"]]
        controls.extend(r[k] for k in ("credit_limit", "female", "muslim", "jakarta", "age"))
        require(r["exclude"] in (0, 1) and r["exclude"] == (y is None),
                "Sample flag and missing outcome disagree")
        if y is not None:
            require(y in (0, 1) and None not in controls, "Bad decision or missing covariate")
        output.append((arm, y, controls))
    return output


def dot(x, y):
    return math.fsum(a * b for a, b in zip(x, y))


def residual(x, basis):
    result = list(x)
    for unit in basis:
        scale = dot(result, unit)
        result = [a - scale * b for a, b in zip(result, unit)]
    return result


def fit(y, t, controls):
    """Frisch–Waugh–Lovell with an orthonormal basis for nuisance columns and HC1."""
    n = len(y)
    require(n == len(t) == len(controls) and set(t) == {0, 1}, "Invalid treatment")
    require(len({len(r) for r in controls}) == 1, "Ragged covariates")
    basis = []
    for column in ([1] * n, *zip(*controls)):
        r = residual(column, basis)
        norm = math.sqrt(dot(r, r))
        require(norm > 1e-10, "Collinear controls")
        basis.append([v / norm for v in r])
    x = residual(t, basis)
    yy = residual(y, basis)
    xx = dot(x, x)
    dof = n - len(basis) - 1
    require(xx > 1e-10 and dof > 0, "Treatment not identified")
    beta = dot(x, yy) / xx
    meat = math.fsum((a * (b - beta * a))**2 for a, b in zip(x, yy))
    return 100 * beta, 100 * math.sqrt(meat * n / dof) / xx


def aggregate(obs):
    results = []
    for arm in (*ARMS, "platinum_pooled"):
        members = ("standard", "merit") if arm == "platinum_pooled" else (arm,)
        all_y = [y for a, y, _ in obs if a in members]
        seen = [y for y in all_y if y is not None]
        require(len(all_y) == (420 if members[0] in ARMS[:3] else 90) * len(members) and seen, "Arm size")
        results.append(dict(experiment=1 if members[0] in ARMS[:3] else 2, arm=arm,
                            assigned=len(all_y), reached=len(seen), yes=int(sum(seen)),
                            yes_pct=f"{100 * sum(seen) / len(seen):.3f}"))
    return results


def effects(obs):
    results = []
    for ref in table("reported.csv"):
        key, model = ref["comparison"], ref["model"]
        treatment, control = COMPARISONS[key]
        people = [(y, int(a in treatment), c if model == "adjusted" else [])
                  for a, y, c in obs if y is not None and a in (*treatment, control)]
        beta, se = fit(*zip(*people))
        require(len(people) == int(ref["n"]), "Sample size differs from paper")
        require(f"{beta:.1f}" == ref["effect_pp"], f"{key} effect differs from paper")
        if ref["hc1_se_pp"]:
            require(f"{se:.1f}" == ref["hc1_se_pp"], f"{key} SE differs from paper")
        results.append(dict(comparison=key, model=model, n=len(people),
                            effect_pp=f"{beta:.3f}", hc1_se_pp=f"{se:.3f}"))
    return results


def reproduce(directory=None):
    manifests = table("sources.csv")
    require(len(manifests) == len({m["sha256"] for m in manifests}) == 6, "Incomplete manifest")
    sources = {r["file"]: load(r, directory) for r in manifests}
    obs = []
    for exp in (1, 2):
        obs.extend(observations(exp, read_stata(sources[f"Experiment{exp}.dta"])))
    return {"arms.csv": serialize(aggregate(obs)), "effects.csv": serialize(effects(obs))}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--directory", type=Path, help="Directory containing the pinned inputs")
    parser.add_argument("--print-csv", action="store_true")
    args = parser.parse_args()
    for name, text in reproduce(args.directory).items():
        if args.print_csv:
            print(name, text, sep="\n", end="")
        else:
            require(text == (HERE / name).read_text(encoding="utf-8"), f"{name}: mismatch")
            print(f"Verified {name}")
