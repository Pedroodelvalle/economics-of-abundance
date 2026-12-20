# Our first forecasts

Issued 20 December 2026 UTC · [Read in context](https://pedroodelvalle.github.io/economics-of-abundance/questions/#forecasts) · [Previsões em português](https://pedroodelvalle.github.io/economics-of-abundance/pt/questions/#forecasts) · [The five tests](../../hypotheses.md)

A shop can lose a customer before the buyer ever authorizes automatic payment. Advice and default rankings can move demand, even with the last click in human hands. Our most important prediction is a gap between **choosing the seller**, **choosing what to give** and **authorizing payment**. Product-level experiments can test that prediction. Published aggregates give us some earlier checks on the wider story.

This is a dated statement of our expectations. We set the rules after seeing the historical records, before the forecast periods. We have no outcomes for those periods and have conducted no new trials. Read the numbers as transparent reference forecasts. They cannot identify the effect of AI. Pedro Del Valle founded Conty, a business that works with creators. The project has a commercial interest in the distribution hypothesis.

## Five point forecasts for 2027

| Series and unit | Period | Last published input in our series | Forecast | Historical comparisons | Mean absolute miss | Repeat-last miss |
|---|---|---:|---:|---:|---:|---:|
| [Employment in services, % of global employment](../work/WDI.md) | 2027 | 50.6 | 51.0 | 28 | 0.50 | 0.89 |
| [Netflix, top 100 share of named hours, %](../netflix/) | 2027 H1 | 19.07 | 19.04 | 2 | 1.04 | 0.88 |
| [Spotify, monthly hours per active account](../spotify/) | 2027 | 24.8 | 24.7 | 3 | 0.30 | 0.30 |
| [eBay revenue per $100 GMV](../ebay/) | FY2027 | 13.94 | 13.84 | 0 | — | — |
| [eBay operating income per $100 GMV](../ebay/) | FY2027 | 2.86 | 2.87 | 0 | — | — |

**How to score.** Compute the absolute distance from each published outcome at the displayed precision, and the same distance from the last input. Smaller is better. Report every error in that row’s units (percentage points, hours or dollars per $100). No averaging across different units, no tolerance chosen after the fact. Additional directional calls are that services exceed 50% of employment and the Netflix share stays strictly below 20%. For those two calls, compare the unrounded ratios to the thresholds. Decimal places document arithmetic, not certainty. Displayed forecast precision can exceed reporting accuracy.

**Which vintage counts.** Use the first complete, definition-compatible release after the target period, through 31 December 2029 UTC. For WDI, use the first archived post-2027 WDI vintage containing 2027 that can be verified and publish the retrieval date and release ID. For Netflix use the first H1 2027 engagement workbook. For Spotify use the FY2027 20-F hours and the four contemporaneous quarter-end MAUs. For eBay take both figures and GMV in millions of dollars from the FY2027 10-K. Record hashes, source links, all inputs, amendments and revisions separately. No backfilling from later revisions to improve the original score. Missing vintages or incompatible definitions leave the affected item unresolved. Always publish the reason.

**Inputs and sensitivity.** We use only the mechanically checked [series](../series.json) available to this release. The last complete annual inputs are for 2025. Netflix ends in 2026 H1. We ignore partial 2026 quarters. These simple rules express continuity over the next two observations.

* Employment uses the last point plus twice the average annual change over five years. The calculation keeps the WDI precision until rounding. This extrapolates a recent pace in a slowly changing series. The time window spans an unusual economic recovery.
* Netflix uses the arithmetic mean of the last two matching half-years. The denominator includes only separately named entries and the numerator the largest 100 by hours. A season is an entry. Rank titles again at each date. A changing release schedule or reporting cutoff matters. This does not measure the concentration of creators.
* Spotify and both eBay measures use the mean of the last three annual **published chart values**, a way to dampen single-year movements. Use the same quarterly approximation for future Spotify hours. eBay consolidated ratios can change with the mix of businesses. In particular [eBay reports acquiring Depop in July 2026](https://investors.ebayinc.com/investor-news/press-release-details/2026/eBay-Inc--Reports-Third-Quarter-2026-Results/default.aspx). That risk is known at issue. Score the consolidated figures even if the business mix changes. These measures do not identify the price of acquiring a customer or the profit on a marginal sale.

[Historical checks](history.csv) move the cutoff forward by one period, always keeping the two-observation lead. The reference is the last visible figure. The same rounding rules apply to all three figures, half up before computing errors. Overlapping windows are dependent. Historical data use today’s revisions. These are retrospective diagnostics, with no historical model-selection holdout. Netflix loses on average even though the rule wins one comparison. For eBay four years cannot supply a three-year window plus a two-year lead. A blank comparison is not zero error. We did not estimate prediction intervals or attach probabilities of success.

## Two calls about people

These are directional judgments with thresholds we chose, not fitted statistical probabilities. We will check the **first** eligible follow-up by publication date. If two are simultaneous, take the earliest field start, then the lexicographically first permanent URL. Publish the inclusion log. Survey uncertainty still matters, even when a printed point estimate crosses a threshold.

- **Buying, through 2029.** In the next comparable [CCIA/Morning Consult survey](../ccia/) of US adults, the share comfortable with orders under standing limits will be above 39% but below 50%, and below the share comfortable with research and recommendations. Our reasoning is that avoiding a missed purchase is useful, but a mistake carries a cost. Require new fieldwork starting on or after 1 January 2027 and public results by 31 December 2029. Same sponsor and polling firm, national US adult online base, same scenarios, scales and reported weighted “very or somewhat comfortable” shares as figure 45. Use the published combined percentage, even when component rounding differs. The conjunction fails if any condition fails. This says nothing about the market share of actual automatic purchases.
- **Family in Brazil, through 2032.** At least 80% of respondents will call family very important in the first comparable Brazilian WVS round with fieldwork starting from 1 January 2027. We chose a four-in-five threshold below all five earlier observations as a test of persistence. Use the first public OWID weighted tabulation available by 31 December 2032 with the [same four-point family item, weights and denominator rules](../bonds/). Check the Brazilian field dates, not the international label. The answer says nothing directly about relationships with machines, loneliness or purchasing.

No substitution of a convenient poll, market or event. No reports or changed wording means unresolved at the cutoff. A late report can be documented as follow-up. Extinction, survival with reduced autonomy and human–machine integration have different definitions. We make no numerical claim about their odds. See the [different judgments people have given](../agency/#when-the-thesis-stops-applying).

## Reproduce or evaluate

[Locked point estimates](ledger.json) · [Code](forecast.py) · [Tests](test_forecast.py). Run from `research/` with Python 3.10+.

```sh
python3 -B -m forecasts.forecast
python3 -B -m unittest -v forecasts.test_forecast
```

The first command rebuilds the forecast from the verified series, checks the committed files without overwriting them and prints the register. The tests independently reconstruct the 33 historical comparisons and five forecasts with rational arithmetic and check missing data, future records, boundary cases and score handling. Use `score` in [forecast.py](forecast.py) after source review. Supply the target label for a numerical series, the actual field start date for a survey, the publication date, a comparability decision and the named observation(s). Score values from the original vintage and append future results in a separate release. No participant data is required.
