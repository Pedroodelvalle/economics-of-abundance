# What would a parent give up for AI access if other teenagers used it?

In April 2026, researchers gave two groups of parents one scenario each. In one scenario, 20% of other teenagers used AI tools. In the other, 80% did. The parents valued three months of Claude Pro for their child at **$17.98** and **$26.02** on average. The difference was **$8.04** with a 95% confidence interval of **$2.97 to $13.12**.

In June, a second randomized comparison found a smaller difference of **$5.96** (95% CI **$2.35 to $9.57**). These are dollar valuations elicited in an experiment. The authors did not track whether parents bought the subscription or their children used it.

## The evidence

[Bursztyn, Imas, Jiménez-Durán, Leonard & Roth, PNAS 123(31), e2533193123 (31 July 2026)](https://doi.org/10.1073/pnas.2533193123), sections 2–3 and Figure 1. The [supplement](https://pmc-oa-opendata.s3.amazonaws.com/PMC13439080.1/pnas.2533193123.sapp.pdf) documents the samples, payment procedure, analysis and uncertainty in lines 22–32, 52–72, 118–133, 148–161 and 187–305, Figures S3–S4 and Tables S1–S3.

We include all five experiments in that study measuring willingness to pay for three months of unrestricted Claude Pro access across peer-use scenarios. Other experiments examined beliefs or different products. Each row below is a separate experiment. Amounts are in US dollars, pooled across information conditions where applicable.

| Experiment | Field dates | Parents | 20% | 40% | 60% | 80% |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 31 Mar–8 Apr 2025 | 993 | 17.08 | 20.97 | 24.71 | 28.06 |
| 2 | 31 Mar–8 Apr 2025 | 999 | 15.08 | 18.77 | 22.48 | 25.68 |
| 5 | 6–12 Feb 2026 | 401 | 15.65 | 18.86 | 21.74 | 24.10 |
| 7 | 18 Apr 2026 | 186 | 17.98 | — | — | 26.02 |
| 8 | 12 Jun 2026 | 410 | 19.62 | — | — | 25.58 |

In experiments 1, 2 and 5, each parent answered all four scenarios. In experiments 7 and 8, each parent was assigned one scenario. Experiment 7 had 93 parents per arm. Experiment 8 had 207 in the 20% arm and 203 in the 80% arm. The last two designs reduce the possibility that seeing several numbers prompted respondents to give rising answers.

Prolific recruited parents of teenagers aged 13–18. Experiment 1 recruited US residents. The other four also included people in the United Kingdom and Canada. Screening and comprehension requirements limit how well these responses represent families elsewhere. The randomized scenario contrasts test the effect of describing peer use. Actual peer adoption in schools was never manipulated. Social pressure, expectations about quality and other motives could contribute.

## How the decision worked

Parents specified how much of a possible cash bonus they would forgo for their teenager's access. Under the main protocol, one in 100 could be selected. If a bid exceeded a randomly drawn bonus, the parent would receive the subscription. Otherwise they would receive the bonus. In the repeated-scenario design the researchers selected the scenario closest to measured local use. The supplement, page 3, notes that the winners designated to receive a subscription ultimately received $60 and sign-up instructions because gifting subscriptions was unavailable. No purchase was required. We follow the study in capping bids at the $60 retail value.

## What else changed valuations?

In experiment 1, both groups heard about short-term benefits. Giving one group additional information on a risk to learning changed its average valuation by **−$0.36** (95% CI **−$2.55 to $1.83**). Experiment 2 omitted the benefits message in both groups. The estimated effect of the risk message was **−$4.22** (95% CI **−$6.30 to −$2.13**). Experiment 5 added a broader warning to the risk message while retaining the benefits information. That comparison yielded **−$3.99** (95% CI **−$7.46 to −$0.51**). Responses to risk information varied with the setting. Differences across experiments can also reflect recruitment and timing.

Experiment 7 tested peer-use scenarios alone. Experiment 8 independently randomized both the message and the peer-use scenario. Its pooled message effect was **−$0.57** (95% CI **−$4.22 to $3.08**). Section 3.4 of the article gives *p* = 0.69 for the information result. We reproduce *p* = 0.760 for the pooled, unadjusted contrast specified in supplement equation 9, lines 296–305 and Table S2 column 1. This is the statistic in our table. The interval includes both reductions and increases.

## Reproduction and verification

[sources.csv](sources.csv) pins the published article XML, its supplement, the authors’ analysis archive and six deidentified CSVs by SHA-256. The [published article](https://pmc.ncbi.nlm.nih.gov/articles/PMC13439080/) is CC BY 4.0. Its reference 41 provides the authors’ read-only OSF link. Open that reference first when using OSF manually. The OSF URLs in the manifest are file locations. The six standalone CSV files matched the six records in the authors’ ZIP byte for byte on 20 December 2026. The network verifier downloads the article, supplement and archive, reads only those six CSV entries from the checked ZIP in memory, and checks their individual hashes. A temporary network failure may be retried. A changed input requires review. The verifier uses the published viewing link for access. We found no separate reuse licence for the survey data. We distribute only aggregate results and our own code.

In this directory with Python 3.10 or later, run the following commands. Both use only the standard library.

```sh
python3 -B test_method.py
python3 -B reproduce.py
```

The first command checks the offline tables, the paper's estimates, the two-sided tests and the behavior on altered or malformed inputs. The second verifies each original file before analysis, reads only the deidentified CSVs and article XML, and recomputes every output table. It never executes code from the archive. Use `--directory /path/to/inputs` to supply the original files named in the manifest or `--print-csv` to inspect the tables.

### Processing

* We follow the archive's import, screening and top-coding code in `1_build` and `lib/stata`. Remove the two Qualtrics metadata rows below the header. Normalize field names. Merge both parts of experiment 8 before checking duplicates. Discard every occurrence of repeated participant IDs, except in experiment 5, where the authors retain the first.
* In experiments 1 and 2, retain consenting completers with at least one teenage child and the correct comprehension response. In experiment 5, use the authors’ completion indicators of nonmissing assignment and post-treatment belief plus a screening score above 0.5. In experiments 7 and 8 exclude previews, incomplete responses, missing consent, screening scores below 0.5 and missing assignments or bids. Missing screening scores follow Stata's ordering convention. Column Q217 is the 80% bid in experiment 7.
* [samples.csv](samples.csv) lists exported, post-duplicate and analyzed counts. Exported rows include initial screening responses. [means.csv](means.csv) reports group counts, numbers of values exceeding $60, capped sums and means. The “all” rows pool the reported arms. The repeated scenarios share respondents.
* [moments.csv](moments.csv) provides the sums and sums of squares needed to reproduce [effects.csv](effects.csv) without participant records. [reported.csv](reported.csv) transcribes the journal supplement for comparison. Empty cells denote statistics omitted from the cited display. Machine outputs use full input precision before rounding to four decimals. Only apply publication rounding once.

### Estimation and uncertainty

For experiments 1, 2 and 5, the peer slope for a parent is `sum((scenario − 50) × bid) / 2,000`. The mean slope equals the coefficient from pooling the four responses per person in a linear regression with intercept. Its unit is dollars per percentage point. For risk messages, average each parent's bids, then subtract the control mean from the risk group mean. To reproduce the parent-clustered variance, sum each group's squared deviations divided by its group size squared. For a slope use one group containing everyone. Multiply by `n/(n−1) × (4n−1)/(4n−2)`, where n counts parents, and use n−1 degrees of freedom.

For experiments 7 and 8, subtract the 20% mean from the 80% mean. Pool across information conditions for the peer contrast and across scenarios for the message contrast in experiment 8. Follow the supplement's simple two-group OLS with a common residual variance and n−2 degrees of freedom. The reported tests are two-sided and intervals use the 97.5th percentile of the corresponding Student t distribution. Individual intervals have no multiplicity adjustment. None of these estimates measures the effect of AI on children's learning.
