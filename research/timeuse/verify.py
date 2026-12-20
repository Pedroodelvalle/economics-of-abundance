"""Dillon et al., arXiv v4. Check offline or pass the pinned PDF as the only argument."""
import csv
from decimal import Decimal as D
from fractions import Fraction
from hashlib import sha256
from io import StringIO
from pathlib import Path
import re
import subprocess
import sys
import unittest

HERE = Path(__file__).resolve().parent
URL = "https://arxiv.org/pdf/2504.11436v4"
SOURCE_SHA = "1aa08995b59eee4e684ec0bfdcbed05370f7b5f75b0f213d00878642064c8588"
TABLE_SHA = "f99d9e34c8f78922e1220c01bb51a759c497b24d2d8912f24ba13c20cdf5f613"
LABELS = {
    "outlook": "Outlook total session time",
    "email_free_blocks": "Email-free work time",
    "outlook_outside": "Outlook out-of-hours session time",
    "emails_read": "Emails read",
    "threads_replied": "Unique email threads replied to",
    "teams": "Teams meeting time",
    "meetings": "Total Teams meetings attended",
    "word": "Word total session time",
    "documents": "Completed documents",
    "three_apps_outside": "Total out-of-hours session time",
}
COUNTS = {"emails_read","threads_replied","meetings","documents"}
FIELDS = ("outcome,weekly_unit,pre_mean,pre_sd,itt,cluster_se,fdr,workers,worker_weeks,"
          "itt_minutes,se_minutes,all_itt,all_se,all_workers,all_worker_weeks").split(",")


def require(ok, message):
    if not ok:
        raise ValueError(message)


def pages_from(path):
    require(sha256(path.read_bytes()).hexdigest() == SOURCE_SHA, "Unreviewed source PDF")
    result = subprocess.run(["pdftotext","-layout","-enc","UTF-8",str(path.resolve()),"-"],
                            stdout=subprocess.PIPE, check=True, timeout=45)
    pages = result.stdout.decode("utf-8").replace("−","-").split("\f")
    return {i:"\n".join(" ".join(line.split()) for line in page.splitlines() if line.strip())
            for i,page in enumerate(pages,1)}


def outcome(page, label):
    lines = page.splitlines()
    i, = [k for k,line in enumerate(lines) if line.startswith(label+" ")]
    cells = lines[i][len(label)+1:].split()
    pre,ols,iv,workers,weeks = cells
    sd,se,iv_se = [v[1:-1] if v.startswith("(") and v.endswith(")") else ""
                   for v in lines[i+1].split()]
    for v in (pre,ols.rstrip("*"),iv.rstrip("*"),workers,weeks,sd,se,iv_se):
        require(re.fullmatch(r"-?\d+(?:\.\d+)?",v) is not None, "Malformed PDF cell")
    return [pre,sd,ols.rstrip("*"),se,ols.count("*"),workers,weeks]


def minutes(hours):
    return format((D(hours)*60).normalize(),"f")


def extract(path):
    p = pages_from(path)
    for page, anchors in {
        1:["66 firms and 7,137 knowledge workers","September 2023 and October 2024"],
        3:["7,137 participating workers (3,684 treated)"],
        7:["intent-to-treat (OLS)", "weeks 0-12"],
        8:["over post-period months 4-6", "30 minutes or more", "sharpened q-values"],
        9:["Table 2: Effects of Copilot Provision and Takeup", "OLS IV Workers n",
           "** q < 0.01", "intent-to-treat coefficients", "clustered at the individual level"],
        18:["maximum of 24 weeks", "Five firms have shorter treatment periods"],
        20:["8 hours in which they were most active", "June and July 2023", "99th percentile"],
        22:["sum of Outlook, Teams, and Word out-of-hours session time"],
        24:["Table B.2: Pre-Period Balance Test","Number of workers 3453 3684"],
        28:["Table D.1: Effects of Copilot in All Post-Period Weeks","OLS (SE) IV (SE)"],
    }.items():
        flattened = " ".join(p[page].split())
        for anchor in anchors:
            require(anchor in flattened, f"Review PDF p. {page}, missing {anchor}")
    csv_out = StringIO()
    out = csv.writer(csv_out,lineterminator="\n")
    out.writerow(FIELDS)
    for key,label in LABELS.items():
        pre,sd,itt,se,stars,n,weeks = outcome(p[9],label)
        base,dev,full,err,none,others,obs = outcome(p[28],label)
        require((pre,sd)==(base,dev) and none==0, "D.1 comparison changed")
        line, = [s for s in p[24].splitlines() if s.startswith(label+" ")]
        control,treated,_ = map(D,line[len(label)+1:].split())
        require(min(control,treated)<=D(pre)<=max(control,treated), "B.2 baseline mismatch")
        unit = "count" if key in COUNTS else "hours"
        conv = ["",""] if key in COUNTS else [minutes(itt),minutes(se)]
        q = ["unmarked","q_lt_0.05","q_lt_0.01"][stars]
        out.writerow([key,unit,pre,sd,itt,se,q,n,weeks,*conv,full,err,others,obs])
    return csv_out.getvalue()


def validate(text):
    table = csv.DictReader(StringIO(text))
    rows = list(table)
    require(table.fieldnames==FIELDS and [r["outcome"] for r in rows]==list(LABELS), "Schema or coverage")
    for r in rows:
        require(None not in r and None not in r.values(), "Missing or excess column")
        key = r["outcome"]
        require(all(D(r[c]).is_finite() and D(r[c])>0 for c in
                    ("pre_mean","pre_sd","cluster_se","all_se")), "Nonpositive baseline or uncertainty")
        require(0<int(r["workers"])<=int(r["all_workers"])<=7137, "Worker counts")
        require(int(r["workers"]) < int(r["worker_weeks"]) < int(r["all_worker_weeks"]), "Observation counts")
        require(D(r["itt"]).is_finite() and D(r["all_itt"]).is_finite(), "Invalid estimate")
        if key in COUNTS:
            require(r["weekly_unit"]=="count" and not r["itt_minutes"] and not r["se_minutes"], "Count as hours")
        else:
            require(r["weekly_unit"]=="hours", "Wrong unit")
            for source,target in (("itt","itt_minutes"),("cluster_se","se_minutes")):
                require(Fraction(r[source])*60==Fraction(r[target]), "Hour conversion")
    require(sha256(text.encode()).hexdigest()==TABLE_SHA, "Table differs from reviewed version")
    return {r["outcome"]:r for r in rows}


class Checks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = (HERE / "timeuse.csv").read_bytes().decode("utf-8")

    def test_independent_transcription(self):
        rows = validate(self.data)
        # OLS and worker counts checked visually against pp. 9 and 28.
        for k,itt,se,n,all_itt in (
            ("outlook","-1.37","0.13","6441","-1.29"),
            ("email_free_blocks","1.48","0.14","6441","1.44"),
            ("outlook_outside","-0.33","0.038","6441","-0.30"),
            ("emails_read","-6.69","1.62","6387","-7.46"),
            ("threads_replied","-0.16","0.17","6441","-0.18"),
            ("teams","0.10","0.054","6170","0.081"),
            ("meetings","0.24","0.11","6170","0.20"),
            ("word","0.14","0.065","2525","0.11"),
            ("documents","0.029","0.025","2525","0.030"),
            ("three_apps_outside","-0.25","0.050","6304","-0.24"),
        ):
            r = rows[k]
            self.assertEqual([r[c] for c in ("itt","cluster_se","workers","all_itt")],[itt,se,n,all_itt])
        self.assertEqual({k for k,r in rows.items() if r["fdr"]=="q_lt_0.01"},
                         {"outlook","email_free_blocks","outlook_outside","emails_read","three_apps_outside"})

    def test_manuscript_rounding_and_units(self):
        rows = validate(self.data)
        for k,mins,se,relative in (("outlook","-82.2","7.8",-12), ("three_apps_outside","-15","3",-9)):
            r = rows[k]
            self.assertEqual((r["itt_minutes"],r["se_minutes"]),(mins,se))
            self.assertEqual(round(100*D(r["itt"])/D(r["pre_mean"])),relative)
        self.assertEqual(rows["email_free_blocks"]["itt_minutes"],"88.8")
        self.assertEqual(3453+3684,7137)

    def test_columns_do_not_mix_access_and_adoption(self):
        label = LABELS["outlook"]
        block = label+" 11.65 -1.37** -2.03** 6441 250145\n(6.81) (0.13) (0.19)"
        self.assertEqual(outcome(block,label),["11.65","6.81","-1.37","0.13",2,"6441","250145"])
        for bad in (block+"\n"+block, block.replace("(0.13)",""), block.replace("-1.37**","na")):
            with self.assertRaises(ValueError):
                outcome(bad,label)

    def test_tampered_inputs_fail(self):
        with self.assertRaisesRegex(ValueError,"Unreviewed"):
            extract(HERE / "timeuse.csv")
        for before,after in (("-82.2","-82"),("6304","7137"),("-1.37","-2.03"),("count","hours"),
                             ("-0.25","0.25"),("q_lt_0.01","unmarked"),("0.050","-0.050")):
            with self.subTest(before=before), self.assertRaises(ValueError):
                validate(self.data.replace(before,after,1))


if __name__=="__main__":
    if len(sys.argv)>2:
        raise SystemExit("Usage: python3 -B verify.py [2504.11436v4.pdf]")
    if len(sys.argv)==2:
        result = extract(Path(sys.argv.pop()))
        validate(result)
        require(result.encode()==(HERE/"timeuse.csv").read_bytes(), "Source and local CSV disagree")
        print("Reconstructed Table 2 and D.1 values and checked B.2 from the pinned PDF.")
    unittest.main(verbosity=2)
