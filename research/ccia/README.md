# How much control would people give a shopping assistant?

In one US survey, 56% were comfortable with AI researching and recommending items while the shopper chose and placed the order. That share was 48% for a cart the shopper would review and submit, 46% for an order the AI would place after the shopper approved it, and 39% for orders within limits set ahead of time without individual approval.

The last scenario still gives the shopper control over the rules. The published wording is “AI places orders under rules or limits I set, without asking me to approve each order.” The item asks about placing orders. It does not establish authorization for unlimited purchases or independent access to a payment account.

Two further figures from the same survey address [the store, the product and the payment channel](choice.md). Their base is 1,323 people who used AI while shopping. They have a separate data table and verification notes.

## Three measures for all US adults

Trevor Wagener, CCIA Research Center, [2026 SPICE Report](https://ccianet.org/research/reports/generative-artificial-intelligence-survey-of-product-impact-in-the-connected-economy/), November 2026. We use only the [September shopping survey, p. 49](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=49). The Computer & Communications Industry Association is an industry association. Its research center designed the survey and Morning Consult conducted it online from September 17 to 20, 2026. All three extracts use the same 2,252 US adults aged 18 or older. The survey included a section about apparel, accessories and sports goods. The experience item explicitly covered any product.

| File | Public source | Interpretation |
|---|---|---|
| comfort.csv | [Figure 45, pp. 54–55](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=55) | Four separately rated scenarios. Comfortable means very or somewhat comfortable. Research and recommendation were combined into one scenario. |
| experience.csv | [Figure 41, pp. 51–52](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=52) | One self-reported response per adult. People chose the first applicable statement. The row number records chart order, which need not be questionnaire order. |
| attitudes.csv | [Figure 46, pp. 55–56](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=56) | Five separately rated statements. The first measures whether people trust AI product suggestions at least as much as suggestions from friends or family. It includes ties. |

Each percentage is weighted and refers to all adults in this survey. The item codes paraphrase the displayed text. See the linked figures for original labels and response scales. The publication contains the scenario and response wording. We could not verify a separate verbatim questionnaire, item order, respondent microdata or full weighting tables.

## How to read the results

- In the experience question, 13% selected a past automatic purchase under preset limits, 11% a purchase after approving an order and 17% assistance short of a purchase. The six responses are exclusive. They cannot tell us how many people ever used multiple features. These are recollections without transaction records. The report itself flags sensitivity to wording on p. 51.
- In the attitudes question, 48% agreed that their trust in AI recommendations was at least as high as in recommendations from friends or family. The comparison concerns reported trust. It tells us neither who selected the product nor whose advice determined a sale.
- The four comfort ratings are separate marginals. They do not describe sequential drop-off, a conversion funnel, or the proportion who would surrender all control. Responses may overlap. No cross-tabulation shows whether the people comfortable with a feature actually used it. Do not subtract a reported purchase share from a comfort share to infer a group of prospective adopters.
- The [methods on p. 65](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=65) describe demographic post-stratification. Morning Consult reports a margin of ±2 percentage points for each full adult sample. The note does not specify a confidence level for the figure or provide paired-response covariance. We report no tests comparing scenarios. Coverage, recall and framing can introduce further error.

## Data conventions and verification

The published totals are calculated before rounding. Use the final column of each five-category table. For example, the two displayed comfort components in the preset-limits scenario are 17% and 21%. The published total is 39%. In the trust item, 20% and 27% accompany a published total of 48%. The six exclusive responses in Figure 41 sum to 101% after rounding. All source percentages are retained. No denominator was converted into counts. “Unsure” includes no opinion where applicable.

The three full-sample charts are raster images. We read their printed labels and cross-checked the published narrative. The CSVs preserve all responses, including unsure. For these three figures the checker compares the 60 numeric entries with independent fixtures and uses the original bars as a second check. For the PDF audit, it verifies the SHA-256 in source.json and reads the embedded image streams in the exact report. A horizontal scan above each bar's labels measures solid color runs. Segment boundaries use the midpoint of separators. The check allows half a percentage point for whole-number rounding and two image pixels for the plotted edges. These geometric measurements only check the printed values. No estimates in the CSVs were computed from pixel widths.

Run with Python 3.10+ from this directory, with no third-party dependencies.

    python3 verify.py
    python3 verify.py --download

The first command validates local identities, values, rounding and rejection of altered bases, categories or percentages. It marks the PDF test skipped. The second also downloads the original into memory and runs the chart checks. For a previously downloaded report, use a file path in place of --download. A different file fingerprint fails closed for manual review.
