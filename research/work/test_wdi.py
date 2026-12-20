import io
import csv
import copy
import json
import unittest
from decimal import Decimal

import wdi


class EmploymentTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.raw = json.loads((wdi.ROOT / "raw/wdi.json").read_bytes())
        cls.values = wdi.verify()

    def test_every_value_matches_independent_export(self):
        self.assertEqual(len(self.values), 105)
        self.assertEqual(self.values, wdi.from_crosscheck((wdi.ROOT / "raw/wdi-bulk-world.csv").read_bytes()))

    def test_exact_sentinels_and_crossings(self):
        services = {y: self.values[y, "SL.SRV.EMPL.ZS"] for y in wdi.YEARS}
        self.assertEqual(services[1991], Decimal("35.3753070410143"))
        self.assertEqual(services[2025], Decimal("50.5753112541168"))
        self.assertEqual([y for y, p in services.items() if p > 50], [2019, 2024, 2025])
        self.assertEqual(self.values[2025, "SL.AGR.EMPL.ZS"], Decimal("25.7613333129009"))

    def test_display_never_rebalances_rounded_percentages(self):
        display = list(csv.reader(io.StringIO(wdi.as_csv(self.values, 1))))
        self.assertEqual(display[-1], ["2025", "25.8", "23.7", "50.6"])
        self.assertEqual(len(display), 36)

    def test_mutated_inputs_rejected(self):
        for mutation in (lambda x: x[0].update(lastupdated="2027-01-01"),
                         lambda x: x[0].update(pages=2),
                         lambda x: x[1].pop(),
                         lambda x: x[1][0].update(countryiso3code="USA"),
                         lambda x: x[1][1].update(date="2025"),
                         lambda x: x[1][0].update(value=None),
                         lambda x: x[1][0].update(value=102),
                         lambda x: x[1][0].update(value=25),
                         lambda x: x[1][65].update(value=0)):
            with self.subTest(mutation=mutation), self.assertRaises(ValueError):
                doc = copy.deepcopy(self.raw)
                mutation(doc)
                wdi.parse_json(json.dumps(doc))


if __name__ == "__main__":
    unittest.main()
