from hashlib import sha256
import os
import re
import unittest
import brazil


class Brazil(unittest.TestCase):
    def setUp(self):
        self.text = (brazil.HERE / "brazil.csv").read_text(encoding="utf-8")

    def test_reported_value_and_base(self):
        self.assertEqual(sha256(self.text.encode()).hexdigest(),
                         "a27ad8166138faf43125f90176b1168e830ad79442ac9d6e893a3751b319d88e")
        result = brazil.verify()
        self.assertEqual((result["reported_n"], result["weighted_share_pct"]), ("2273","32"))

    def test_other_bases_events_and_publication_date_rejected(self):
        for original,wrong in [("2273","1046"), ("2273","5241"), ("BR,","US,"),
                               ("2026-03","2026-08"), ("Never","Would approve"),
                               ("Never,32","Never,68"), ("Never,32","Never,0.32"),
                               ("maximum_unsupervised_purchase","payment_method_selection"),
                               (",11,34,",",10,33,")]:
            with self.subTest(value=wrong), self.assertRaises(ValueError):
                brazil.validate(self.text.replace(original,wrong))

    def test_duplicate_and_wrong_edition(self):
        with self.assertRaises(ValueError):
            brazil.validate(self.text+self.text.splitlines()[1]+"\n")
        with self.assertRaisesRegex(ValueError,"Unreviewed"):
            brazil.extract(b"%PDF-1.7")

    def test_use_label_position_instead_of_stream_order(self):
        # Synthetic chart. Values do not describe the Brazilian survey.
        labels = [(80*i,177.5,"Never" if i==2 else str(i)) for i in range(7)]
        values = [(80*i + 11,196.2,f"{i+1}%") for i in range(7)]
        self.assertEqual(brazil.chart(labels+values[::-1]),3)
        for bad in (labels+values[:-1],labels+values+values[:1],
                    labels+values[:-1]+[(720,196.2,"12%")],
                    labels+values[:-1]+[(490,196.2,"112%")]):
            with self.assertRaises(ValueError):
                brazil.chart(bad)

    @unittest.skipUnless(os.getenv("CHECK_BRAZIL_SOURCE")=="1", "optional live PDF")
    def test_live_source_and_unique_nearest_column(self):
        pdf=brazil.fetch()
        self.assertEqual(brazil.extract(pdf),self.text)
        # Independent association. Find the percentage nearest the named label
        # in the chart block and verify it without relying on sorted columns.
        runs=list(brazil.text_runs(brazil.stream(pdf,198),{}))
        x,y,_ = next(r for r in runs if r[2]=="Never")
        nearest = sorted((abs(x-a),t) for a,b,t in runs
                         if 0 < b-y < 25 and re.fullmatch(r"\d+%",t))
        self.assertEqual(nearest[0][1],"32%")
        self.assertLess(nearest[0][0],5)
        self.assertGreater(nearest[1][0],50)
