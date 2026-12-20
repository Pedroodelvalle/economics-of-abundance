# Time spent on established software projects

**Finding.** In METR's early-2025 randomized experiment, 16 experienced developers took an estimated 18.8% longer on completed tasks when AI tools were allowed (95% HC3 interval +1.3% to +39.4%). We independently reproduced the adjusted completion-time estimate from the 246 tasks in METR's public file. The experiment concerns permission to use the tools of that period on familiar software projects. It cannot establish the effect of current tools or the destination of time saved in other jobs.

**PT.** Em um experimento da METR no início de 2025, 16 programadores experientes levaram cerca de 18,8% mais tempo nas tarefas em que podiam usar IA (intervalo de 95% de +1,3% a +39,4%). Reproduzimos a estimativa ajustada com as 246 tarefas concluídas que constam no arquivo público. Eles trabalhavam em projetos que conheciam bem, com as ferramentas da época. A pergunta vem antes de medir para onde vai o tempo economizado. Em que tarefas a IA realmente economiza tempo?

## Source and scope

- Joel Becker, Nate Rush, Elizabeth Barnes and David Rein, METR, [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://arxiv.org/abs/2507.09089v2), preprint version 2, 25 July 2025. [Study design](https://arxiv.org/pdf/2507.09089v2#page=5), sections 2.2–2.3, section 3, appendices C.3 and D.1–3. Developers forecast task duration before random assignment. A different randomization protocol applied to 25 early issues. Allowing AI did not require its use. Development times were self-reported.
- [Public study package](https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/tree/7ff2d7670235f531dff77eff58355bd77392f396) at commit `7ff2d7670235f531dff77eff58355bd77392f396`. [Released CSV](https://raw.githubusercontent.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/7ff2d7670235f531dff77eff58355bd77392f396/data_complete.csv), [estimator](https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/blob/7ff2d7670235f531dff77eff58355bd77392f396/regression.py), [reference results](https://github.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/blob/7ff2d7670235f531dff77eff58355bd77392f396/README.md). Retrieved 20 December 2026 UTC. CSV SHA-256 `1493fc46dc379b15d2c39273fa7a7ee98767ff0d90dea113f300d7338f165746`. The public repository supplies no explicit redistribution license for this file. Our implementation reads the original CSV into memory and runs no code from the publisher.
- The [follow-up](https://metr.org/blog/2026-02-24-uplift-update/) describes changing task selection and participation. We do not chain the later experiment into a trend.

## What we could and could not reproduce

The file contains 136 completed tasks assigned to AI-allowed and 110 to AI-disallowed. We estimate the change in log duration by task, adjusted for log predicted duration without AI, and transform back with `100 × (exp(β) − 1)`. This is a percentage change in adjusted time, not a change in hourly productivity of the same size. We do not infer that all originally randomized tasks were completed, estimate an intention-to-treat effect across unpublished tasks or extrapolate to other professions.

There is a source discrepancy. [Appendix C.3.4](https://arxiv.org/pdf/2507.09089v2#page=27) mentions 27 issues lacking review by the end of the study. The released field `post_review_implementation_time` has **16 blanks** (9 AI-allowed, 7 AI-disallowed). These might describe different processing stages. We cannot reconstruct the 27 cases from the public file. We follow the executable rule in the released code for all and only the 16 blanks and retain all observed zeroes. The primary result agrees with the released reference output to all reported decimals. We did not verify the underlying time logs or reconstruct unpublished exclusions.

| Treatment of blank review time | Completed tasks | Change in adjusted time | 95% HC3 interval |
| --- | ---: | ---: | ---: |
| Published code, fill with observed average for that assigned arm | 246 | +18.84% | +1.30% to +39.41% |
| Sensitivity, substitute zero | 246 | +18.22% | +0.66% to +38.85% |
| Sensitivity, omit those rows | 230 | +20.12% | +1.58% to +42.03% |

The sensitivity checks are our own. Omitting cases can introduce selection. The intervals are conditional on the imputation rule. They account for neither unobserved exclusions nor potential self-report errors. Repeated observations per developer matter. The cluster-robust variant reproduces the upstream normal approximation with 16 clusters and should be interpreted cautiously. We use the released data and the [v2 appendix D.2 HC3 convention](https://arxiv.org/pdf/2507.09089v2#page=28). We do not mix the rounded confidence limits of later commentary with this calculation.

## Reproduction and tests

Python 3.9+ with its standard library. The first command tests mathematical controls offline. The second downloads and validates the pinned source, checks all three confidence interval conventions against the study repository, and confirms the coefficient and HC3 interval by an independent formula. The third prints numerical estimates and sensitivity checks.

```sh
python3 -B -m unittest -v test_metr.Controls
CHECK_METR_SOURCE=1 python3 -B -m unittest -v test_metr
python3 -B metr.py
```

For each completed task, add initial and observed or imputed review time. Regress its natural logarithm on a constant, assignment to AI-allowed and the log of the developer's prior time forecast without AI. Compute the assignment coefficient using treatment residualized against the other columns. Estimate HC3 uncertainty using squared residuals divided by squared one-minus-leverage. Construct intervals on the log scale using the 97.5th percentile of the standard normal, then transform both endpoints.

For an independent computational check, fit a common within-arm forecast slope and contrast intercepts. The HC3 variance of the coefficient equals the sum of squared changes from deleting one observation at a time while holding the prepared outcome fixed. The tests compute all 246 deleted-row regressions and check point and interval agreement to 12 decimal places. No developer-level data are republished.
