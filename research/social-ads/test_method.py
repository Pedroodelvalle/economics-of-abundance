"""Offline checks on the published transcription and failure paths."""
from copy import deepcopy
from hashlib import sha256
from pathlib import Path
import unittest
from unittest.mock import patch

import reproduce as audit


class Checks(unittest.TestCase):
    def setUp(self):
        self.data = {name: audit.csv_rows(name, header) for name, header in audit.HEADERS.items()}

    def test_reference_values(self):
        self.assertEqual([r[2] for r in audit.manifest()], [
            "18a0d73715139b6563ad086f711d503770b1285befaa55dcb35dd596e27c3f5e",
            "a594ae592617e54b37a53aee8ce4467130a081d58aae8334c04790d2125f4385",
        ])
        audit.validate(self.data)
        self.assertEqual(self.data["samples.csv"], [
            ["1", "23350087", "148606", "101633907"],
            ["2", "5735040", "1155178", "137505771"],
        ])
        # Independent manual reading in the order click, page like within each stratum.
        self.assertEqual([" ".join(r[-3:]) for r in self.data["estimates.csv"]],
                         ["10.3 8.7 11.9", "10.5 8.4 12.4", "8.0 5.7 10.3",
                          "8.9 6.0 12.1", "5.2 4.0 6.5", "10.3 8.4 12.3"])
        self.assertEqual([" ".join(r[-3:]) for r in self.data["ties.csv"]],
                         ["0.083 0.014 0.160", "0.151 0.036 0.280"])

    def test_invalid_design(self):
        for name, index, col, replacement in [
            ("samples.csv", 0, 3, "101"),
            ("estimates.csv", 2, 3, "3"),  # Three eligible, still only two shown.
            ("estimates.csv", 5, 4, "click"),
            ("estimates.csv", 0, 6, "11.9"),
            ("ties.csv", 0, 4, "4.5"),
            ("ties.csv", 0, 5, "8.3"),
        ]:
            with self.subTest(replacement=replacement):
                modified = deepcopy(self.data)
                modified[name][index][col] = replacement
                with self.assertRaises(ValueError):
                    audit.validate(modified)

    def test_small_error(self):
        modified = deepcopy(self.data)
        modified["estimates.csv"][1][5] = "10.4"
        with self.assertRaises(ValueError):
            audit.verify(audit.validate(modified), self.data)

    def test_source_guard(self):
        row = audit.manifest()[0]
        with patch.object(Path, "read_bytes", return_value=b"%PDF-damaged"):
            with self.assertRaises(ValueError):
                audit.source(row, Path("."))
            row[2] = sha256(b"%PDF-damaged").hexdigest()
            self.assertEqual(audit.source(row, Path(".")), b"%PDF-damaged")
        row[1] = "https://example.org/example.pdf"
        with self.assertRaises(ValueError):
            audit.source(row, Path("."))

    def test_pdf_layout(self):
        self.assertEqual(audit.normalize("afﬁli-\nated  peers"), "affiliated peers")
        with self.assertRaises(ValueError):
            audit.between("abcabc", "a", "c")


if __name__ == "__main__":
    unittest.main()
