# What the 2023 AI authors’ survey measured

Each value is the median of individual probability judgments in one question arm. All three arms asked about the same compound outcome, **“human extinction or similarly permanent and severe disempowerment of the human species”** ([questionnaire, pp. 78–79](https://wiki.aiimpacts.org/_media/ai_timelines/predictions_of_human-level_ai_timelines/ai_timeline_surveys/2023_espai_paid.pdf#page=78)). No arm estimates extinction alone. The survey also cannot isolate the chance of losing control, of disempowerment alone or of disempowerment conditional on survival.

| Item | Cause specified in the question | Time horizon | Valid answers | Median probability |
|---|---|---|---:|---:|
| 1 | Future AI advances | Unspecified | 1,321 | 5% |
| 2 | Humans being unable to control future advanced AI systems | Unspecified | 661 | 10% |
| 3 | Future AI advances | Next 100 years from the 2023 survey | 655 | 5% |

The second arm asks whether inability to control AI would *cause the compound outcome*. Each respondent saw at most one wording. Differences across arms cannot tell us how people would revise their own answer. The two open-ended questions carry no deadline. The 100-year window in item 3 ends around 2123 and cannot be relabeled 2100. The separate question on extremely bad long-run outcomes conditional on high-level machine intelligence was excluded. It allows many other outcomes.

## Who answered

The online Expert Survey on Progress in AI ran October 11–24, 2023. Eligible authors published during 2022 at NeurIPS, ICML, ICLR, AAAI, JMLR or IJCAI. The authors report 20,066 invitations, 1,607 failed addresses, 18,459 functioning addresses and 2,778 survey responses (about 15%). Recruitment, nonresponse, interpretation, incentives, anchoring on round numbers and uncertain calibration limit generalization. The medians describe these respondents’ judgments. They provide neither event frequencies nor calibrated population probabilities.

The released export has 3,270 rows, including incomplete records. The field `any_response` flags 2,775 rows, three fewer than the published survey count. We cannot infer the reason from the release. For these three items all 2,637 nonmissing entries have that flag, each in a separate row. The other 633 exported rows have no value in the three selected fields. An additional filter on `Finished` would wrongly discard 15, 11 and 3 otherwise valid responses in the three arms. The three item denominators match both published versions exactly. No denominator here uses the survey-wide count.

## Version and data checks

* Grace et al., [Journal of Artificial Intelligence Research, October 6, 2025](https://doi.org/10.1613/jair.1.19087). See [Figure 6 and section 4.3 on pp. 10–11](https://jair.org/index.php/jair/article/download/19087/27230/49506#page=10), Appendix A for fieldwork and [Figure E9 on p. 43](https://jair.org/index.php/jair/article/download/19087/27230/49506#page=43).
* The authors’ [arXiv v3, October 8, 2025, Table 2, p. 15](https://arxiv.org/pdf/2401.02843v3#page=15) reports the 2023 sample sizes, medians, means, standard deviations and interquartile ranges separately. The article and preprint use different figure numbers. We retained only the 2023 column.
* [AI Impacts project page](https://wiki.aiimpacts.org/ai_timelines/predictions_of_human-level_ai_timelines/ai_timeline_surveys/2023_expert_survey_on_progress_in_ai), [authors’ CSV export](https://docs.google.com/spreadsheets/d/1aOydfhZHuVwU_fwTgE0_O_-8p-uMrRDYV5R5QnwOMGI/export?format=csv) and [archived copy in the ESPAI reanalysis project](https://raw.githubusercontent.com/tadamcz/espai/5bea2ed3014d5360d1599bad989d3252d3b8ba3c/data/2023%20ESPAI%20-%20Cleaned%20and%20Anonymized%20Responses.csv). The export and archive differ at file level. Every one of the 3,270 × 3 selected cells agrees in row order. These are two copies of the same survey.
* `published.csv` stores the primary descriptive statistics transcribed above and the percentages in section 4.3, interpreted with the inclusive threshold in the Figure E9 caption. `grace.csv` stores newly counted, nonoverlapping response bins and the resulting medians. Column suffixes `pct` and `pp` mean percent and percentage points. The five bins are below 5%, exactly 5%, between 5% and 10% exclusive, exactly 10%, and above 10%. They preserve the median and allow the threshold discrepancy to be checked offline.

The prose says above 10%, while the figure uses at least 10%. The inclusive rule gives 622/1,321, 340/661 and 270/655, reproducing the published rounded percentages of 47%, 51% and 41%. The strict rule gives 436, 244 and 182 respectively. This check is about **counts of respondents**, a separate quantity from their probability judgments. The main result uses only the medians.

## Reproduction

Python 3.9+ standard library. The first two commands verify local aggregate controls and tests. The third fetches both CSVs into memory, checks their SHA-256 digests, compares each selected field, reconstructs all counts and tests the original descriptive statistics using two implementations. Each item uses all cleaned values except `#NULL!`. An actual zero is valid. No percentage weights or missing value substitutions are applied. Means and sample standard deviations are checked at one decimal place. Quartiles use linear interpolation at zero-based rank `(n−1) × p`. The median is the middle recorded percentage. The offline check locates its rank within an exact-value bin.

```sh
python3 -B grace.py
python3 -B -m unittest -v test_grace
CHECK_GRACE_SOURCE=1 python3 -B -m unittest -v test_grace
```

Checked December 20, 2026 UTC. Changes to a pinned source require review. The CSV pins are enforced by code. The document hashes identify the original versions read during manual verification.

| Artifact | SHA-256 |
|---|---|
| AI Impacts CSV | `a29c4df0c0f7b53ba092e694beb5cfd8d1e89ccd0172fe7e78a37e29a9827a80` |
| ESPAI reanalysis archive | `9a7b19010bc6b5f07463dd80a1784b8b8258c8d6e30d8bc70bd623d8a88d5b72` |
| Questionnaire PDF | `bb573e63e36d417959a9176837de9dc4351e23ff16dd07744c2e0411d357336a` |
| JAIR PDF | `c6bd3b39b305163e8a38524148cfb1ab67e4d0c4434b9a12527cb62e1c70da7c` |
| arXiv v3 PDF | `8a440d9f5c24e3627b2887c4b654f8b98253706a92e8e4ece266f8c2fe9903a7` |

Only numerical aggregates and code are distributed here. We make no assumption about permission to redistribute full response files or free-text fields.
