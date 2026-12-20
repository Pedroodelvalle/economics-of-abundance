"""Frank et al., 10.1002/mar.70074. Published 2A percentages and arithmetic checks."""
import csv
from decimal import Decimal as D, ROUND_HALF_UP
from fractions import Fraction
from hashlib import sha256
from io import StringIO
from itertools import product
import json
from math import erfc, sqrt
from pathlib import Path
import re
import subprocess
import sys
import unittest
from urllib.parse import urlsplit
from urllib.request import Request, urlopen

HERE = Path(__file__).resolve().parent
API = "https://api.nva.unit.no/publication/019cfc17212b-828eded8-6c0c-4ba3-a9f4-f39f7159baa8"
FILE = "a3fefe52-4158-4237-82f9-d74b34dde92c"
SOURCE_SHA = "78552076df614c6e6285011f1124bc2c54546e692d75bfb0f7f434f79fb07786"
CSV_SHA = "285590088a5a5c11b56aaf6604439c651a60ae70d5ae8e5d9e09ada5f0b1c977"
FIELDS = "study,n,products,min_auto_choices,control_pct,scarcity_pct,chi2_df1,p_relation,p_bound_or_value,cramers_v"
# 2B enrollment and percentages, ordered as autonomous, alert only, neither.
OTHER = (325, ("4.3","79.1","16.7"), ("11.7","70.4","17.9"))


def check(ok, why):
    if not ok:
        raise ValueError(why)


def download():
    def metadata(url):
        with urlopen(Request(url, headers={"Accept":"application/json"}), timeout=40) as response:
            return json.load(response)
    meta = metadata(API)
    check(meta["entityDescription"]["reference"]["doi"]=="https://doi.org/10.1002/mar.70074",
          "Wrong DOI")
    file, = [f for f in meta["associatedArtifacts"] if f["identifier"]==FILE]
    check(file["type"]=="OpenFile" and file["publisherVersion"]=="PublishedVersion"
          and file["mimeType"]=="application/pdf" and file["size"]==625676
          and file["license"]=="https://creativecommons.org/licenses/by-nc/4.0/", "Review NVA record")
    link = metadata(API+"/filelink/"+FILE)
    alias = link["alias"]
    check(link["fileIdentifier"]==FILE and alias.startswith("https://api.nva.unit.no/publication/file/"),
          "Unexpected NVA file link")
    with urlopen(alias, timeout=50) as response:
        check(urlsplit(response.url).scheme=="https", "Expected HTTPS")
        return response.read()


def extract(pdf):
    check(sha256(pdf).hexdigest()==SOURCE_SHA, "Unreviewed PDF")
    raw = subprocess.run(["pdftotext","-raw","-enc","UTF-8","-","-"],input=pdf,
                         stdout=subprocess.PIPE,check=True,timeout=45).stdout.decode("utf-8")
    pages = {i:" ".join(re.sub(r"-\r?\n(?=[a-z])","",s).replace("‐","-").replace("²","2").split())
             for i,s in enumerate(raw.split("\f"),538)}
    for i,markers in {
        545:["7 | Study 2A", "from Prolific", "two conditions"],
        546:["automatically make purchases", "Black Friday", "abundance of products",
             "six products", "in a randomized order", "at least four of the six choices"],
        547:["2A were forced", "or no AI shopping assistant", "smartphone", "6.10, p = 0.014, V = 0.13"],
        548:["N = 167", "digital camera", "Mechanical Turk"],
        550:["N = 180", "laptop", "binary choice format"],
        553:["Data Availability Statement","upon reasonable request"],
    }.items():
        for m in markers:
            check(m in pages[i],f"Review page {i} for {m}")
    n, = re.findall(r"US consumers \(N = (\d+)",pages[545])
    block = pages[546].split("7.2.2 | Main Analyses")[1].split("Finally,")[0]
    left,right = block.split("Second, we tested")
    out = StringIO()
    w = csv.writer(out,lineterminator="\n")
    w.writerow(FIELDS.split(","))
    for threshold,text in ((1,left),(4,right)):
        chi,relation,p,v = re.findall(r"χ2 *\(1\) = ([\d.]+), p ([<=]) ([\d.]+), V = (\d\.\d+)",text)[0]
        low,high = re.findall(r"(\d+\.\d)%",text)
        check(text.index("control condition")<text.index("scarcity condition"),"Condition order changed")
        w.writerow(["2A",n,6,threshold,low,high,chi,{"=":"eq","<":"lt"}[relation],p,v])
    # The opt-out experiment is an exclusion check, never part of the chart.
    other_n, = re.findall(r"recruited (\d+) UK consumers",pages[547])
    other = pages[547].split("8.2.2 | Main Analyses")[1] + pages[548].split("We conducted")[0]
    shares = re.findall(r"(\d+\.\d)%",other)
    check((int(other_n),tuple(shares[1::2]),tuple(shares[::2]))==OTHER,"Review 2B values")
    return out.getvalue()


def possible(n,percentages):
    # Values in tenths of a percentage point. Include ties at both endpoints.
    bins = []
    for pct in percentages:
        value = D(pct)*10
        check(0<=value<=1000 and value==int(value),"Expected a percentage with one decimal")
        bins.append([i for i in range(n+1) if 2*abs(1000*i-int(value)*n)<=n])
    return list(product(*bins))


def splits(total,control,scarcity,exhaustive=False):
    for nc in range(1,total):
        ns = total-nc
        for a,b in product(possible(nc,control),possible(ns,scarcity)):
            if exhaustive and (sum(a)!=nc or sum(b)!=ns):
                continue
            if not exhaustive and len(a)==2 and (a[0]<a[1] or b[0]<b[1]):
                continue
            yield nc,ns,a,b


def stats(nc,ns,c,s):
    n = nc+ns
    yes = c+s
    chi = Fraction(n*(c*ns-s*nc)**2,nc*ns*yes*(n-yes))
    return float(chi),erfc(sqrt(chi/2)),sqrt(chi/n)


def check_table(text):
    reader = csv.DictReader(StringIO(text))
    rows = list(reader)
    check(reader.fieldnames==FIELDS.split(",") and len(rows)==2,"Schema")
    check([(r["study"],r["n"],r["products"],r["min_auto_choices"]) for r in rows]
          ==[("2A","201","6","1"),("2A","201","6","4")],"Study, denominator or threshold")
    ctrl = [r["control_pct"] for r in rows]
    scarce = [r["scarcity_pct"] for r in rows]
    candidates = list(splits(201,ctrl,scarce))
    check(len(candidates)==1,"Rounded percentages do not imply a unique solution")
    nc,ns,a,b = candidates[0]
    for row,c,s in zip(rows,a,b):
        chi,p,v = stats(nc,ns,c,s)
        check(f"{chi:.2f}"==row["chi2_df1"] and f"{v:.2f}"==row["cramers_v"],"Test mismatch")
        check((row["p_relation"]=="eq" and f"{p:.3f}"==row["p_bound_or_value"])
              or (row["p_relation"]=="lt" and p<float(row["p_bound_or_value"])), "p mismatch")
    check(sha256(text.encode()).hexdigest()==CSV_SHA,"Unexpected CSV change")
    return candidates[0]


class Checks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = (HERE/"urgency.csv").read_bytes().decode()

    def test_2a_unique_reconstruction(self):
        self.assertEqual(check_table(self.text),(91,110,(52,6),(85,29)))
        for n,counts,display in ((91,(52,6),("57.1","6.6")), (110,(85,29),("77.3","26.4"))):
            self.assertEqual(tuple(str((D(100*x)/n).quantize(D("0.1"),rounding=ROUND_HALF_UP))
                                   for x in counts),display)

    def test_independent_pearson(self):
        for c,s in [(52,85),(6,29)]:
            table = ((c,91-c),(s,110-s))
            expected = [[sum(row)*sum(col)/201 for col in zip(*table)] for row in table]
            x2 = sum((v-e)**2/e for row,exp in zip(table,expected) for v,e in zip(row,exp))
            self.assertAlmostEqual(x2,stats(91,110,c,s)[0],12)

    def test_2b_excluded(self):
        self.assertEqual(list(splits(*OTHER,exhaustive=True)),[])
        # High-autonomy percentages plus chi-square alone fit the split below.
        # The remaining control percentage and Cramer's V fail at printed precision.
        candidates = [(a,b,x,y) for a,b,(x,),(y,) in splits(325,["4.3"],["11.7"])
                      if round(stats(a,b,x,y)[0],2)==6.10]
        self.assertEqual(candidates,[(163,162,7,19)])
        self.assertEqual(possible(163,["79.1"]),[(129,)])
        self.assertEqual(163-129-7,27)
        x2,p,v = stats(163,162,7,19)
        self.assertEqual((round(x2,2),round(p,3),round(v,2)),(6.10,0.014,0.14))
        self.assertEqual(round(100*27/163,1),16.6)
        self.assertEqual(possible(163,OTHER[1]),[])

    def test_corruption_or_ambiguity(self):
        with self.assertRaisesRegex(ValueError,"Unreviewed"):
            extract(b"changed")
        for a,b in (("201","1206"), ("2A","2B"), ("6,4,","6,3,"), ("57.1","57.2"),
                    ("13.54","13.40"), ("lt,0.001","eq,0.001"), ("26.4","0.264")):
            with self.subTest(a=a), self.assertRaises(ValueError):
                check_table(self.text.replace(a,b,1))
        self.assertGreater(len(list(splits(8,["100.0","0.0"],["100.0","0.0"]))),1)


if __name__=="__main__":
    if sys.argv[1:]==["--download"]:
        sys.argv.pop()
        text = extract(download())
        check_table(text)
        check(text.encode()==(HERE/"urgency.csv").read_bytes(),"Source differs from local CSV")
        print("Verified published PDF, 2A rows and 2B exclusion.")
    unittest.main(verbosity=2)
