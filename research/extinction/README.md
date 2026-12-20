# What probability did two U.S. samples assign to human extinction?

The median estimate was 5% in each sample. Responses varied widely within both groups. The middle half spanned 0.1% to 30% in Study 1a and 1% to 21% in Study 2.

| U.S. sample | Field month | Responses | Q1 | Median | Q3 |
|---|---|---:|---:|---:|---:|
| Study 1a | July 2022 | 185 | 0.1% | 5% | 30% |
| Study 2 | March 2024 | 251 | 1% | 5% | 21% |

These are self-reported beliefs about permanent human extinction from any cause. They do not measure the probability of the event, the contribution of AI or the percentage of people predicting extinction. The quartiles describe answers within each group. They carry no confidence level.

We keep both samples separate. Differences in recruitment and context limit comparisons over time. The [chart data](panels.csv) and [rank checks](panel-ranks.csv) cover both samples. A [second calculation](study-2.md) checks the March 2024 median by counting the observations below, at and above it. It uses the same respondents as Study 2.

## Event and design

Matthew Coleman, Lucius Caviola, Joshua Lewis and Geoffrey P. Goodwin, [Lay beliefs about the badness, likelihood, and importance of human extinction](https://doi.org/10.1038/s41598-026-39070-w), Scientific Reports 16, 10020 (2026). See the [results and footnote 1, p. 3](https://www.nature.com/articles/s41598-026-39070-w.pdf#page=3), [methods, p. 7](https://www.nature.com/articles/s41598-026-39070-w.pdf#page=7) and [public source project](https://osf.io/kg9fw/).

Both questionnaires ask respondents to assign a personal probability from 0 to 100 percent, decimals allowed, to humanity going extinct in the **next 100 years** with no human ever living again. The documents use the same prompt apart from spacing and the connector “such that”. The outcome excludes near-extinction and loss of control with human survivors. Each horizon starts at the survey date, roughly to July 2122 and March 2124, respectively. The field name `likely_2100` and the article's occasional shorthand “this century” cannot be used as a common deadline. The authors' footnote clarifies the distinction from Study 1b, which is excluded here.

Both studies used online U.S. Prolific Academic samples. Study 1a was part of a larger survey. Its materials show a question about whether extinction would be good or bad before the likelihood item. [Study 2 was preregistered](https://aspredicted.org/3L9_3YL) and added a severity question before the likelihood item. The eligibility checks also differ. No sampling weights were applied to these descriptive summaries. Participation, question order and interpretation of small probabilities may influence answers. There is no basis here for assuming population representativeness, forecast calibration or distinct respondents across studies. The data cannot track the same individuals over time.

**Limitation.** The paper and Study 1a file disagree about recruitment and exclusions. The authors' analysis rule and the published results agree on 185 valid responses. The discrepancy remains unresolved.

**Limitação.** O artigo e o arquivo do estudo 1a divergem sobre o recrutamento e as exclusões. O código dos autores e os resultados publicados coincidem em 185 respostas válidas. A divergência permanece sem explicação.

## Reconstructing the samples

1. For Study 1a, apply line 9 of `Study_1.R` to `Study_1a.csv`. Require 100% progress, age at least 18, duration strictly above 40 seconds and attention response 5. Read `likely_2100`. The paper reports 198 recruits and 13 attention exclusions. The file has **213 records**, 17 incomplete with no attention response. The file's completion flags agree with these progress counts. All 196 completed records pass age and duration. Eleven fail attention and 185 pass. Selecting response 5 alone yields exactly the same records. All retained outcomes are present. No complete retained rows are identical, though the release cannot establish unique identities. File records cannot be equated to recruits. We do not infer a reason for the discrepancy or publish recruitment rates.
2. For Study 2, line 9 of `Study_2.R` requires 100% progress and attention response 1. Seven of 258 records are incomplete. All 251 complete records pass the attention check and supply `likelihood`. This agrees with Methods. No demographic fields from Study 2 enter the calculation.
3. Keep zeros, decimals and endpoints unchanged. Check that each response is finite and between 0 and 100. Sort separately within each sample. There is no imputation or rounding before interpolation.
4. The published medians are reproduced. We calculated Q1 and Q3 from the data using inclusive linear interpolation (R type 7). For probability `p` equal to 0.25, 0.5 or 0.75, let `h = 1 + (n - 1) p`, `i = floor(h)` and `w = h - i`. With one-based sorted ranks, the answer is `(1 - w) x[i] + w x[i + 1]`. The next rank is shown even when its weight is zero. Study 2's Q3 is halfway between the 188th answer (20%) and 189th (22%), giving 21%.
5. `panel-ranks.csv` gives the two ranks, percentages, weight, and counts strictly below and equal to each supporting value. A value covers rank `j` if `below < j <= below + equal`. Those aggregates allow every interpolation to be checked offline. Reconstructing the counts requires the source files.

## Independent controls and exceptions

- The reconstructed means of 20.1% and 15.4%, sample standard deviations of 26.7 and 20.6 percentage points, and both medians agree with page 3 at the published precision. Tests also recompute moments from raw sums and squares and use Python's inclusive quantiles as a second implementation.
- Study 1a matches the main text's age statistics and gender count, good/neutral/bad split, proportion assigning at least 1% (136/185), priority judgments, priority threshold, and estimates of present and preferred spending. Tests check these aggregates against pp. 2–4 and 7. The original `Study_1.R` selection drops the two spending columns. We check them directly on the same eligible rows. The means and sample standard deviations of the separate attitude item on supplementary page 5 also reproduce for the two reported groups. The public CSV lacks the columns for supplementary Tables S2–S4. Those tables are outside this reconstruction.
- In **supplementary Table S1**, the share rating extinction bad is printed as 68.7%. The file yields 127/185, or 68.6% to one decimal, consistent with the main text and Figure S1. The combined tractability and likelihood row prints a strict >1% cutoff. Line 117 of the analysis uses ≥1%, which yields the printed 69.2% (128/185). The strict cutoff yields 60.0% (111/185). Tests check the other intersections as well.
- The paper gives 76.7% for Study 2 responses of at least 1%. Its code and data yield 193/251, or 76.9%. These disputed secondary statistics are excluded from the chart data.

## Source pins

Retrieved December 20, 2026 UTC. The program verifies all eight files, checks the wording in both DOCX documents and reads the two analysis scripts as text. The PDF results and methods were transcribed for comparison. No R code is executed.

| Source | SHA-256 |
|---|---|
| [Study_1a.csv v1](https://osf.io/download/6cqxj/?version=1) | `83e3030f044889f1852563e6b2d531488ff79993f9d92e7ca1627583007a6864` |
| [Study_1a.docx v2](https://osf.io/download/s9v25/?version=2) | `73de0efc2c2cf95cd72bd9bd1fad2d98fa36be5b763fda52a3eb63a4bae9ad3d` |
| [Study_1.R v4](https://osf.io/download/7juv8/?version=4) | `ca9df956a07aec22db08f301ad44ebd66294bf995920da87b3e60343961e28cf` |
| [Study_2.csv v1](https://osf.io/download/pbqsj/?version=1) | `eb9586ba388ae88f81707d397a59acc07dad7aa022153a690cb720cea0e322e9` |
| [Study_2.docx v1](https://osf.io/download/8udr6/?version=1) | `c62d44d8897fb16c8ad80f0461b7b8be13f8f6753ade69c0edc6a76afb279580` |
| [Study_2.R v2](https://osf.io/download/ecjnh/?version=2) | `ee00440883f05de37c3a4b9bb7f01b826e8e960e06094a884cdfa0ad0009c1c2` |
| [Article PDF](https://www.nature.com/articles/s41598-026-39070-w.pdf) | `d5dc020794c8697dfdf795430d7d11df035b31de3a44b5703469b8de32901097` |
| [Supplementary materials v1](https://osf.io/download/jtcv2/?version=1) | `43cdb90cabd37e6a7b068aac27ab5b2e3854e24d9a356566af0530cd089ecd5f` |

The journal article is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The OSF metadata did not identify a separate redistribution license for the original responses. This supplement distributes only aggregate counts, statistics and verification code. The online check processes the source files in memory.

## Verification

Run from this directory with Python 3.9+ and its standard library. The first two commands work offline. The third rebuilds both CSVs in memory and compares them to the saved files. The fourth also runs independent checks. Changes to the pinned files require review.

```sh
python3 -B panels.py
python3 -B -m unittest -v test_panels
python3 -B panels.py --online
CHECK_PANELS_SOURCE=1 python3 -B -m unittest -v test_panels
```
