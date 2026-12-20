# Asking for help with a gift

Fu, Dose and Dimitriu (2024), [Psychology & Marketing, DOI 10.1002/mar.22050](https://onlinelibrary.wiley.com/doi/full/10.1002/mar.22050), studies 1–5, §§4–8, Appendix A. [University of Exeter archive](https://ore.exeter.ac.uk/articles/journal_contribution/Gift_giving_in_the_age_of_AI_The_role_of_social_closeness_in_using_AI_gift_recommendation_tools/29810942) · [PDF checked, version 1](https://ndownloader.figshare.com/files/56857187) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). SHA-256 on 20 December 2026 is `379f9481c603a389d2655954b5d6f97ef7db8ca2f8944658d568f9da5cfb141f`.

## What the numbers mean

[Study-level extract](studies.csv). Each of five UK Prolific experiments presented people with an imagined occasion. The outcome was a single 1–10 rating of their likelihood of using an AI gift suggestion tool. A higher score means greater stated willingness. All studies compare a closer and a more distant relationship. We label these “close” and “acquaintance” because the paper alternates between friends and colleagues in some conditions. Each row retains both descriptive means and standard deviations as printed. The sample is for the entire study after checks, never for one arm. Studies 4 and 5 also vary how the giver is identified or how the tool asks questions. The printed means collapse across those conditions.

| Study | Setting | Initial | Excluded | Retained | PDF pages for sample and means |
|---|---|---:|---:|---:|---|
| 1 | Birthday | 216 | 7 | 209 | 8–9 |
| 2 | Same basic scenario, added questions | 300 | 31 | 269 | 10 |
| 3 | Wedding | 300 | 20 | 280 | 12 |
| 4 | Secret Santa | 300 | 44 | 256 | 14–15 |
| 5 | Housewarming | 300 | 21 | 279 | 17–18 |

## Interpretation and limits

All five pairs of observed means point in the same direction. **They do not constitute five tests of the same effect.** The first model controls for age and gender. Later models include possible mediators or moderators. In Study 2 the reported direct coefficient is positive despite the lower raw mean for close friends. In Studies 3 and 5 the reported direct effects are imprecise. The contrasts answer different questions. We keep every descriptive pair and refrain from pooling, inferring significance from the signs, imputing per-arm sample sizes or computing intervals from rounded SDs. Participants were excluded based on attention or manipulation checks. Response patterns after exclusion need not represent everyone recruited.

The authors make individual data available upon request (PDF p. 22). We verified published aggregates and sample flows only. No one had to pay for a product. A rating on this scale cannot be read as a percentage or as permission to purchase. The study does not measure whether the recipient actually liked a gift or compare AI with all forms of human advice.

From `research/`, run `python3 -B -m unittest test_surveys.Sources.test_ratings` to check the pinned extract, occasion order, score ranges and sample accounting. With curl and Poppler, `CHECK_SURVEYS=1 python3 -B -m unittest test_surveys.Sources.test_fu_pdf` checks the scale, five sample flows and all ten ordered mean–SD pairs against the PDF. A reversal of the groups fails verification.
