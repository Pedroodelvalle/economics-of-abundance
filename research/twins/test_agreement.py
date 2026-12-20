from collections import Counter
from fractions import Fraction
from hashlib import sha256
from itertools import product
from os import getenv
import unittest

from twins.agreement import HERE, MENUS, RUNS, read, score, totals
from twins.replicate import PINS, check_paper, rebuild


class Matching(unittest.TestCase):
    def test_exact_paired_counts(self):
        rows = read()
        self.assertEqual(len(rows), 132)
        self.assertEqual([tuple(t[:3]) for t in totals(rows).values()],
                         [(501, 290, 279), (501, 294, 315), (501, 275, 291)])
        self.assertEqual([round(10000 * t[3] / t[0]) for t in totals(rows).values()],
                         [5509, 5974, 5391])
        self.assertEqual([tuple(t[:3]) for t in totals(rows, "zero").values()],
                         [(501, 287, 279), (501, 296, 315), (501, 271, 291)])
        self.assertEqual([round(10000 * t[3] / t[0]) for t in totals(rows, "zero").values()],
                         [5512, 5888, 5281])

    def test_source_lock_and_unchanged_humans(self):
        self.assertEqual(sha256((HERE / "counts.csv").read_bytes()).hexdigest(), "de992755a084d9c840ea7501d24e8ac1e404f031f36eae2ab5ecf333a1fbd0be")
        self.assertEqual(len(PINS), 9)
        self.assertTrue(all(len(digest) == 64 for digest in PINS.values()))
        groups = {name: Counter() for name in RUNS}
        for r in read():
            groups[r["run"]][r["menu"], r["human"]] += int(r["count"])
        self.assertEqual(groups["default"], groups["zero"])
        for kind, menus in MENUS.items():
            expected = [167, 167, 167] if kind == "attraction" else [166, 167, 168]
            self.assertEqual(sorted(sum(v for (q, _), v in groups["default"].items() if q == k)
                                    for k in menus), expected)

    def test_other_person_excludes_self(self):
        # Explicitly enumerate pairs where i != j under every binary prediction vector.
        truth = [1, 1, 1, 1, 2, 2]
        for pred in product((1, 2), repeat=len(truth)):
            n, hits, mode, others = score(Counter(zip(truth, pred)))
            self.assertEqual(mode, 4)
            self.assertEqual(hits, sum(a == b for a, b in zip(truth, pred)))
            self.assertEqual(others, Fraction(sum(v == w for i, v in enumerate(truth)
                                                 for j, w in enumerate(pred) if i != j), n - 1))

    def test_tie_after_leaving_one_out(self):
        # The full sample has a unique mode here. Removing a 1 produces a tie.
        with self.assertRaisesRegex(ValueError, "tie"):
            score(Counter({(1, 1): 2, (2, 1): 1}))
        with self.assertRaisesRegex(ValueError, "no other"):
            score(Counter({(1, 1): 1}))

    def test_reject_invalid_tables(self):
        rows = read()
        for change in ({"menu": "Attr"}, {"human": "3"}, {"count": "1.2"},
                       {"count": "-1"}, {"count": "550"}, {"run": "other"}):
            with self.assertRaises(ValueError):
                totals([dict(rows[0], **change)] + rows[1:])
        for bad in (rows[:-1], rows + [rows[0]]):
            with self.assertRaises(ValueError):
                totals(bad)

    @unittest.skipUnless(getenv("CHECK_TWINS") == "1", "network source audit")
    def test_archived_choices(self):
        reconstructed = rebuild()
        self.assertEqual(reconstructed, read())
        check_paper(reconstructed)


if __name__ == "__main__":
    unittest.main()
