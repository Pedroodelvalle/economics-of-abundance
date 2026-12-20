"""Offline replication from aggregate sufficient statistics plus checks against published results."""
import math
from decimal import Decimal
from io import BytesIO
from unittest.mock import patch
from urllib.error import HTTPError
import unittest

from inference import critical, estimate, p_two_sided, stats
from reproduce import (HERE, SAMPLES, calculate, cap, load_sources, published_link, read_csv,
                       serialize, unique, fetch_source)


class TestPeerAI(unittest.TestCase):
    @patch("reproduce.time.sleep")
    def test_temporary_and_persistent_failures(self, delay):
        with patch("reproduce.urlopen", side_effect=[TimeoutError(), BytesIO(b"ok")]):
            self.assertEqual(fetch_source(None, "test"), b"ok")
        delay.assert_called_once_with(1)
        with patch("reproduce.urlopen", side_effect=TimeoutError()) as call:
            with self.assertRaises(RuntimeError):
                fetch_source(None, "test")
            self.assertEqual(call.call_count, 3)
        with patch("reproduce.urlopen", side_effect=HTTPError("example", 404, "", {}, None)) as call:
            with self.assertRaises(HTTPError):
                fetch_source(None, "test")
            self.assertEqual(call.call_count, 1)

    def test_aggregate_replication_and_published_results(self):
        computed = calculate(read_csv("moments.csv"))
        published = read_csv("reported.csv")
        self.assertEqual(len(computed), len(published))
        self.assertEqual(serialize(computed), (HERE / "effects.csv").read_text(encoding="utf-8"))
        for result, reference in zip(computed, published):
            for key in ("experiment", "measure", "n_parents"):
                self.assertEqual(str(result[key]), reference[key])
            for key in ("estimate", "se", "lower_95", "upper_95"):
                if reference[key]:
                    # Allow the three-decimal source and four-decimal release to round differently.
                    self.assertLessEqual(abs(float(result[key]) - float(reference[key])), 0.000551)
            if reference["p_two_sided"]:
                self.assertEqual(result["p_two_sided"], reference["p_two_sided"])

    def test_means_and_sample_counts(self):
        samples = read_csv("samples.csv")
        self.assertEqual({int(r["experiment"]): int(r["analyzed"]) for r in samples}, SAMPLES)
        means = read_csv("means.csv")
        self.assertEqual(len(means), 44)
        for cell in means:
            n = int(cell["n"])
            self.assertTrue(0 <= int(cell["above_cap"]) <= n)
            self.assertEqual(f"{Decimal(cell['sum_usd']) / n:.4f}", cell["mean_usd"])
            self.assertTrue(0 <= float(cell["mean_usd"]) <= 60)
        for exp, size in SAMPLES.items():
            cells = [r for r in means if int(r["experiment"]) == exp]
            pooled = [r for r in cells if r["message"] == "all"]
            if exp in (1, 2, 5):
                self.assertEqual([int(r["n"]) for r in pooled], [size] * 4)
            else:
                self.assertEqual(sum(int(r["n"]) for r in pooled), size)
            if exp != 7:
                for r in pooled:
                    split = [x for x in cells if x["peer_use_pct"] == r["peer_use_pct"]
                             and x["message"] != "all"]
                    for key in ("n", "sum_usd", "above_cap"):
                        self.assertEqual(Decimal(r[key]), sum(Decimal(s[key]) for s in split))
        seven = [r for r in means if r["experiment"] == "7"]
        self.assertEqual([r["n"] for r in seven], ["93", "93"])
        self.assertEqual([round(float(r["mean_usd"]), 2) for r in seven], [17.98, 26.02])

    def test_contrasts_independently_from_cell_totals(self):
        for r in read_csv("effects.csv"):
            cells = [v for v in read_csv("means.csv") if v["experiment"] == r["experiment"]]
            def mean(rows):
                return sum(float(v["sum_usd"]) for v in rows) / sum(int(v["n"]) for v in rows)
            if r["measure"] == "risk_message":
                effect = mean([v for v in cells if v["message"] == "risk"]) - mean(
                    [v for v in cells if v["message"] == "control"])
            else:
                m = [mean([v]) for v in cells if v["message"] == "all"]
                if len(m) == 2:
                    effect = m[1] - m[0]
                else:
                    effect = (3 * (m[3] - m[0]) + m[2] - m[1]) / 200
            self.assertAlmostEqual(effect, float(r["estimate"]), delta=0.000051)

    def test_reference_distributions(self):
        self.assertAlmostEqual(p_two_sided(1.0, 1), 0.5)
        self.assertAlmostEqual(p_two_sided(2.0, 2), 1 - 2 / math.sqrt(6))
        self.assertAlmostEqual(critical(10), 2.228138852, places=8)
        self.assertAlmostEqual(critical(100), 1.983971519, places=8)
        self.assertAlmostEqual(p_two_sided(-2, 408), p_two_sided(2, 408))

    def test_screeners_and_capping(self):
        rows = [{"prolific_pid": k} for k in ("x", "y", "x", "z")]
        self.assertEqual(unique(rows, 7), [rows[1], rows[3]])
        self.assertEqual(unique(rows, 5), rows[:2] + [rows[3]])
        self.assertEqual(cap(Decimal("60.01")), 60)
        self.assertEqual(cap(Decimal("59.99")), Decimal("59.99"))

    def test_invalid_input_fails(self):
        with self.assertRaises(ValueError):
            stats({"n": 3, "sum": 300, "sum_squares": 5})
        with self.assertRaises(ValueError):
            estimate([read_csv("moments.csv")[1]])
        with self.assertRaises(ValueError):
            published_link(b"<article />")
        with patch("pathlib.Path.read_bytes", return_value=b"changed"):
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                load_sources(HERE)


if __name__ == "__main__":
    unittest.main()
