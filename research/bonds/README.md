# How important are family and friends in Brazil?

Five separate World Values Survey samples. Respondents rated each item on a four-point scale. The chart shows the weighted share selecting the highest category, *muito importante*. Someone who said the family was very important could say exactly the same about friends. **Never add these columns.**

| Brazilian fieldwork | Sample | Family | Friends¹ | WVS fields | Questionnaire · result tables |
|---|---:|---:|---:|---|---|
| Oct 1991 – Jan 1992 | 1,782 | 90.4% | 57.2% | V5, V6 | [W2, printed p. 23](https://catalog.ihsn.org/catalog/9070/download/92499#page=13) · [tables](https://catalog.ihsn.org/catalog/9070/download/92500) |
| Jun 1997 | 1,143 | 92.6% | 57.7% | V4, V5 | [W3, item 7](https://catalog.ihsn.org/catalog/9125/download/92640) · [tables](https://catalog.ihsn.org/catalog/9125/download/92642) |
| Nov – Dec 2006 | 1,500 | 86.4% | 37.1% | V4, V5 | [W5](https://catalog.ihsn.org/catalog/8967/download/92026) · [tables](https://catalog.ihsn.org/catalog/8967/download/92028) |
| May 2014 | 1,486 | 87.4% | 33.0% | V4, V5 | [W6](https://catalog.ihsn.org/catalog/9009/download/92217) · [tables](https://catalog.ihsn.org/catalog/9009/download/92222) |
| May – Nov 2018 | 1,762 | 85.3% | 38.7% | Q1, Q2 | [W7](https://catalog.ihsn.org/catalog/11557/download/101898) · [dictionary](https://catalog.ihsn.org/catalog/11557/data-dictionary) |

¹ The first Portuguese questionnaire asked about **friends and acquaintances** together (7B). Later questionnaires ask about friends. The harmonized English label masks that change. The family item is separate (7A in the first instrument). We manually checked the five Portuguese forms, including the scan. For a cleaner comparison of friends start with 1997. The next response down, *importante*, was also common. The extract retains both categories separately. We cannot infer who changed an answer, whether someone was lonely or how often they saw their friends. Sampling, age coverage and interview conditions can also change. No causal or significance claim and no projection of permanent preferences.

## Sources and method

The percentages in [brazil.csv](brazil.csv) are public tabulations from Integrated Values Surveys (2024), with major processing by Our World in Data ([Family](https://ourworldindata.org/grapher/how-important-family-is-to-people-in-life) · [Friends](https://ourworldindata.org/grapher/how-important-friends-are-to-people-in-life), release of 27 June 2025, checked 20 December 2026 UTC). See [source links and SHA-256](sources.csv). OWID applies country weights and includes “don’t know” and “no answer”, excluding missing, inapplicable and unasked entries. Select BRA and all available waves. The years 1993, 1998, 2010, 2014 and 2022 mark **ends of international waves**. We use the fieldwork dates in the IHSN country records. We retain 1997 because the [WVS country record](https://www.worldvaluessurvey.org/AJDocumentationSmpl.jsp?CndWAVE=3&INID=&SAID=3306), questionnaire, IHSN dates, country tables and OWID tabulation identify the survey despite a blank in the [participation matrix](https://access.gesis.org/dbk/71043).

The n column counts unweighted interviews. The IHSN file-level count in 2014 covers a larger pool. We add all category counts for each Brazilian item separately, including nonresponse, and compare the two totals with the reported sample. These counts cannot reproduce weighted percentages. Rounding is to one decimal, half up. One unreported lowest-category cell for family in 1997 remains blank in the source.

## Verification

Run `python3 -B test_bonds.py` offline and `python3 -B check.py` with HTTPS and Poppler's pdftotext. The latter checks 20 file digests, items, labels, dates, country samples and category totals. For all 20 retained shares it matches the OWID Grapher CSV to the indicator API (Brazil entity 37). Both serve the same processed source. It also checks 16 of those shares against printed WVS country reports at one decimal. We could verify 2018 against the dictionary and both OWID exports only. We did not obtain the weighted country report for that year. No respondent records were obtained or redistributed.

[Integrated Values Surveys documentation](https://www.gesis.org/en/european-values-study/data-and-documentation/integrated-values-surveys-ivs-1981-2022) · [item map](https://access.gesis.org/dbk/71024), A001 and A002. The underlying releases are EVS (2022), *EVS Trend File 1981–2017*, GESIS ZA7503 v3.0.0, [DOI](https://doi.org/10.4232/1.14021) and Haerpfer, C., Inglehart, R., Moreno, A., Welzel, C., Kizilova, K., Diez-Medrano, J., Lagos, M., Norris, P., Ponarin, E., Puranen, B. et al. (eds., 2022), *World Values Survey Trend File (1981–2022) Cross-National Data-Set*, Madrid & Vienna, JD Systems Institute & WVSA Secretariat v4.0.0, [DOI](https://doi.org/10.14281/18241.27). The Brazilian fieldwork is WVS.
