"""python3 -B -m unittest -v test_panels (add CHECK_PANELS_SOURCE=1 to rebuild)."""
from collections import Counter
import csv
from decimal import Decimal as D
from hashlib import sha256
from io import StringIO
import os
from statistics import median, quantiles
import unittest

import panels as p


EXPECTED = [
    ["1a", "US", "2022-07", "permanent_human_extinction", "all_causes", "100", "185", "0.1", "5", "30"],
    ["2", "US", "2024-03", "permanent_human_extinction", "all_causes", "100", "251", "1", "5", "21"],
]


class Audit(unittest.TestCase):
    def test_outputs(self):
        self.assertEqual(p.verify(), EXPECTED)
        for name, digest in (
            ("panels.csv", "164c004164912299f1c1d4d52bc6ecc89333991e9ac6f03f5e5f568b81eae8d2"),
            ("panel-ranks.csv", "9c89fdb15becae43380df9c03517549d88e54579f22e332b9cf5ce0ff8fc5cc3"),
        ):
            self.assertEqual(sha256((p.HERE / name).read_bytes()).hexdigest(), digest)

    def test_falsified_observations(self):
        summary, ranks = [(p.HERE / file).read_text(encoding="utf-8")
                          for file in ("panels.csv", "panel-ranks.csv")]
        for a,b in (("2022-07", "2024-03"), ("all_causes", "AI"), ("100,185", "78,185"),
                    ("185,", "198,"), ("1,5,21", "1,5,20"), ("permanent_", "near_")):
            with self.subTest(a=a), self.assertRaises(ValueError):
                p.validate(summary.replace(a,b,1), ranks)
        for a,b in (("188,189", "189,190"), ("0.5,20,22", "0,20,22"), ("174,14", "174,13"),
                    ("20,22", "22,20"), ("46,2,46,2", "46,2,47,2"), ("93,94", "93,95")):
            with self.subTest(a=a), self.assertRaises(ValueError):
                p.validate(summary, ranks.replace(a,b,1))

    def test_source_changes_fail_closed(self):
        for key in p.FILES:
            with self.subTest(key=key), self.assertRaisesRegex(ValueError, "Unreviewed"):
                p.pinned(key, lambda url: b"altered source")

    def test_study_specific_filters(self):
        r = {"Progress":"100", "age":"18", "Duration (in seconds)":"41", "attn_check":"5"}
        self.assertTrue(p.include("1a", r))
        for key,value in (("Progress","99"), ("age","17"), ("Duration (in seconds)","40"),
                          ("attn_check","4")):
            self.assertFalse(p.include("1a", {**r, key:value}))
        self.assertTrue(p.include("2", {"progress":"100", "attn":"1"}))
        self.assertFalse(p.include("2", {"progress":"99", "attn":"1"}))
        self.assertFalse(p.include("2", {"progress":"100", "attn":"0"}))
        with self.assertRaises(ValueError):
            p.include("1b", r)

    def test_interpolation(self):
        for values in ([0,1,5,22,45], [0,0,10,100], [0,1,5,7,9,20,22]):
            data = list(map(D,values))
            self.assertEqual([p.rank_row("test",data,k)[-1] for k in (1,2,3)],
                             quantiles(data,n=4,method="inclusive"))


def moments(values, m_places, sd_places):
    n = len(values)
    total = sum(values)
    s2 = (sum(v*v for v in values) - total*total/n)/(n-1)
    return round(total/n,m_places), round(s2.sqrt(),sd_places)


@unittest.skipUnless(os.environ.get("CHECK_PANELS_SOURCE")=="1", "Opt in to retrieve eight pinned sources")
class SourceAudit(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        raw = {url:p.fetch(url) for url,digest in p.FILES.values()}
        cls.output = p.verify(True, raw.__getitem__)
        def records(key):
            data = raw[p.FILES[key][0]].decode("utf-8-sig")
            return list(csv.DictReader(StringIO(data,newline="")))
        first, second = records("1a.csv"), records("2.csv")
        cls.flow = Counter((r["Progress"]=="100", r["attn_check"]) for r in first)
        cls.finished = Counter((r["Progress"]=="100", r["Finished"]) for r in first)
        cls.first = [r for r in first if r["attn_check"]=="5"]
        cls.second = [D(r["likelihood"]) for r in second if r["progress"]=="100"]
        cls.first_script = raw[p.FILES["1.R"][0]].decode("utf-8")

    def test_quantiles_and_moments(self):
        self.assertEqual(self.output, EXPECTED)
        samples = [[D(r["likely_2100"]) for r in self.first], self.second]
        for vals,row,avg,sd in zip(samples,EXPECTED,["20.1","15.4"],["26.7","20.6"]):
            self.assertEqual(len(vals),int(row[6]))
            self.assertEqual(moments(vals,1,1), (D(avg),D(sd)))
            self.assertEqual(quantiles(vals,n=4,method="inclusive"), list(map(D,row[7:])))
            self.assertEqual(median(vals), D(row[8]))
        self.assertEqual(sum(v>=1 for v in samples[1]),193)

    def test_1a_eligibility_and_other_published_controls(self):
        self.assertEqual(self.flow, Counter({(False,""):17, (True,"5"):185,
                                             (True,"3"):10, (True,"2"):1}))
        self.assertEqual(self.finished, Counter({(True,"1"):196, (False,"0"):17}))
        rows = self.first
        self.assertTrue(all(int(r["Progress"])==100 and int(r["age"])>=18
                            and int(r["Duration (in seconds)"])>40 for r in rows))
        self.assertEqual(sum(r["gender"]=="2" for r in rows),87)
        self.assertEqual(moments([D(r["age"]) for r in rows],2,2),(D("39.26"),D("15.65")))
        self.assertEqual(Counter(r["ext_badness"] for r in rows),Counter({"0":12,"1":46,"2":127}))
        self.assertEqual(sum(r["agree_xrisk"]=="1" for r in rows),116)
        for group,avg,sd in (("0","4.50","2.32"), ("2","2.36","1.43")):
            scores = [D(r["nihilism"]) for r in rows if r["ext_badness"]==group]
            self.assertEqual(moments(scores,2,2), (D(avg),D(sd)))
        self.assertEqual(sum(D(r["how_large"])>D(r["likely_2100"]) for r in rows),132)
        for key,avg,sd,mid,digits in (("gdp_now","7.28","12.4",2,2),
                                      ("gdp_should","23.1","24.7",11,1),
                                      ("how_large","39.7","32.8",30,1)):
            values = [D(r[key]) for r in rows]
            self.assertEqual(moments(values,digits,1), (D(avg),D(sd)))
            self.assertEqual(median(values),mid)

    def test_1a_supplement_and_threshold_discrepancy(self):
        self.assertIn("us$actions_reduce == 1 & us$estimate >= 1", self.first_script)
        flags = [(r["ext_badness"]=="2", r["actions_reduce"]=="1", D(r["likely_2100"]))
                 for r in self.first]
        for criterion,n in ((lambda b,t,x:b,127), (lambda b,t,x:t,171),
                            (lambda b,t,x:x>=1,136), (lambda b,t,x:b and t,117),
                            (lambda b,t,x:b and x>=1,88), (lambda b,t,x:t and x>=1,128),
                            (lambda b,t,x:t and x>1,111), (lambda b,t,x:b and t and x>=1,84)):
            self.assertEqual(sum(criterion(*f) for f in flags),n)
        self.assertEqual(round(D(12700)/len(flags),1), D("68.6"))


if __name__ == "__main__":
    unittest.main()
