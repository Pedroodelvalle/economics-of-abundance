"""Freeze this vintage and independently audit the historical comparisons."""
import copy
import csv
from decimal import Decimal as D
from fractions import Fraction as F
import json
import unittest

from derive import make
from forecasts.forecast import build, HERE, score, SPECS, rounded, inputs


def rational_round(x, decimals):
    scaled = F(str(x)) * 10**decimals
    return F((2 * scaled.numerator + scaled.denominator) // (2 * scaled.denominator), 10**decimals)


class ForecastTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = make()

    def test_vintage(self):
        ledger, history = build(self.data)
        self.assertEqual(ledger, (HERE/"ledger.json").read_text())
        self.assertEqual(history, (HERE/"history.csv").read_text())
        checks = [(r["id"],r["estimate"],r["baseline"],r["comparisons"],r["mae"],r["baselineMae"])
                  for r in json.loads(ledger)]
        self.assertEqual(checks, [
            ("services","51.0","50.6",28,"0.50","0.89"), ("viewing","19.04","19.07",2,"1.04","0.88"),
            ("listening","24.7","24.8",3,"0.30","0.30"), ("revenue","13.84","13.94",0,None,None),
            ("income","2.87","2.86",0,None,None)])
        self.assertEqual(rounded("18.595", 2), D("18.60"))

    def test_independent_arithmetic(self):
        past = list(csv.DictReader((HERE/"history.csv").read_text().splitlines()))
        self.assertEqual(len(past), 33)
        for r in past + json.loads((HERE/"ledger.json").read_text()):
            key = r["id"]
            s = SPECS[key]
            d = self.data[s.series]
            i, = [j for j, x in enumerate(d) if x[s.key] == r["origin"]]
            x = [F(str(p[s.value])) for p in d]
            if key == "services":
                result = (7*x[i] - 2*x[i-5])/5
            elif key == "viewing":
                self.assertEqual(r["origin"][-2:], r["target"][-2:])
                result = (x[i] + x[i-2])/2
            else:
                result = (x[i]+x[i-1]+x[i-2])/3
            self.assertEqual(F(r["estimate"]), rational_round(result, s.places))
            if "actual" in r:
                self.assertEqual(d[i+2][s.key], r["target"])
                self.assertEqual(F(r["actual"]), rational_round(x[i+2], s.places))
                for method, col in (("estimate","absolute_error"), ("last_value","last_value_error")):
                    self.assertEqual(abs(F(r[method])-F(r["actual"])), F(r[col]))

    def test_no_lookahead_or_missing_periods(self):
        modified = copy.deepcopy(self.data)
        for s in SPECS.values():
            modified[s.series].append({s.key:"2099", s.value:99})
        self.assertEqual(build(modified), build(self.data))
        modified = copy.deepcopy(self.data)
        modified["world"][-1]["services"] = 99
        self.assertEqual(build(modified)[1].splitlines()[1].split(",")[3:],
                         build(self.data)[1].splitlines()[1].split(",")[3:])
        for name, s in SPECS.items():
            with self.subTest(name=name), self.assertRaises(ValueError):
                inputs({s.series:self.data[s.series][1:]}, s)

    def test_resolution(self):
        self.assertEqual(score("viewing", "2027H1", "2027-07-15", True, actual="19.4"),
                         dict(status="scored", actual="19.40", error="0.36", baselineError="0.33", directional="met"))
        for key, target, obs, status in [("viewing","2027H1","19.999","met"),
                                         ("viewing","2027H1","20","missed"),
                                         ("services","2027","50.001","met"),
                                         ("services","2027","50","missed")]:
            self.assertEqual(score(key,target,"2028-01-01",True,actual=obs)["directional"],status)
        for key, period, received, val in [
            ("viewing","2027H2","2028-01-01",19), ("services","2027","2027-01-01",50),
            ("services","2027","2028-01-01",101), ("income","2027","2028-01-01","NaN"),
            ("family","2018-06-01","2027-03-01",88)]:
            with self.assertRaises(ValueError):
                score(key,period,received,True,actual=val)

    def test_non_resolution(self):
        for comp, received, obs in [(False,"2028-01-01",{"actual":1}), (True,"2030-01-01",{"actual":2}),
                                    (True,"2028-01-01",{})]:
            self.assertEqual(score("income","2027",received,comp,**obs),{"status":"unresolved"})

    def test_survey_boundaries(self):
        for x, y, hit in [(39,56,False),(40,60,True),(48,48,False),(50,60,False),(49,60,True)]:
            self.assertEqual(score("permission","2027-02-01","2027-04-01",True,
                                   orders=x,advice=y)["status"], "met" if hit else "missed")
        self.assertEqual(score("family","2029-01-01","2032-12-31",True,family=80)["status"], "met")
        self.assertEqual(score("family","2029-01-01","2033-01-01",True,family=90)["status"], "unresolved")
        with self.assertRaises(ValueError):
            score("permission","2028-05-01","2028-05-10",True, orders=45)
