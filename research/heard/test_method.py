"""Offline checks of the released cells, scale, paper and selected contrasts."""
import math
import unittest
from unittest.mock import patch

from reproduce import HERE, ITEMS, T95, contrasts, p_value, read, score, serialize, source


class HeardTests(unittest.TestCase):
    def test_cells_from_integer_moments(self):
        rows = read("cells.csv")
        self.assertEqual([int(r["n"]) for r in rows], [111, 110, 110, 124])
        for r in rows:
            n, s, q = (int(r[k]) for k in ("n", "sum_item_totals", "sum_squared_item_totals"))
            self.assertEqual(f"{s / n / 6:.6f}", r["mean"])
            sd = math.sqrt((q - s*s/n) / (n-1)) / 6
            self.assertEqual(f"{sd:.6f}", r["sd"])

    def test_table_one_and_supplement(self):
        rows = read("cells.csv")
        n = [int(r["n"]) for r in rows]
        y = [int(r["sum_item_totals"]) / (6*k) for r, k in zip(rows, n)]
        mse = sum((k-1)*float(r["sd"])**2 for r, k in zip(rows, n)) / 451
        for pairs, expected, f_stat in [
            ([(2, 0), (3, 1)], (5.74, 5.17), 22.00),
            ([(1, 0), (3, 2)], (5.13, 5.81), 30.31),
        ]:
            # The two marginal means are unadjusted. Type-II F tests adjust
            # for the other randomized factor using within-stratum weights.
            for side in (0, 1):
                g = [pair[side] for pair in pairs]
                self.assertEqual(round(sum(n[i]*y[i] for i in g)/sum(n[i] for i in g), 2),
                                 expected[side])
            w = [1 / (1/n[a] + 1/n[b]) for a, b in pairs]
            ss = sum(v*(y[a]-y[b]) for v, (a, b) in zip(w, pairs))**2 / sum(w)
            self.assertEqual(round(ss/mse, 2), f_stat)

    def test_selected_group_contrasts(self):
        data = contrasts(read("cells.csv"))
        self.assertEqual(serialize(data), (HERE / "contrasts.csv").read_text(encoding="utf-8"))
        # The supplement subtracts the AI label from the human label for the
        # first two contrasts. Reverse the signs for our direction.
        self.assertEqual([round(float(r["t"]), 2) for r in data], [-3.78, -4.00, -0.58])
        self.assertEqual([r["p_two_sided"] for r in data], ["<0.001", "<0.001", "0.561"])
        self.assertAlmostEqual(p_value(T95), 0.05, places=10)
        self.assertLess(float(data[2]["lower_95"]), 0)
        self.assertGreater(float(data[2]["upper_95"]), 0)

    def test_item_coding(self):
        valid = dict.fromkeys(ITEMS, "4")
        valid["feelheard"] = "4"
        self.assertEqual(score(valid), 24)
        for bad in ("", "NA", "0", "8", "2.5"):
            with self.assertRaises(ValueError):
                score({**valid, "seen": bad})
        with self.assertRaises(ValueError):
            score({**valid, "feelheard": "4.1"})

    def test_missing_rows_and_source_drift(self):
        with self.assertRaises(ValueError):
            contrasts(read("cells.csv")[:-1])
        with patch("pathlib.Path.read_bytes", return_value=b"changed bytes"):
            with self.assertRaisesRegex(ValueError, "SHA-256 mismatch"):
                source(read("sources.csv")[0], HERE)


if __name__ == "__main__":
    unittest.main()
