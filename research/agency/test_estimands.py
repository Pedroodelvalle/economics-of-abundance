"""Synthetic fixtures only. Test signs, denominators and worst-case limits."""
from fractions import Fraction as F
from itertools import product
import unittest

from agency.estimands import difference, interaction, rate


class Design(unittest.TestCase):
    def setUp(self):
        self.toy = {(0, 0): (2, 0, 10), (0, 1): (8, 0, 10),
                    (1, 0): (2, 0, 10), (1, 1): (4, 0, 10)}

    def test_directions_and_unequal_denominators(self):
        self.assertEqual(interaction(self.toy), (-F(2, 5), -F(2, 5)))
        different_sizes = {**self.toy, (0, 0): (1, 0, 5), (1, 1): (8, 0, 20)}
        self.assertEqual(interaction(different_sizes), interaction(self.toy))
        swapped = {(1-a, r): c for (a, r), c in self.toy.items()}
        self.assertEqual(interaction(swapped), (F(2, 5), F(2, 5)))

    def test_all_binary_completions(self):
        incomplete = {k: (s, 1, n) for k, (s, _, n) in self.toy.items()}
        observed = []
        for fill in product([0, 1], repeat=4):
            observed.append(sum((1 if a == r else -1) * F(s + x, n)
                                for ((a, r), (s, _, n)), x in zip(self.toy.items(), fill, strict=True)))
        self.assertEqual(interaction(incomplete), (min(observed), max(observed)))

    def test_permission_gaps(self):
        self.assertEqual(difference((4, 0, 5), (7, 0, 10)), (F(1, 10), F(1, 10)))
        for missing_a, missing_b in product(range(4), repeat=2):
            values = [F(2+x, 5) - F(4+y, 7)
                      for x in range(missing_a+1) for y in range(missing_b+1)]
            a, b = (2, missing_a, 5), (4, missing_b, 7)
            self.assertEqual(difference(a, b), (min(values), max(values)))
            self.assertEqual(difference(b, a), (-max(values), -min(values)))
        self.assertEqual(difference((0, 1, 1), (0, 2, 2)), (-1, 1))
        for invalid in [(0, 0, 0), (1, 2, 2), (-1, 0, 1), (True, 0, 1)]:
            with self.assertRaises(ValueError):
                difference(invalid, (0, 0, 3))

    def test_unknown_is_not_zero(self):
        self.assertIsNone(rate(0, 0))
        self.assertEqual(rate(0, 5), 0)
        for wrong in [(3, 1, 3), (-1, 0, 5), (0, 0, 0), (1, -1, 3), (True, 1, 3)]:
            with self.assertRaises(ValueError):
                interaction({**self.toy, (1, 1): wrong})
        with self.assertRaises(ValueError):
            interaction({})
