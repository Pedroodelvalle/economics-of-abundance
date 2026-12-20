# Does naming a second friend change the response to an ad?

Bakshy, Eckles, Yan and Rosenn, [*Social Influence in Social Advertising. Evidence from Field Experiments*](https://doi.org/10.1145/2229012.2229027), EC '12, pp. 146–161. Both experiments ran on Facebook during a short period in 2011. The authors do not give exact field dates. The [conference paper](https://www.cs.tau.ac.il/~fiat/cgt12/EC_2012/docs/p146.pdf) and [arXiv version](https://arxiv.org/abs/1206.4327v1) describe the same experiments. Some authors worked at Facebook.

Among user–ad pairs with exactly two eligible friends, a sponsored story showing both names received a 10.3% higher click rate than one showing a single name (95% CI 8.7% to 11.9%). The result motivates a competing prediction for a creator campaign. Showing support from several people might help even if a single repeated voice is more familiar. A trial comparing repeated and rotating creators would still need to measure purchases, returns, costs and incremental profit.

## Reading the files

- `samples.csv` gives whole-experiment totals from §§5.1 and 6.1. The study sampled users randomly. A user or an ad could appear in many pairs and one pair could produce several impressions. Subgroup and arm denominators are unavailable. Avoid adding totals across experiments.
- `estimates.csv` contains six relative changes in response rates from §§5.2 and 6.2. A click opens the advertised Page. A Page like forms a new connection from the ad or the linked Page. A friend was eligible if they had already liked the Page and Facebook could display their name. Eligibility was observed. The number of names displayed was randomized for each user–ad pair and remained stable across impressions.
- For experiment 1, compare one name with two within each eligibility group (Fig. 3, p. 153). The rows with three eligible friends still describe showing a **second** friend. The ad could grow slightly with more names. For three eligible friends, the authors also compared the change in probability from one to two names with that from two to three. They found no clear difference (clicks p > 0.1, Page likes p > 0.3). This leaves the shape of the response uncertain.
- Experiment 2 used a different ad format with an advertiser's own image and text (Fig. 4, §6.2, p. 155). Among pairs with one eligible friend, the ad showed either the total number of Page likes or that friend's name in the same position and typeface. Each arm received an ad. Keep the two experiments separate.

The percentage scale is `100 × (treatment rate / control rate − 1)`. The paper reports lifts and normalized rates. It omits absolute event counts and baseline probabilities, so percentage-point changes and absolute numbers of extra clicks cannot be recovered. The confidence limits are the authors' 95% bootstrap percentiles from 500 replicates (§4.2). Independent Poisson(1) weights for users and ads were multiplied within each pair to account for both dimensions of dependence.

## Relationship strength

`ties.csv` is a separate modeled comparison from experiment 2 (§6.3.3, p. 157, Fig. 8). For users with one eligible friend, contact share was the fraction of all comments and messages in the preceding 90 days directed to that friend or their posts. The model used the middle half of users by total communication count. It allowed nonlinear effects and interactions, with predictions evaluated at the median total count.

For each outcome, let `RR(w)` denote the predicted rate with the friend's name divided by the predicted rate with the total Page count at contact share `w`. The reported difference is `RR(0.045) − RR(0)` in ratio units. A share of 0.045 was the 90th percentile. The zero group still had a friend eligible to appear. Contact share was measured before treatment and could correlate with other traits. This comparison cannot establish what would happen if a brand built a closer relationship.

The results concern people seeing eligible Facebook ads. The experiment varied information within an ad. It did not vary exposure frequency or creator identity, elicit personal recommendations, measure trust, track sales or assign a no-ad group.

## Verification

```sh
python3 -B test_method.py
python3 -B reproduce.py
python3 -B reproduce.py --directory /path/to/pdfs
```

The first command runs offline using only Python's standard library. It checks manual transcriptions, units, bounds, treatment order and rejection of altered sources. The second downloads both PDFs listed in `sources.csv`, checks their SHA-256 hashes, extracts the specified passages with Poppler's `pdftotext` and compares each copy with all three CSVs. The third repeats that check using locally saved PDFs with the names in the manifest.

Poppler 25.04.0 can report a recovered cross-reference entry (431) on the arXiv PDF. Both files returned exit code zero and matched all recorded numbers. One confidence interval in §5.2 has the closing bracket and parenthesis reversed in both copies. The extractor accepts both punctuation orders. This verifies the published statistics. Participant logs and bootstrap replicates were unavailable, so the underlying experiment was not independently re-estimated. Only factual aggregates and verification code are included.
