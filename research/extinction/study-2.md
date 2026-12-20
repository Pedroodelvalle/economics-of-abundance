# A U.S. panel’s beliefs about complete human extinction

**In March 2024, 251 U.S. participants gave the probability they personally assigned to humanity going extinct over the next 100 years. The median was 5%.** The question specified that no human would ever live again. It allowed any cause. This figure describes beliefs in a volunteer panel. It cannot establish the actual probability of extinction or the share of that risk attributable to AI.

**Português.** Em março de 2024, 251 participantes nos EUA estimaram a chance de a humanidade desaparecer nos cem anos seguintes, sem que nenhum ser humano voltasse a viver. A mediana das respostas foi 5%. A pergunta incluía todas as causas. Esse número descreve a percepção do grupo.

## Which item was measured?

This package uses only Study 2 in Coleman, Caviola, Lewis and Goodwin, [*Lay beliefs about the badness, likelihood, and importance of human extinction*](https://doi.org/10.1038/s41598-026-39070-w), Scientific Reports 16, 10020, published February 20, 2026. The authors registered the study on [March 21, 2024, AsPredicted #167385](https://aspredicted.org/3L9_3YL). The [Methods section, p. 7](https://www.nature.com/articles/s41598-026-39070-w.pdf#page=7) reports data collection in March 2024 via Prolific Academic.

The questionnaire field `likelihood` asks about complete and lasting human extinction over the **next 100 years**, roughly to March 2124. The [article’s results, p. 3](https://www.nature.com/articles/s41598-026-39070-w.pdf#page=3), use “this century” as shorthand, but footnote 1, the preregistration, the Methods and the source questionnaire all specify the rolling horizon for this study. Do not label it “by 2100”. The item contains no population floor, severe disempowerment alternative or restriction to AI. No other study, year or scenario is pooled here.

## Reconstruction

From the [authors’ OSF project](https://osf.io/kg9fw/), open **Study 2 - US survey 2**. The package verifies the following sources using SHA-256. Version numbers refer to the OSF file revisions. Retrieved December 20, 2026 UTC.

| Source | SHA-256 |
|---|---|
| [Study_2.csv, v1](https://osf.io/download/pbqsj/?version=1) | `eb9586ba388ae88f81707d397a59acc07dad7aa022153a690cb720cea0e322e9` |
| [Study_2.docx, v1](https://osf.io/download/8udr6/?version=1) | `c62d44d8897fb16c8ad80f0461b7b8be13f8f6753ade69c0edc6a76afb279580` |
| [Study_2.R, v2](https://osf.io/download/ecjnh/?version=2) | `ee00440883f05de37c3a4b9bb7f01b826e8e960e06094a884cdfa0ad0009c1c2` |
| [Published PDF](https://www.nature.com/articles/s41598-026-39070-w.pdf) | `d5dc020794c8697dfdf795430d7d11df035b31de3a44b5703469b8de32901097` |

1. Validate the source questionnaire, percentage unit and analysis filter. Read the R file as text only. Apply line 9's rule `progress == 100 & attn == 1` to 258 unique records. Seven did not finish. Every completed record passed the attention check. There are 251 retained likelihood responses.
2. Parse `likelihood` as a decimal percentage from 0 to 100. Retain genuine zeros. Do not impute missing outcomes, round individual responses or use statistical weights. Sort the percentages. The 126th observation is 5%. Of the 251 responses, 97 fall below 5%, 36 equal 5% and 118 exceed 5%. These three counts permit an offline rank check.
3. The reproduced mean of 15.4% and sample standard deviation of 20.6 percentage points agree at the journal’s precision. A second check uses the sum of squares and tests the median by index.
4. One secondary statement does not reproduce. The article reports 76.7% of Study 2 respondents assigned at least 1%. Applying line 28 of the study script yields 193 out of 251, which rounds to 76.9%. We could not reconcile this difference. The secondary result is excluded from the output. The median, sample size, mean and standard deviation do reproduce.

## Scope and limits

The survey drew on a U.S. online panel. The authors did not recruit a probability sample of humanity or a panel of verified long-range forecasters. Two questions about the desirability and severity of extinction preceded the likelihood question. The framing, response format and participants’ familiarity with small probabilities may influence the result. The distribution is asymmetric. No calibration, population confidence interval or claim of forecasting accuracy is warranted.

Only derived counts and one median are distributed in `extinction.csv` (SHA-256 `5b0934b6784fdbf6da90371d28b004845a062838c032142caf6670daae54bd65`). The journal article is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The OSF project metadata did not identify an independent redistribution license for the response files. No row-level data, demographics, free text or questionnaires are republished.

## Checks

Python 3.9+ with the standard library. The first two commands work offline. The last verifies the published PDF and all three OSF sources in memory. Revised sources require review.

```sh
python3 -B extinction.py
python3 -B -m unittest -v test_extinction
CHECK_EXTINCTION_SOURCE=1 python3 -B -m unittest -v test_extinction
```
