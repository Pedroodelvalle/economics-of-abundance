# One event, two groups of forecasters

In 2022, the Existential Risk Persuasion Tournament (XPT) asked participants for their own probability that **by the end of 2100 AI would cause humanity to go extinct or reduce the global population to fewer than 5,000 people**. AI must be a direct or proximate cause. Multiple contributing causes are allowed. A June 28 clarification requires that the event would not have occurred, or would have been extraordinarily unlikely, without AI’s contribution. See the [organizers’ questionnaire, item 4](https://github.com/forecastingresearch/xpt-lib/blob/251acb5254448c9bdb4caa4b5011481c2c149aef/QuestionInfo.csv).

| Tournament group | Final active responses | Median subjective probability |
|---|---:|---:|
| Superforecasters | 88 | 0.375% |
| Experts with AI among their recorded specialties | 29 | 3% |

This event includes near-extinction. It does not measure loss of human control, the probability of complete extinction alone, or the separate AI catastrophe question. The two medians summarize the judgments of selected participants. Neither represents an objective risk estimate. The sample sizes are counts of people, not simulated futures. No pooling, extrapolation or subtraction across groups or surveys is warranted.

## Source and population

Karger, Rosenberg, Jacobs, Hickman and Tetlock, [International Journal of Forecasting](https://doi.org/10.1016/j.ijforecast.2024.11.008), volume 41, issue 2 (2025). See the [Forecasting Research Institute article](https://forecastingresearch.org/research/subjective-probability-forecasts-of-existential-risk-initial-results-from-a-hybrid-persuasion-forecasting-tournament), the [journal replication table](https://github.com/forecastingresearch/xpt-ijf-replication/blob/10773d8a2c59ca0a10936ef7f43c4689d7bbd512/tables/t2.csv) and [analysis rules](https://github.com/forecastingresearch/xpt-ijf-replication/blob/10773d8a2c59ca0a10936ef7f43c4689d7bbd512/tables.R#L51-L126). The estimates refer to the 2022 tournament, not the publication date. [Original study overview](https://forecastingresearch.org/research/existential-risk-persuasion-tournament).

The organizers recruited 169 forecasters for an incentivized, multistage exercise with opportunities to discuss and revise judgments. The archived rosters contain 89 superforecasters and 80 experts, of whom 33 listed AI among up to three specialties. The published comparison here is limited to the two named groups and valid forecasts on this specific item. The 29 domain experts are a subset of the expert roster. There is no inference to all AI researchers, the general public or other forecasting teams. Strong forecasting records over short horizons cannot establish accuracy through 2100. Discussion may also make individual judgments statistically dependent.

## Reproduction

1. Check all source files against the SHA-256 pins below. Verify the same question across all four stages. In the [forecast records](https://github.com/forecastingresearch/xpt-ijf-replication/blob/10773d8a2c59ca0a10936ef7f43c4689d7bbd512/data/forecasts.csv) select set `4. AI Extinction Risk`, question `2100 (Your Beliefs)`, `isCurrent=TRUE`. Numeric IDs must be set 338, question 1510 and answer 3441. Exclude estimates of others’ views, earlier revisions and earlier time horizons. Each active forecaster can contribute at most one own judgment.
2. The item has 163 active records before the published default-value filter. Replicate the authors’ removal of exact 50% responses, which the interface used as a default. Two records outside the selected groups are removed. Neither selected group includes a 50% response. A genuine 50% belief would be indistinguishable from the default under that rule. Preserve zeros. Keep percentages in the source unit, from zero through 100.
3. Use [superforecaster roster](https://github.com/forecastingresearch/xpt-ijf-replication/blob/10773d8a2c59ca0a10936ef7f43c4689d7bbd512/data/supers.csv) membership for the first group. Use any occurrence of `AI` across the [three specialty fields](https://github.com/forecastingresearch/xpt-ijf-replication/blob/10773d8a2c59ca0a10936ef7f43c4689d7bbd512/data/experts.csv) for the second. One valid AI expert listed this specialization second. Exclude other expert categories and the separate public survey.
4. Retain the current entry regardless of the stage at which it was submitted. For the reported superforecasters, 14, 5, 0 and 69 current responses come from stages 1–4 respectively. For AI specialists those counts are 15, 3, 0 and 11. Restricting the comparison to stage 4 would change both samples. The retained dates span June 17 through November 1, 2022.
5. Take the unweighted median of each sample separately. For the 88 superforecasters the 44th and 45th ordered percentages are 0.25% and 0.5%. Their midpoint is 0.375%. For the 29 AI experts the 15th percentage is 3%. Both sample sizes and medians match the replication file exactly. The journal replication package also contains bootstrap intervals, which we have not recomputed and do not report.

`xpt.csv` contains only aggregate counts. The bins split percentages at 0.25%, 0.5% and 3%, giving a separate count to each exact threshold. They preserve both middle ranks for offline verification. No personal identifiers, individual forecasts, full questionnaires or other study files are redistributed.

Run with the Python 3.9+ standard library. The first two commands check the aggregate data offline. The last command checks the live pinned inputs, verifies the reconstruction against the authors’ replication table and checks the middle ranks again by filtering numeric IDs only. A changed source requires review.

```sh
python3 -B xpt.py
python3 -B -m unittest -v test_xpt
CHECK_XPT_SOURCE=1 python3 -B -m unittest -v test_xpt
```

## Provenance

Verified December 20, 2026 UTC. The [journal package](https://github.com/forecastingresearch/xpt-ijf-replication/tree/10773d8a2c59ca0a10936ef7f43c4689d7bbd512) is pinned at `10773d8a2c59ca0a10936ef7f43c4689d7bbd512`. The [questionnaire and original research package](https://github.com/forecastingresearch/xpt-lib/tree/251acb5254448c9bdb4caa4b5011481c2c149aef) use `251acb5254448c9bdb4caa4b5011481c2c149aef`. The raw forecast file and both rosters in the original package have identical byte hashes to the journal copies. This is a cross-check on transcription, not an independent set of predictions.

| Source | SHA-256 |
|---|---|
| data/forecasts.csv | `fbdab7cd0df0879ab82301dee0bbe48c76b7a26fb69eb7891777f19b81e7d9e6` |
| data/supers.csv | `3a2109092fdc7cbf3d36bc0ce45f89037ddd71feb974b896d31be930768c2cef` |
| data/experts.csv | `18279bb71cadacdff884f469ce44976d7b6236e8b8316e5d460f2a10641a5ccc` |
| data/metadata.csv | `b09149b11156dcfe971d2c366a97b621cce632210e6b46bb2f75151c8f440f39` |
| tables/t2.csv | `897166d32c8e4965d7a8788c5cbeb154ee1925287e2bc2fe60939302d989068a` |
| QuestionInfo.csv | `8384615980d10ab11bfd9925d5f7cab8c1726df83a4471b209d5d641e687192c` |
