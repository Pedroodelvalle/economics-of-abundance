"""Offline mathematical controls, plus optional live METR verification."""
import math
import os
import unittest
from statistics import NormalDist, mean

import metr


def group_slope_coefficient(sample):
    """Fit a common slope within the two arms, then contrast the intercepts."""
    means = {}
    for arm in (0, 1):
        arm_data = [(x, y) for a, x, y, _ in sample if a == arm]
        means[arm] = tuple(map(mean, zip(*arm_data)))
    numerator = math.fsum((x - means[a][0]) * (y - means[a][1]) for a, x, y, _ in sample)
    denominator = math.fsum((x - means[a][0])**2 for a, x, _, _ in sample)
    slope = numerator / denominator
    return (means[1][1] - means[0][1]) - slope * (means[1][0] - means[0][0])


class Controls(unittest.TestCase):
    def test_reject_corrupt_input(self):
        with self.assertRaisesRegex(ValueError, "hash"):
            metr.verify(b"unversioned data")

    def test_known_effect(self):
        # Logs are the input to the OLS routine. +25% on every treated task.
        data = [(a, x, 1.1 + a * math.log(1.25) + x * 0.7, i)
                for a in (0, 1) for i, x in enumerate([1, 2, 3, 5])]
        result = metr.estimate(data)
        self.assertAlmostEqual(result["change"], 0.25)
        self.assertAlmostEqual(result["coefficient"], group_slope_coefficient(data))
        for low, high in result["ci95"].values():
            self.assertAlmostEqual(low, 0.25)
            self.assertAlmostEqual(high, 0.25)

    def test_imputation_does_not_replace_observed_zeros(self):
        data = [{"ai_treatment": arm, "dev_id": "example", "initial_implementation_time": "5",
                 "predicted_time_no_ai": "30", "post_review_implementation_time": review}
                for arm, review in [("0", "0"), ("0", "2"), ("0", ""), ("1", "10"), ("1", "")]]
        for (_, _, log_time, _), expected in zip(metr.inputs(data), [5, 7, 6, 15, 15]):
            self.assertAlmostEqual(math.exp(log_time), expected)
        self.assertEqual(len(list(metr.inputs(data, "drop"))), 3)
        for bad in ("-3", "nan", "inf"):
            with self.assertRaises(ValueError):
                list(metr.inputs([dict(data[0], post_review_implementation_time=bad)]))


@unittest.skipUnless(os.environ.get("CHECK_METR_SOURCE") == "1", "Set CHECK_METR_SOURCE=1 to check pinned source")
class LiveReplication(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw = metr.verify(metr.download())
        cls.data = list(metr.inputs(cls.raw))
        cls.result = metr.estimate(cls.data)

    def test_matches_upstream_readme(self):
        self.assertEqual((self.result["developers"], self.result["n"]), (16, 246))
        self.assertEqual(round(self.result["change"], 3), 0.188)
        for method, expected in {"homoskedastic": [0.013, 0.395], "HC3": [0.013, 0.394],
                                 "clustered": [0.016, 0.390]}.items():
            self.assertEqual([round(v, 3) for v in self.result["ci95"][method]], expected)

    def test_independent_coefficient_and_hc3_interval(self):
        data = self.data
        beta = group_slope_coefficient(data)
        self.assertAlmostEqual(self.result["coefficient"], beta, places=12)
        # HC3 via exact omitted-row coefficient changes, without leverage formulas.
        variance = math.fsum((group_slope_coefficient(data[:i] + data[i+1:]) - beta)**2
                             for i in range(len(data)))
        halfwidth = NormalDist().inv_cdf(0.975) * math.sqrt(variance)
        for sign, value in zip((-1, 1), self.result["ci95"]["HC3"]):
            self.assertAlmostEqual(value, math.expm1(beta + sign * halfwidth), places=12)

    def test_sensitivity(self):
        for policy, n, pct in [("arm-mean", 246, 18.84), ("drop", 230, 20.12), ("zero", 246, 18.22)]:
            result = metr.estimate(metr.inputs(self.raw, policy))
            self.assertEqual(result["n"], n)
            self.assertEqual(round(100 * result["change"], 2), pct)


if __name__ == "__main__":
    unittest.main()
