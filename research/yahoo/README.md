# What did another round of ads add to sales?

In a two-week US field experiment, past customers saw display ads for one apparel retailer, unrelated Yahoo! Search ads, or a randomized mix. The high-intensity campaign lifted measured sales by an estimated $0.477 per exposed customer versus the active control. The mixed campaign's estimate was $0.221. The experiment leaves open how much the second half of the spending added.

## Sources and design

Garrett A. Johnson, Randall A. Lewis and David H. Reiley, [When Less Is More](https://doi.org/10.1287/mksc.2016.0998), Marketing Science 36(1), 43–53 (2017). Page numbers here refer to the [public author manuscript dated 29 December 2015](https://www.davidreiley.com/papers/WhenLessIsMore.pdf). The authors conducted the study while employed at Yahoo! Research, which funded it. The retailer remains anonymous.

- [Section 3, pp. 7–8](https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=7) describes the US retailer's two consecutive weeks of ads in spring 2010, with a different clothing line in each week. The assignment of each Yahoo! user to an arm was randomized and held constant across weeks. In Full, every experimental slot showed a retailer ad. In Half, each slot had a 50% chance of a retailer ad and otherwise showed a Yahoo! Search ad. Control showed Yahoo! Search throughout.
- [Table 1, p. 20](https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=20) gives the eligible sample of 3,096,577 users uniquely matched to retailer customers. Multiple matches were excluded due to assignment contamination ([Appendix A.1, p. 25](https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=25)). The preferred analysis covers the 1,714,704 users exposed to at least one experimental ad of either kind. Someone in Half may have seen only control ads.
- [Table 2, column 7, p. 21](https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=21) provides the authors' preferred adjusted effects and robust standard errors. The outcome counts online and in-store sales from the first day of experimental exposure through campaign end, using daily records. The exposed analysis relies on symmetric ad delivery across arms. Controls include demographics, customer segments, past sales, day of first exposure and total experimental impressions.
- [p. 15](https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=15) gives the two reported comparisons with Control and the joint F-test against zero (p = 0.065). [Table 4, p. 32](https://www.davidreiley.com/papers/WhenLessIsMore.pdf#page=32) splits sales by channel.
- [Location, Location, Location, pp. 10–11](https://davidreiley.com/papers/LocationLocationLocation.pdf#page=10), by the same authors, dated 2 June 2016, reports the same experiment. Its [Tables 1 and 2, column 4, pp. 26–27](https://davidreiley.com/papers/LocationLocationLocation.pdf#page=26) cross-check sample counts, mean impressions, effects and standard errors. This is a consistency check within one trial. Other ancillary statistics in the two papers differ, including the balance-test p-value for mean total ad views. Those diagnostics are left out of our data.

## Reading the CSV

Each row describes a randomized arm. User counts are whole people. The three mean view counts refer to exposed users in each arm. Dashes in the source for impossible ad types are coded as zero. Effect and standard error columns are US dollars in 2010 per exposed user, each relative to Control. The control effect cells are blank because the arm is the reference. Reported two-sided p-values refer to the combined sales effect, not the individual channels. All estimates are transcribed at source precision.

Both higher intensity and additional reach changed between Half and Full, and the retailer bought more impressions. The authors explain on p. 11 of the companion paper that the data are consistent with both a doubling of lift and no additional effect. One significant contrast and one inconclusive contrast do not establish a difference between them. Neither separate standard errors nor the joint F-test supply the standard error of their difference. No direct confidence interval is imputed here. A given person's number of impressions also depends on browsing behavior.

The outcome is sales at a single retailer among existing customers. The trial leaves open the effect of renewing the same creator partnership at fixed spend, the role of trust, new customer acquisition, profit and long-term retention.

## Verification

Run from this directory with Python 3.10+ and Poppler. Source PDFs are linked for verification and are not redistributed.

    curl -fLsS https://www.davidreiley.com/papers/WhenLessIsMore.pdf -o /tmp/WhenLessIsMore.pdf
    curl -fLsS https://davidreiley.com/papers/LocationLocationLocation.pdf -o /tmp/LocationLocationLocation.pdf
    python3 verify.py /tmp/WhenLessIsMore.pdf /tmp/LocationLocationLocation.pdf

The script checks both SHA-256 fingerprints, extracts individual cells using pdftotext and tests denominators, units and channel sums. Running without PDFs checks only the local dataset and reports both PDF checks as skipped. The verification concerns published aggregate tables. Individual customer records were unavailable, so we could not re-estimate the regressions.
