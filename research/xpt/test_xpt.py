from decimal import Decimal as D
from hashlib import sha256
import os
import unittest

import xpt


def example(**updates):
    return dict({"userId":"test", "setName":xpt.SET, "questionName":xpt.OWN,
                 "questionId":"1510", "setId":"338", "answerId":"3441", "answerText":"Probability",
                 "stage":"2", "timestamp":"08/17/2022", "isCurrent":"TRUE", "forecast":"3"}, **updates)


class Tournament(unittest.TestCase):
    def setUp(self):
        self.data = (xpt.HERE / "xpt.csv").read_text(encoding="utf-8")

    def test_aggregate_and_middle_ranks(self):
        self.assertEqual(sha256(self.data.encode()).hexdigest(),
                         "f464e8813a57089de634b4d064e4f49f30baa1a5dff35eec0e552ef48b02ca01")
        a, b = xpt.verify()
        self.assertEqual((a["n"], a["median_pct"]), ("88","0.375"))
        self.assertEqual((b["n"], b["median_pct"]), ("29","3"))
        self.assertEqual((D("0.25") + D("0.5")) / 2, D(a["median_pct"]))
        self.assertEqual([int(b[f"stage_{k}"]) for k in (1,2,3,4)], [15,3,0,11])

    def test_own_current_forecast_only(self):
        rows = [example(isCurrent="FALSE"), example(questionName="2050 (Your Beliefs)"),
                example(questionName="2100 (Other Experts' Beliefs)"),
                example(setName="3. AI Catastrophic Risk"), example(forecast="0", stage="1")]
        self.assertEqual(list(xpt.keep(rows)), [("test", D("0"), 1)])

    def test_duplicate_or_bad_units(self):
        for rows in ([example(),example()], [example(forecast="101")], [example(forecast="NaN")],
                     [example(forecast="-1")], [example(answerId="3442")], [example(stage="5")]):
            with self.assertRaises(ValueError):
                list(xpt.keep(rows))

    def test_membership_in_second_or_third_field(self):
        self.assertEqual(xpt.classify("a",set(),{"a":["","AI",""]}), "ai_domain_experts")
        self.assertEqual(xpt.classify("a",set(),{"a":["","","AI"]}), "ai_domain_experts")
        self.assertIsNone(xpt.classify("a",set(),{"a":["General","",""]}))
        with self.assertRaises(ValueError):
            xpt.classify("a",{"a"},{"a":["AI"]})

    def test_wrong_horizon_or_tampered_counts(self):
        for text in [self.data.replace("2100","2050"), self.data.replace("0.375", "0.38"),
                     self.data.replace(",88,43,1,", ",88,44,0,"),
                     self.data.replace(",29,8,", ",29,9,"),
                     self.data.replace("2022", "2025")]:
            with self.assertRaises(ValueError):
                xpt.validate(text)

    def test_unreviewed_revision(self):
        with self.assertRaisesRegex(ValueError,"Unreviewed"):
            xpt.read("forecasts", lambda url:b"changed")

    @unittest.skipUnless(os.getenv("CHECK_XPT_SOURCE") == "1", "optional live sources")
    def test_replication_and_independent_middle_ranks(self):
        data = {url:xpt.fetch(url) for url, pin in xpt.FILES.values()}
        xpt.verify(online=True, download=data.__getitem__)
        # Alternative selection by numeric IDs, with no fallback to the question name.
        rosters = [{r["x"] for r in xpt.read("supers", data.__getitem__)},
                   {r["userId"] for r in xpt.read("experts", data.__getitem__)
                    if "AI" in (r["specialty1"],r["specialty2"],r["specialty3"])}]
        active = [r for r in xpt.read("forecasts",data.__getitem__)
                  if r["answerId"]=="3441" and r["questionId"]=="1510" and r["isCurrent"]=="TRUE"]
        self.assertEqual(len(active),163)
        for roster,n,expected in zip(rosters,(88,29),([D("0.25"),D("0.5")],[D("3")])):
            values = sorted(D(r["forecast"]) for r in active if r["userId"] in roster)
            self.assertNotIn(D(50), values)
            self.assertEqual(len(values),n)
            self.assertEqual(values[(n-1)//2 : n//2+1], expected)
