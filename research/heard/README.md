# Who wrote the reply?

People described a difficult situation, then read an answer written for them. The researchers randomized who composed the reply and, separately, who was credited. Recipients rated how heard they felt immediately after reading it.

| Actual writer | Credited writer | Recipients | Mean | Sample SD |
| --- | --- | ---: | ---: | ---: |
| Another participant | Another participant | 111 | 5.51 | 1.51 |
| Another participant | Bing Chat | 110 | 4.82 | 1.55 |
| Bing Chat | Another participant | 110 | 6.12 | 0.97 |
| Bing Chat | Bing Chat | 124 | 5.41 | 1.33 |

Within each actual source, recipients given the AI label felt less heard on average. The difference was −0.69 points for human replies (95% CI −1.05 to −0.33) and −0.71 for AI replies (−1.06 to −0.36).

The comparison changes when both writers are credited accurately. The mean was 5.41 for AI and 5.51 for a human. The difference of −0.10 points was inconclusive (95% CI −0.45 to 0.25, *p* = 0.561). This result leaves room for differences in either direction.

## Design and boundaries

[Yin, Jia & Wakslak, PNAS 121(14), e2319112121, published 29 March 2024](https://doi.org/10.1073/pnas.2319112121), Table 1 and Materials and Methods. See [supplementary Tables S1–S2](https://pmc-oa-opendata.s3.amazonaws.com/PMC10998586.1/pnas.2319112121.sapp.pdf#page=5) and the [authors’ OSF project](https://osf.io/8wnmr/).

Prolific screened for US residents with English as their native language. Of 540 initial participants, 39 gave descriptions of one sentence or less. The researchers assigned 251 descriptions to human respondents and 250 to Bing Chat. Both were asked to help the original participant feel understood. Human replies came from other online participants. The team excluded 15 cases of reported generative AI use in the human arm and three reassigned cases. Of 483 invited back, 456 completed the final survey. One withdrew, leaving 455. The label was randomized after participants began that survey. Source comparisons are conditional on these exclusions.

Every reply had an explicit label. The design cannot tell us how recipients would respond without one. Each person read one tailored reply, so the cells compare groups of people. The experiment measures a reaction to one exchange with a stranger or a particular AI system. It cannot establish effects on friendships, gift giving, willingness to pay or lasting relationships.

## Coding and calculation

The outcome is the preregistered six-item score for feeling heard. The authors’ Part 3 questionnaire asks about feeling understood, validated, affirmed, seen, accepted and cared for. In the CSV these are `understood`, `validated`, `affirmed`, `seen`, `accepted` and `caredfor`. Each is a whole number from 1 (strongly disagree) to 7 (strongly agree), with 4 neutral. No item is reversed. The score is their arithmetic mean. The verifier checks all 2,730 responses and all 455 scores against `feelheard` within 0.00000001. The fields `responseR` and `labelR` identify the actual and credited writers.

[cells.csv](cells.csv) has one row per condition. If u is a person's sum of six ratings, S is the sum of u in that cell and Q is the sum of u squared. The mean is `S / (6n)` and the sample SD is `sqrt((nQ − S²) / (36n(n − 1)))`. We preserve S and Q as integers. Display values are rounded only at the end.

[contrasts.csv](contrasts.csv) gives differences in scale points. For each writer subtract the human-label mean from the AI-label mean. For the accurate-label comparison subtract human/human from AI/AI. We pool within-cell sums of squares across all four conditions and divide by 451 (455 minus four cell means) to obtain the residual mean square M. For two cells the standard error is `sqrt(M × (1/n₁ + 1/n₂))`. Our pointwise 95% intervals use Student t with 451 degrees of freedom. They are intervals on raw scale points. The supplement reports standardized effect intervals. No adjustment for multiple comparisons was applied.

The checks also recover the four marginal means and sample SDs in Table 1, the two main type-II ANOVA tests for this outcome and the selected comparison tests in Table S2. In a separate check of the secondary connection scale, the archived data and type-II formula yielded F = 38.88 for the label factor, while Table 1 and Table S1 give 37.88. That outcome is excluded here.

## Reproduction

From this directory, using Python 3.10 or later with no third-party packages, run

```sh
python3 -B test_method.py
python3 -B reproduce.py
```

The first command checks aggregates offline, including malformed ratings and altered inputs. The second verifies the seven files in [sources.csv](sources.csv) by SHA-256 before reading the main study CSV, questionnaire and paper XML. It never runs the downloaded R code. Use `--directory /path/to/files` with local copies named as in the manifest, or `--print-csv` to inspect the output. The paper is distributed under CC BY-NC-ND 4.0. The OSF metadata did not specify a separate reuse licence. The package contains aggregate calculations, references and original code only.
