import csv
from decimal import Decimal as D
from hashlib import sha256
from io import StringIO
import os
import unittest

import extinction as e


class Extinction(unittest.TestCase):
    def setUp(self):
        self.text = (e.HERE / "extinction.csv").read_text(encoding="utf-8")

    def test_rank_from_aggregate(self):
        self.assertEqual(sha256(self.text.encode()).hexdigest(),
                         "5b0934b6784fdbf6da90371d28b004845a062838c032142caf6670daae54bd65")
        row = e.verify()
        self.assertEqual((int(row["n"]),D(row["median_pct"])), (251,5))
        a,b,c = [int(row[k]) for k in ("below_5","equal_5","above_5")]
        self.assertEqual((a,b,c),(97,36,118))
        self.assertLess(a,126)
        self.assertGreaterEqual(a+b,126)

    def test_no_horizon_or_cause_substitution(self):
        for old,new in [("US","CN"),("2024-03","2026-02"),("all_causes","AI"),
                        ("permanent_human_extinction","population_below_5000"),("100,","2100,"),
                        ("251,","258,"),("97,36,118","126,7,118"),(",5,https",",0.05,https")]:
            with self.subTest(field=old), self.assertRaises(ValueError):
                e.validate(self.text.replace(old,new))
        with self.assertRaises(ValueError):
            e.validate(self.text + self.text.splitlines()[1] + "\n")

    def test_subject_filter_zeroes_and_decimals(self):
        fake = (b"id,progress,attn,likelihood\n1,100,1,0\n2,100,0,75\n"
                b"3,70,1,NA\n4,100,1,0.005\n5,100,1,100\n")
        self.assertEqual(e.observations(fake), (5,[D(0),D("0.005"),D(100)]))

    def test_refuse_missing_or_invalid_answers(self):
        base=b"id,progress,attn,likelihood\n1,100,1,"
        for value in (b"NA",b"",b"NaN",b"-0.01",b"100.01",b"CONSENT_REVOKED",b"0\n1,100,1,1"):
            with self.assertRaises(ValueError):
                e.observations(base+value+b"\n")

    def test_changed_source(self):
        for key in e.FILES:
            with self.assertRaisesRegex(ValueError,"Unreviewed"):
                e.pinned(key, lambda url:b"changed")

    @unittest.skipUnless(os.getenv("CHECK_EXTINCTION_SOURCE")=="1", "optional live OSF and journal files")
    def test_online_and_independent_order_and_moments(self):
        files={url:e.fetch(url) for url,pin in e.FILES.values()}
        e.verify(True, files.__getitem__)
        rows=csv.reader(StringIO(files[e.FILES["data"][0]].decode("utf-8-sig"),newline=""))
        fields=next(rows)
        progress,attn,outcome = [fields.index(f) for f in ("progress","attn","likelihood")]
        rows=list(rows)
        self.assertEqual(sum(r[progress]!="100" for r in rows),7)
        self.assertTrue(all(r[attn]=="1" for r in rows if r[progress]=="100"))
        values=sorted(D(r[outcome]) for r in rows if r[progress]=="100")
        self.assertEqual((len(rows),len(values),values[125]), (258,251,D(5)))
        n=len(values)
        variance=(sum(v*v for v in values) - sum(values)**2 / n) / (n-1)
        self.assertEqual((round(sum(values)/n,1),round(variance.sqrt(),1)),(D("15.4"),D("20.6")))
        # Publication discrepancy. Never treat this secondary statistic as verified.
        count=sum(v>=1 for v in values)
        self.assertEqual(count,193)
        self.assertNotEqual(round(D(100)*count/n,1),D("76.7"))
