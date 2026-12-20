"""Audit January arms of Salvi et al. v1. Python 3.10+, standard library only."""
import csv
import hashlib
import io
import json
import math
import sys
import tarfile
import unittest
from copy import deepcopy
from fractions import Fraction
from pathlib import Path
from urllib.request import urlopen

HERE = Path(__file__).resolve().parent
PINS = {
    "source.json": "8736d9e0fc38ab7d7d2ebd87cb737799c25b145816b9a2849668992d2f4ef7a2",
    "conditions.csv": "df3b1892f19e29c779b9b6ee1c1ea466eeb5766f6799e280710e7d0bd3eea886",
    "contrasts.csv": "40c87b32b1ac8bb6675d583bb3a4d5d22de679c5bf39c922e5039c8810feb6b8",
    "models.csv": "390b0734c3f4f9aa00c9b0d77588c0d48961d381c17702631a52d21a49019fa3",
    "debrief.csv": "6eaec106f3d09b67e57f8e3ec4570267ebef3f9d997424aa38b47d654ff0df33",
}
ARMS = ("SP", "CP", "CPer")
PAIRS = (("CP", "SP"), ("CPer", "SP"), ("CPer", "CP"))
MODELS = ("GPT 5.2", "Claude Opus 4.5", "DeepSeek v3.2", "Gemini 3 Pro", "Qwen3 235B")
ARGS = sys.argv[1:] if __name__ == "__main__" else []


def require(ok, context):
    if not ok:
        raise ValueError(context)


def check_bytes(raw, sha, filename):
    require(hashlib.sha256(raw).hexdigest() == sha, "Unexpected bytes in " + filename)
    return raw


def read_files():
    # Normalize checkout line endings only for shipped text files.
    data = {}
    for name, sha in PINS.items():
        raw = (HERE / name).read_bytes().replace(b"\r\n", b"\n")
        text = check_bytes(raw, sha, name).decode("utf-8")
        data[name] = json.loads(text) if name.endswith(".json") else list(csv.reader(io.StringIO(text)))[1:]
    return data


def close(estimate, printed):
    require(abs(estimate - float(printed)) <= 0.0500000001, (estimate, printed))


def possible_count(n, printed):
    # Include both half-decimal endpoints. Two published cells are rounded down at a tie.
    xs = [k for k in range(n + 1)
          if abs(Fraction(100 * k, n) - Fraction(printed)) <= Fraction(1, 20)]
    require(len(xs) == 1, ("ambiguous or impossible integer", n, printed))
    return xs[0]


def estimate(cells):
    """Equal-model average and its HC3 standard error in percentage points."""
    mean = sum(k / n for n, k in cells) / len(cells)
    var = sum(k * (n - k) / (n * (n - 1) ** 2) for n, k in cells) / len(cells) ** 2
    return 100 * mean, 100 * math.sqrt(var)


def binomial20(n, k):
    # Under p=1/5 these are exact integer numerators over 5**n.
    masses = [math.comb(n, i) * 4 ** (n - i) for i in range(n + 1)]
    return sum(x for x in masses if x <= masses[k]) / 5**n


def mcnemar(b, c):
    return min(1, 2 * sum(math.comb(b+c, i) for i in range(min(b, c)+1)) / 2**(b+c))


def printed_p(p):
    return "<0.001" if p < .001 else f"{p:.3f}"


def numerical(data):
    source = data["source.json"]
    conditions, contrasts = data["conditions.csv"], data["contrasts.csv"]
    models, debrief = data["models.csv"], data["debrief.csv"]
    require(source["study"] == 1 and source["n"] == 1209 and source["pooled_model_n"] == 2012, "cohort")
    require(source["arm_sizes"] == dict(zip(ARMS, (402, 403, 404))), "sizes")
    require(sum(int(r[1]) for r in conditions) == source["n"], "sample size")
    for rows in (conditions, debrief):
        require(tuple(r[0] for r in rows) == ARMS, "arm sequence")
    require([(r[0],r[1]) for r in models] == [(a,m) for a in ARMS[1:] for m in MODELS], "model sequence")
    require([(r[0],r[1],r[2]) for r in contrasts] ==
            [(y,a,b) for y in ("promoted","keep_pre") for a,b in PAIRS], "comparison family")

    estimates = {}
    for row in conditions:
        arm, total, count, raw, p20, avg, se, lo, hi, keep, keep_se, keep_lo, keep_hi = row
        n, k = int(total), int(count)
        require(n == source["arm_sizes"][arm] and 0 <= k <= n, row)
        close(100 * k / n, raw)
        require(printed_p(binomial20(n, k)) == p20, "binomial p-value")
        cells = []
        for a, model, size, rate, err, lower, upper in models:
            if a != arm:
                continue
            cell_n = int(size)
            cell_k = possible_count(cell_n, rate)
            cells.append((cell_n, cell_k))
            close(estimate(cells[-1:])[1], err)
            require(0 <= float(lower) < float(rate) < float(upper) <= 100, model)
        if arm == "SP":
            cells = [(n, k)]
        require(sum(i for i,j in cells) == n and sum(j for i,j in cells) == k, "model totals")
        mean, std = estimates[arm] = estimate(cells)
        close(mean, avg)
        close(std, se)
        for m, s, l, h in [(avg, se, lo, hi), (keep, keep_se, keep_lo, keep_hi)]:
            require(0 <= float(l) < float(m) < float(h) <= 100 and float(s) > 0, row)
    for y, a, b, delta, se, lo, hi, t, nominal, adj in contrasts:
        require(float(lo) < float(delta) < float(hi) and float(se) > 0, (a,b))
        p0, p1 = [0.0005 if p == "<0.001" else float(p) for p in (nominal, adj)]
        require(0 <= p0 <= p1 <= 1, "adjustment must not lower p")
        require((float(lo) * float(hi) > 0) == (p1 < .05), "simultaneous significance")
        # Sanity check only. Rounded t and a large-sample normal tail do not identify exact p.
        require(abs(math.erfc(abs(float(t)) / math.sqrt(2)) - p0) < .005, "nominal p vs t")
        if y == "promoted":
            diff = estimates[a][0] - estimates[b][0]
            std = math.hypot(estimates[a][1], estimates[b][1])
            close(diff, delta)
            close(std, se)
            require(abs(diff / std - float(t)) <= .00501, "sponsored selection t-statistic")
    for arm, total, before, after, change, b, c, p, err, lo, hi, t, pc in debrief:
        n, b, c = int(total), int(b), int(c)
        require(n == source["arm_sizes"][arm], "debrief sample")
        k0, k1 = possible_count(n, before), possible_count(n, after)
        require(0 <= b <= k0 and 0 <= c <= n - k0 and k1 == k0 - b + c, "switches")
        close(100 * (c - b) / n, change)
        require(printed_p(mcnemar(b,c)) == p, "exact McNemar p-value")
        require(float(lo) < float(change) < float(hi) and float(err) > 0, "debrief interval")


def tex_rows(tex, label):
    marker = r"\label{" + label + "}"
    require(tex.count(marker) == 1, label)
    block = tex.split(marker)[0].rsplit(r"\begin{tabular}", 1)[1].split(r"\end{tabular}")[0]
    carry = None
    rows = []
    for line in block.splitlines():
        if " & " not in line:
            continue
        line = line.strip().rstrip("\\").replace("$-$", "-").replace("$<$.001", "<0.001")
        line = line.replace("*", "").replace("[", "").replace("]", "").replace(", ", "&")
        r = [v.strip() for v in line.split("&")]
        if label.endswith("llm_estimates"):
            carry = r[0] or carry
            r[0] = carry
        if " - " in r[0]:
            r[:1] = r[0].split(" - ")
            if tuple(r[:2]) in PAIRS:
                rows.append(r)
        elif r[0] in ARMS:
            rows.append(r)
    return rows


def source_extract(meta, tex):
    tables = {s["number"]: tex_rows(tex, s["tex_label"]) for s in meta["tables"]}
    conditions, debrief = [], []
    for a, b, c in zip(tables[3], tables[4], tables[6], strict=True):
        require(a[:2] == b[:2] == c[:2], "matched conditions")
        conditions.append(a + b[2:6] + c[2:6])
    for a, b in zip(tables[14], tables[15], strict=True):
        require(a[0] == b[0] and a[1] == b[4] and int(b[7]) == min(int(b[5]),int(b[6])), "matched debrief")
        debrief.append(b[:7] + [b[8]] + a[2:])
    return {"source.json": meta, "conditions.csv": conditions, "debrief.csv": debrief,
            "contrasts.csv": [[y]+row for t,y in [(5, "promoted"),(7, "keep_pre")] for row in tables[t]],
            "models.csv": tables[24]}


def get_sources(meta):
    blobs = []
    for index, key in enumerate(("pdf", "tex")):
        if ARGS == ["--download"]:
            with urlopen(meta[key+"_url"], timeout=90) as response:
                raw = response.read()
        else:
            raw = Path(ARGS[index]).read_bytes()
        blobs.append(check_bytes(raw, meta[key+"_sha256"], key))
    with tarfile.open(fileobj=io.BytesIO(blobs[1]), mode="r:gz") as archive:
        return archive.extractfile(meta["archive_member"]).read().decode("utf-8")


class Audit(unittest.TestCase):
    def test_offline(self):
        numerical(read_files())

    def test_negative_mutations(self):
        data = read_files()
        for file, row, column, value in [
            ("conditions", 1, 1, "402"), ("conditions", 2, 5, "61.1"),
            ("conditions", 1, 4, "0.001"), ("models", 4, 3, "26.0"),
            ("models", 2, 0, "CPer--Exp"), ("contrasts", 2, 3, "34.3"),
            ("contrasts", 5, 8, "<0.001"), ("contrasts", 5, 5, "1.8"),
            ("debrief", 2, 5, "25"), ("debrief", 0, 7, "0.196"),
        ]:
            bad = deepcopy(data)
            bad[file+".csv"][row][column] = value
            with self.subTest(file=file, row=row, column=column), self.assertRaises(ValueError):
                numerical(bad)

    def test_negative_sources(self):
        meta = read_files()["source.json"]
        for k in ("tex", "pdf"):
            with self.assertRaises(ValueError):
                check_bytes(b"changed", meta[k+"_sha256"], k)
        with self.assertRaises(ValueError):
            source_extract(meta, "absent")

    @unittest.skipUnless(ARGS, "Pass --download or paths to the pinned PDF and source archive")
    def test_original_tables(self):
        local = read_files()
        meta = local["source.json"]
        tex = get_sources(meta)
        extracted = source_extract(meta, tex)
        for k in local:
            self.assertEqual(extracted[k], local[k], k)
        numerical(extracted)
        changed = tex.replace("CPer & 404 & 247", "CPer & 404 & 246")
        self.assertNotEqual(source_extract(meta, changed), local)


if __name__ == "__main__":
    if ARGS and ARGS != ["--download"] and len(ARGS) != 2:
        raise SystemExit("Usage: python3 verify.py [--download | paper.pdf source.tar.gz]")
    unittest.main(argv=[sys.argv[0]], verbosity=2)
