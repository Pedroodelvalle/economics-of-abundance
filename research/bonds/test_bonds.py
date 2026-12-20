import unittest

from check import check_report, series, values


class Brazil(unittest.TestCase):
    def test_rounding_order_and_scale(self):
        result = series(values())
        self.assertEqual([r["family"] for r in result], [90.4, 92.6, 86.4, 87.4, 85.3])
        self.assertEqual([r["friends"] for r in result], [57.2, 57.7, 37.1, 33.0, 38.7])
        self.assertEqual(result[-1]["field"], "2018")
        self.assertEqual(result[0]["field"], "1991–92")

    def test_rejects_changed_population_or_item(self):
        for change in [{"label": "1993"}, {"n": "89565"}, {"wave": "1"}, {"friends_item": "Amigos"},
                       {"friends_rather_pct": "-1"}, {"family_very_pct": "98.1"}]:
            rows = values()
            rows[0].update(change)
            with self.assertRaises(ValueError):
                series(rows)

    def test_rejects_omissions(self):
        rows = values()
        for altered in [rows[::-1], rows[1:], rows + rows]:
            with self.assertRaises(ValueError):
                series(altered)

    def test_report_uses_total_and_matching_item(self):
        text = ("V4.- Family\nVery important   92.6   91.9\nRather important   6.6   6.9\n(N) (1,143)\n"
                "V5.- Friends\nVery important   57.7   55.9\nRather important   30.4   30.3\n(N) (1,143)\n")
        check_report(values()[1], text)
        for a, b in [("92.6", "91.9"), ("Friends", "Family"), ("1,143", "1,142"), ("30.4", "30.3")]:
            with self.assertRaises(ValueError):
                check_report(values()[1], text.replace(a, b))


if __name__ == "__main__":
    unittest.main()
