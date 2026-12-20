"""Offline checks using released aggregates and synthetic data only."""
import math
import unittest
from unittest.mock import patch

from reproduce import ARMS, COMPARISONS, HERE, fit, load, observations, read_stata, table


class TestStatus(unittest.TestCase):
    def test_arms_and_exclusions(self):
        rows = {r["arm"]: r for r in table("arms.csv")}
        self.assertEqual(set(rows), set(ARMS) | {"platinum_pooled"})
        for r in rows.values():
            yes, n, assigned = [int(r[k]) for k in ("yes", "reached", "assigned")]
            self.assertTrue(0 <= yes <= n <= assigned)
            self.assertEqual(f"{100 * yes / n:.3f}", r["yes_pct"])
        for col in ("yes", "reached", "assigned"):
            self.assertEqual(int(rows["platinum_pooled"][col]),
                             sum(int(rows[i][col]) for i in ("standard", "merit")))
        self.assertEqual([int(rows[i]["reached"]) for i in ARMS], [271, 281, 283, 51, 42])
        self.assertEqual([int(rows[i]["yes"]) for i in ARMS], [37, 59, 65, 11, 17])
        self.assertEqual([int(rows[i]["assigned"]) for i in ARMS], [420, 420, 420, 90, 90])

    def test_raw_results_from_counts(self):
        arm = {r["arm"]: r for r in table("arms.csv")}
        effects = table("effects.csv")
        self.assertEqual(len(effects), 6)
        for r in effects:
            if r["model"] != "raw":
                continue
            treatment, control = COMPARISONS[r["comparison"]]
            n1 = sum(int(arm[i]["reached"]) for i in treatment)
            n0 = int(arm[control]["reached"])
            p1 = sum(int(arm[i]["yes"]) for i in treatment) / n1
            p0 = int(arm[control]["yes"]) / n0
            v = (p1 * (1 - p1) / n1 + p0 * (1 - p0) / n0) * (n1 + n0) / (n1 + n0 - 2)
            self.assertEqual(int(r["n"]), n1 + n0)
            self.assertEqual(r["effect_pp"], f"{100 * (p1 - p0):.3f}")
            self.assertEqual(r["hc1_se_pp"], f"{100 * math.sqrt(v):.3f}")

    def test_published_precision(self):
        for ref, estimate in zip(table("reported.csv"), table("effects.csv")):
            for field in ("comparison", "model", "n"):
                self.assertEqual(ref[field], estimate[field])
            for field in ("effect_pp", "hc1_se_pp"):
                if ref[field]:
                    self.assertLessEqual(abs(float(ref[field]) - float(estimate[field])), 0.0501)

    def test_partial_regression(self):
        # y = 1 + 2*T + 3*X, with imbalanced X and no residual noise.
        y = [1, 4, 7, 6, 9, 12]
        t = [0, 0, 0, 1, 1, 1]
        x = [[v] for v in (0, 1, 2, 1, 2, 3)]
        self.assertAlmostEqual(fit(y, t, [[]] * 6)[0], 500)
        beta, se = fit(y, t, x)
        self.assertAlmostEqual(beta, 200)
        self.assertAlmostEqual(se, 0)

    def test_bad_design_and_missing_values(self):
        with self.assertRaises(ValueError):
            fit([0, 1, 0, 1], [0, 1, 0, 1], [[0], [1], [0], [1]])
        bad = dict(T=1, income=10, credit_limit=2, age=40, female=0, muslim=0,
                   jakarta=1, exclude=0, Y=None)
        with self.assertRaisesRegex(ValueError, "missing outcome"):
            observations(2, [bad] * 180)
        with self.assertRaises(ValueError):
            read_stata(b"not a Stata file")

    def test_changed_source(self):
        with patch("pathlib.Path.read_bytes", return_value=b"changed"):
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                load(table("sources.csv")[0], HERE)


if __name__ == "__main__":
    unittest.main()
