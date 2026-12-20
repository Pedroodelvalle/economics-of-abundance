"""Recount the released predictions, independent of the authors' model fitting code."""
from collections import Counter
import csv
from fractions import Fraction
import gzip
from hashlib import sha256
from io import StringIO
from itertools import product
import json
import re
import subprocess
import sys

from twins.agreement import FIELDS, MENUS, OPTIONS, RUNS, check, totals

VERSION = "afe2bb933fce377ed196f441a4c12962cb55a53a"
BASE = f"https://raw.githubusercontent.com/TianyiPeng/Twin-2K-500-Mega-Study/{VERSION}/"
PAPER = "https://arxiv.org/pdf/2509.19088v5"
RAW = ".dat/context_effects/raw_data/"
MAIN = "results/context_effects/full_persona_without_reasoning_2025-06-18/"
ZERO = "results/context_effects/temperature_zero_2025-07-31/"
PINS = {
    PAPER: "270cfeb02a72befa3ab5f26b494016113943f85e26fe47d8c55f1a7d0fcd281b",
    RAW + "response.csv": "34fa162ebdf097b886ba562d20ba74d81b5269efba89b8a28fa0e0e6bad97c80",
    RAW + "survey.qsf": "0bb1a6e0aea2166927816ffe97037c59253f50ea162b59a4faa3a55d88c1bcb8",
    MAIN + "context_effects.yaml": "cb8f2fffebf6accd9c15226749c6eedf06ff06547d5fcdb0213dacfa182d1695",
    MAIN + "consolidated_llm_labels.csv.gz": "7341f7e31abf0079694425dc1d9a1fa3f1ca2f4a7b9ff3a42f9159738de52687",
    MAIN + "consolidated_llm_values.csv.gz": "a09fb04d53f394755800aa2bfc825885230a5011bc8e0d4f33374c6b46273f34",
    ZERO + "context_effects_temperature_zero.yaml": "3d00e3e9c3fb27e086b240dce88ebadc7e1565c4fe8d7e968dbe8e37fa050faf",
    ZERO + "consolidated_llm_labels.csv.gz": "a77f6ade76739cf0d3436a738542e7b99c0e5ad42f4d485d746b0d32ede4976e",
    ZERO + "consolidated_llm_values.csv.gz": "bf4397d55edc23617fd2b053191d383525224799b62e789e4cd71c29e84b7850",
}


def fetch(key):
    content = subprocess.check_output(["curl", "-fsSL", "--proto", "=https", "--max-time", "90",
                                      "--retry", "2", key if key == PAPER else BASE + key])
    check(sha256(content).hexdigest() == PINS[key], f"Review changed source {key}")
    return gzip.decompress(content) if key.endswith(".gz") else content


def responses(key):
    table = csv.DictReader(StringIO(fetch(key).decode("utf-8-sig"), newline=""))
    header, codes = next(table), next(table)
    check(header["TWIN_ID"] == codes["TWIN_ID"] == "TWIN_ID", "missing metadata")
    data = {}
    for row in table:
        ident = row["TWIN_ID"]
        check(ident and ident not in data, "duplicate or missing participant")
        data[ident] = {k: row[k] for k in OPTIONS if row[k]}
        check(len(data[ident]) == 3, "wrong number of answers")
        for menus in MENUS.values():
            check(len(set(menus) & set(data[ident])) == 1, "missing or duplicated task")
    check(len(data) == 501, "sample changed")
    return data


def form_labels():
    labels = {}
    for entry in json.loads(fetch(RAW + "survey.qsf"))["SurveyElements"]:
        if entry["Element"] != "SQ":
            continue
        desc = entry["Payload"]
        key = desc["DataExportTag"]
        if key in OPTIONS:
            check(key not in labels and not desc.get("Randomization"), "check menu mapping")
            # Attr_TV and Comp_TV contain nonconsecutive Qualtrics choice identifiers.
            labels[key] = {desc["RecodeValues"][i]: re.sub(r"<[^>]*>", "", v["Display"]).strip()
                           for i, v in desc["Choices"].items()}
            check(set(map(int, labels[key])) == set(OPTIONS[key]), "invalid menu codes")
            check(len(set(labels[key].values())) == len(OPTIONS[key]), "ambiguous item")
    check(labels.keys() == OPTIONS.keys(), "incomplete questionnaire")
    return labels


def rebuild():
    human = responses(RAW + "response.csv")
    labels = form_labels()
    rows = []
    variants = {}
    for run, prefix, cfg, temp in [(RUNS[0], MAIN, "context_effects", "0.7"),
                                    (RUNS[1], ZERO, "context_effects_temperature_zero", "0.0")]:
        config = fetch(prefix + cfg + ".yaml").decode().splitlines()
        settings = {s.strip() for s in config}
        check({'model_name: "gpt-4.1"', "persona_variant: full", "empty_persona_prompt: false",
               "include_reasoning: false", "temperature: " + temp} <= settings, "model variant")
        model = responses(prefix + "consolidated_llm_values.csv.gz")
        named = responses(prefix + "consolidated_llm_labels.csv.gz")
        check(human.keys() == model.keys() == named.keys(), "different samples")
        tally = Counter()
        for person, answers in human.items():
            check(answers.keys() == model[person].keys() == named[person].keys(), "different menus")
            for menu, value in answers.items():
                pred = model[person][menu]
                check(value in labels[menu] and labels[menu][pred] == named[person][menu], "item mapping")
                tally[menu, int(value), int(pred)] += 1
        for menu, choices in OPTIONS.items():
            for i, j in product(choices, repeat=2):
                rows.append(dict(zip(FIELDS, map(str, (run, menu, i, j, tally[menu, i, j])))))
        variants[run] = (model, named)
    for run, (model, named) in variants.items():
        # A separate implementation uses individual pairs, without the marginal-count shortcut.
        for kind, (n, hits, mode, other) in totals(rows, run).items():
            persons = [(q, i) for q in MENUS[kind] for i in human if q in human[i]]
            check(len(persons) == n, "unmatched sample")
            observed = common = alternate = 0
            for q, i in persons:
                rest = [j for j in human if j != i and q in human[j]]
                answer = human[i][q]
                observed += int(named[i][q] == labels[q][answer])
                common += int(Counter(human[j][q] for j in rest).most_common(1)[0][0] == answer)
                alternate += Fraction(sum(model[j][q] == answer for j in rest), len(rest))
            check((observed, common, alternate) == (hits, mode, other), "row-wise comparison")
    return rows


def check_paper(rows):
    text = subprocess.check_output(["pdftotext", "-f", "119", "-l", "122", "-", "-"], input=fetch(PAPER))
    paper = " ".join(text.decode().split())
    check("501 human participants" in paper, "sample")
    for trial, (n, exact, _, _) in totals(rows).items():
        check(f"{round(100*exact/n)}% " + ("accuracy " if trial == "binary" else "") +
              f"on {trial} trials" in paper, trial)


if __name__ == "__main__":
    data = rebuild()
    check_paper(data)
    writer = csv.DictWriter(sys.stdout, FIELDS, lineterminator="\n")
    writer.writeheader()
    writer.writerows(data)
