# Where did the time go?

Offering Microsoft 365 Copilot changed when workers handled email. In months 4–6 the group offered access spent **82.2 fewer minutes per week in Outlook sessions**. Within the usual workday, blocks of at least 30 minutes without Outlook activity grew by **88.8 minutes per week**. Outside those hours, recorded activity across three applications fell by **15 minutes per week**.

These measures overlap. A single shorter session can join two short gaps into one long block. The study cannot tell how much of that block went to other tasks, deeper concentration or leisure. It did not measure payroll, total hours worked, output quality or job losses. Do not add, subtract or divide these coefficients to allocate time saved.

| Weekly outcome | Effect of assignment in minutes | Clustered SE in minutes | Workers |
|---|---:|---:|---:|
| Outlook sessions | −82.2 | 7.8 | 6,441 |
| Long blocks without Outlook during usual hours | +88.8 | 8.4 | 6,441 |
| Outlook, Teams meetings and Word outside usual hours | −15 | 3 | 6,304 |

All three estimates have adjusted q < 0.01. Workers also read fewer emails. The number of threads answered, Teams meeting time and count, Word session time and completed documents did not clear the paper's adjusted 5% threshold. This leaves room for gains or losses, especially in the smaller Word sample.

The public chart uses every row with time units in Table 2. It shows assignment estimates and our pointwise approximate 95% normal intervals from the published rounded coefficients and clustered standard errors, both converted to minutes. The rule is 60 × (coefficient ± 1.96 × SE), rounded to a tenth of a minute, half up. These intervals are unadjusted. Use the authors’ multiple-testing adjustment above when interpreting the family of outcomes.

## Source and design

Eleanor Wiske Dillon, Sonia Jaffe, Nicole Immorlica and Christopher T. Stanton, [Shifting Work Patterns with Generative AI, arXiv v4](https://arxiv.org/abs/2504.11436v4), revised November 13, 2025. The PDF title page is dated November 17. The [journal listing](https://www.aeaweb.org/articles?id=10.1257/aeri.20250275) described it as forthcoming at retrieval. All numbers here use the fixed public manuscript.

- Microsoft randomized access within lists supplied by 66 large participating firms. Of 7,137 knowledge workers, 3,684 were assigned access and 3,453 served as controls. Most were based in the US or Europe. Recruitment varied by firm. The firms volunteered and already relied heavily on Office. Two additional firms never randomized.
- The field experiment ran from September 2023 to October 2024. Firm rollout dates ran from September 2023 through April 2024. Follow-up lasted up to 24 weeks, with five firms withdrawing early and two holiday weeks omitted. See [Appendix A, pp. 18–19](https://arxiv.org/pdf/2504.11436v4#page=18).
- [Table 2, p. 9](https://arxiv.org/pdf/2504.11436v4#page=9), **column 2**, reports intent-to-treat effects of assignment. The worker-week regressions compare changes within firms after an initial 12-week adoption period, with worker, calendar month and firm-by-event-month fixed effects. Standard errors are clustered by worker. The authors adjust for multiple tests using sharpened q-values. Use was optional, some controls gained access and both groups could use other tools. Column 3 uses assignment to instrument for adoption. Its −2.03 hours for Outlook answers a different question and is excluded.
- Microsoft's marketing team oversaw the experiment with participating firms. Three authors list Microsoft Research affiliations. The [NBER disclosure](https://www.nber.org/papers/w33795) states Microsoft reviewed privacy and the researchers retained discretion over reported results. This package reconstructs published statistics. The underlying proprietary telemetry is unavailable here, so the regressions and sample construction cannot be independently rerun.

## What the logs capture

[Appendix B, pp. 19–22](https://arxiv.org/pdf/2504.11436v4#page=19) defines the usual workday using each person's eight most active Outlook hours in June–July 2023. This proxy can differ from a shift or paid schedule. Sessions rely on activity signals with 15-minute gaps. Time composing emails is inferred. Weekly metrics are capped at the 99th percentile. The outside-hours outcome sums Outlook and Word sessions plus scheduled Teams meetings. Activity in different apps may overlap, and untracked work can move elsewhere.

Outlook outcomes require past use and observed sessions during the experiment. This includes a post-assignment filter. An outage also removed some worker-weeks. For meetings, the authors excluded ten firms with very little baseline Teams use. Their main Word sample requires above-median pre-period use on two measures. Completion is defined by reaching 90% of edits and credited to the primary editor. These outcome-specific samples limit comparisons.

## Reconstruction

`timeuse.csv` reports selected weekly measures in the original units. It covers the principal session totals, extended gaps, outside-hours activity and related counts. It omits document turnaround, reply latency, shares and meeting or document subtypes. The table contains no worker records.

- `pre_mean` and `pre_sd` are the pre-period mean and cross-worker standard deviation. `itt` and `cluster_se` are the assignment estimate and its standard error. `workers` counts individuals and `worker_weeks` counts regression observations including pre-period observations. `fdr` records Table 2's symbols. Unmarked results provide no exact q-value.
- `itt_minutes` and `se_minutes` multiply the published hours by 60 without intermediate rounding. For counts these fields are empty. Precision is limited by the source.
- `all_*` columns repeat the assignment estimates, errors and denominators using all available post-period weeks from [Table D.1, p. 28](https://arxiv.org/pdf/2504.11436v4#page=28). The corresponding weekly effects are −1.29, +1.44 and −0.24 hours for the three featured rows. This is a sensitivity check on overlapping observations. D.1 supplies no adjusted significance marks.
- We visually checked the two PDF tables. The verifier independently checks the extracted estimates against a transcription, the pre-period means against the treatment and control means in [Table B.2, p. 24](https://arxiv.org/pdf/2504.11436v4#page=24), and the reported 12% and 9% declines against pre-period means. The results for minutes are checked using exact fractions.

Retrieved December 20, 2026 UTC. PDF SHA-256 `1aa08995b59eee4e684ec0bfdcbed05370f7b5f75b0f213d00878642064c8588`. CSV SHA-256 `f99d9e34c8f78922e1220c01bb51a759c497b24d2d8912f24ba13c20cdf5f613`.

Python 3 standard library for offline checks. Source verification also requires Poppler's `pdftotext`. Run from this directory.

```sh
python3 -B verify.py
pdf=$(mktemp)
curl -fsSL --proto '=https' --retry 2 --max-time 120 https://arxiv.org/pdf/2504.11436v4 -o "$pdf"
python3 -B verify.py "$pdf"
rm "$pdf"
```

## Proposed prediction for a future study

In a comparable randomized rollout, weekly email sessions will fall by more than 30 minutes while paid working time will fall by less than 30 minutes. These cutoffs are proposed decision rules. The original study contains no payroll estimate.

Use the first independent, preregistered replication reporting results in 2027–2029 with at least 1,000 office workers across ten or more firms, randomized access within firms, comparable email telemetry and employer records of actual paid hours including overtime. Require both outcomes for the same cohort, a pre-period and weeks 13–24. Exclude contractual hours copied into payroll without time records.

Define each change as assignment minus control in minutes per week, adjusted for baseline. With simultaneous 95% intervals, support requires the upper bound for email below −30 and the lower bound for paid time above −30. A lower bound for email at or above −30 or an upper bound for paid time at or below −30 would contradict the prediction. Otherwise leave it unresolved, including if no qualifying study appears. Time diaries and blinded quality ratings would help distinguish task reallocation from work shifting outside the logs.
