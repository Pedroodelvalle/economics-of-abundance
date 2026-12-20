"""Checks across datasets and from source units to the chart payload."""
import json
import unittest

from derive import HERE, concentration, interval, make, number, percent, read, serialize
from erdos.check import count


class Release(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = make()

    def test_payload_is_reproducible(self):
        frozen = (HERE / "series.json").read_text(encoding="utf-8")
        self.assertEqual(json.loads(frozen), self.data)
        self.assertEqual(serialize(self.data), frozen)

    def test_invariants(self):
        sizes = dict(world=35, us=10, metr=3, spotify=7, netflix=6, aces=3,
                     presale=4, creators=3, ebay=4, yahoo=2, o3=2, nvidia=5, erdos=12,
                     consumption=55, comfort=4, influence=6, experience=6, attitudes=5, gifts=5, ties=17,
                     status=4, peers=2, xpt=2, grace=3, brazil=1, books=2, chats=3,
                     matches=3, heard=2, panels=2, bonds=5, office=6, ads=6, passthrough=3, urgency=2)
        self.assertEqual({k: len(v) for k, v in self.data.items()}, sizes)
        for key, group in self.data.items():
            self.assertEqual(len({next(iter(row.values())) for row in group}), len(group), key)
            for row in group:
                self.assertEqual(set(row), set(group[0]))
                self.assertNotIn(None, row.values())
        self.assertEqual([r["year"] for r in self.data["world"]], list(map(str, range(1991, 2026))))
        self.assertEqual([r["year"] for r in self.data["us"]],
                         "1820 1870 1890 1913 1929 1938 1950 1973 1990 1998".split())
        self.assertEqual([r["share"] for r in self.data["creators"]], [30, 63, 7])

    def test_store_and_product_influence(self):
        rows = self.data["influence"]
        self.assertEqual({r["n"] for r in rows}, {1323})
        self.assertEqual({r["n"] for r in self.data["comfort"]}, {2252})
        self.assertEqual([r["outcome"] for r in rows[1:4]],
                         ["switched_to_another_familiar_option",
                          "undecided_help_choosing_a_familiar_option",
                          "first_purchase_from_seller_or_brand"])
        # The ordering can reverse when we change the question.
        self.assertEqual([rows[1][k] for k in ("shop", "product")], [25, 23])
        self.assertEqual([sum(r[k] for r in rows[1:4]) for k in ("shop", "product")], [56, 59])
        self.assertEqual([sum(r[k] for r in rows) for k in ("shop", "product")], [100, 100])

    def test_new_studies(self):
        b = self.data
        self.assertEqual([(r["control"], r["scarce"]) for r in b["urgency"]],
                         [(57.1, 77.3), (6.6, 26.4)])
        self.assertEqual([r["family"] for r in b["bonds"]], [90.4, 92.6, 86.4, 87.4, 85.3])
        self.assertEqual([r["estimate"] for r in b["office"]], [-82.2, 88.8, -19.8, 6, 8.4, -15])
        self.assertEqual([r["estimate"] for r in b["ads"]], [10.3, 10.5, 8.0, 8.9, 5.2, 10.3])
        self.assertEqual([r["estimate"] for r in b["passthrough"]], [22.4, 21.9, 22.8])
        self.assertEqual({r["n"] for r in b["passthrough"]}, {1860})
        for key in ["office", "ads", "passthrough"]:
            for row in b[key]:
                self.assertLess(row["low"], row["estimate"])
                self.assertLess(row["estimate"], row["high"])

    def test_authority_and_social_context(self):
        d = self.data
        self.assertEqual([r["year"] for r in d["consumption"]], [str(i) for i in range(1970, 2025)])
        self.assertEqual([r["share"] for r in d["comfort"]], [56, 48, 46, 39])
        self.assertEqual(d["experience"][3], dict(response="automatic_purchase_under_predefined_rules", share=13))
        self.assertEqual(d["attitudes"][0]["share"], 48)
        self.assertEqual(d["brazil"], [dict(option="Never", n=2273, share=32)])
        self.assertEqual([(r["arm"], r["n"]) for r in d["chats"]],
                         [("SP", 402), ("CP", 403), ("CPer", 404)])
        self.assertEqual([r["promoted"] for r in d["chats"]], [22.4, 26.8, 61.2])
        self.assertEqual(d["books"], [dict(outcome="promoted", effect=34.4, low=25.4, high=43.3),
                                      dict(outcome="keep_pre", effect=7.4, low=-1.8, high=16.5)])
        self.assertEqual([r["n"] for r in d["gifts"]], [209, 269, 280, 256, 279])
        self.assertEqual([r["share"] for r in d["status"]], [13.653, 20.996, 22.968, 21.986])
        self.assertEqual([(r["n20"], r["n80"], r["change"]) for r in d["peers"]],
                         [(93, 93, 8.0427), (207, 203, 5.9605)])

    def test_matches_and_perceived_authorship(self):
        self.assertEqual(self.data["matches"], [
            dict(task="binary", n=501, model=57.88, popular=55.69),
            dict(task="attraction", n=501, model=58.68, popular=62.87),
            dict(task="compromise", n=501, model=54.89, popular=58.08),
        ])
        self.assertEqual(self.data["heard"], [dict(writer="human", human=5.51, ai=4.82),
                                              dict(writer="ai", human=6.12, ai=5.41)])

    def test_different_forecast_questions(self):
        self.assertEqual(self.data["panels"], [
            dict(study="1a", field="2022-07", n=185, years=100, median=5, q1=.1, q3=30),
            dict(study="2", field="2024-03", n=251, years=100, median=5, q1=1, q3=21),
        ])
        self.assertEqual([(r["group"], r["n"], r["end"], r["median"]) for r in self.data["xpt"]],
                         [("superforecasters", 88, 2100, .375), ("ai_domain_experts", 29, 2100, 3)])
        self.assertEqual([(r["item"], r["n"], r["horizon"], r["median"]) for r in self.data["grace"]],
                         [("advances", 1321, "unspecified", 5),
                          ("inability_to_control", 661, "unspecified", 10),
                          ("advances_100_years", 655, "next_100_years", 5)])

    def test_interval_conventions(self):
        self.assertEqual([(r["estimate"], r["low"], r["high"]) for r in self.data["metr"]],
                         [(18.84, 1.30, 39.41), (18.22, 0.66, 38.85), (20.12, 1.58, 42.03)])
        self.assertEqual([(r["low"], r["high"]) for r in self.data["yahoo"]],
                         [(-0.189, 0.631), (0.077, 0.877)])
        self.assertEqual([r["low"] < 0 < r["high"] for r in self.data["presale"]],
                         [False, True, False, True])
        self.assertEqual(interval("0", "0.1", 3)["low"], -0.196)
        self.assertEqual(interval("0", "0.1", 3)["high"], 0.196)
        for bad in ("0", "-3", "Infinity", "NaN"):
            with self.assertRaises(ValueError):
                interval("1", bad, 2)

    def test_counts_and_decimal_rounding(self):
        self.assertEqual(percent(1, 32, 2), 3.13)
        self.assertEqual(number("-0.055", 2), -0.06)
        for pair in [(1, 0), (-1, 10), (2, 1)]:
            with self.assertRaises(ValueError):
                percent(*pair)
        one = b'- number: "1"\n  formalized:\n    state: "yes"\n'
        self.assertEqual(count(one), (1, 1))
        for malformed in [one + one, one.replace(b"yes", b"maybe"), one.replace(b"formalized", b"solved")]:
            with self.assertRaises(ValueError):
                count(malformed)
        self.assertEqual([self.data["erdos"][i]["share"] for i in (0, -1)], [25.1, 83.9])

    def test_fixed_ranks(self):
        a, b = [r for r in self.data["netflix"] if r["period"] in ("2025H1", "2026H1")]
        self.assertEqual((a["percentileCount"], b["percentileCount"]), (162, 174))
        self.assertEqual((a["hours162"], b["hours162"]), (23325100000, 23569600000))
        self.assertEqual((a["hours174"], b["hours174"]), (24222200000, 24422200000))
        self.assertEqual((a["share162"], b["share162"]), (24.50, 24.35))
        self.assertEqual((a["share174"], b["share174"]), (25.45, 25.23))
        self.assertEqual(a["share162"], a["percentile"])
        self.assertEqual(b["share174"], b["percentile"])
        for both in self.data["netflix"]:
            for rank in ("162", "174"):
                self.assertEqual(both["share" + rank], number(
                    100 * both["hours" + rank] / both["namedHours"], 2))

    def test_concentration_rejects_wrong_denominators(self):
        netflix = read("netflix/aggregates.csv")[-1]
        for incorrect in ({"named_hours": "97664500000"}, {"top1pct_rows": "173"},
                          {"top100_hours": "0"}, {"top1pct_hours": "98000000000"},
                          {"top162_hours": "1"}, {"top174_hours": "24422300000"}):
            with self.assertRaises(ValueError):
                concentration({**netflix, **incorrect})
        self.assertEqual([r["top"] for r in self.data["netflix"]],
                         [18.84, 18.19, 18.69, 19.00, 20.38, 19.07])


if __name__ == "__main__":
    unittest.main()
