# When a trader's costs fall, how much reaches buyers?

In 60 rural maize markets in western Kenya, buyers received **22.4% of a temporary reduction in traders' marginal costs** through lower effective prices. The standard error was 4.34 percentage points. For each shilling of subsidy per kilogram sold, the estimated price reduction was 0.224 shillings per kilogram.

What happened to the rest? The experiment also found that more kilograms changed hands. A price response alone cannot tell us how much traders earned after changes in sales, sourcing costs and other expenses. It would be misleading to assign the entire residual to profit.

For the website we use all three price coefficients in Table 1 and show approximate, pointwise 95% intervals. We use 100 × (estimate ± 1.96 × reported standard error), rounded half up to one decimal. The first row pools both levels and the other two estimate them separately. They concern the same 1,860 trader–market–week observations. We make no test of a difference between subsidy levels.

## The intervention

Lauren Falcao Bergquist and Michael Dinerstein, [Competition and Entry in Agricultural Markets: Experimental Evidence from Kenya](https://doi.org/10.1257/aer.20171397), American Economic Review 110(12), 3705–3747, December 2020. The [AEA registry](https://www.socialscienceregistry.org/trials/682) lists prices and quantities as primary outcomes. Its March 10, 2016 version specifies March 14 to July 1, 2016 as the intervention window.

Every market cycled through three four-week blocks in randomized order. One provided a per-unit subsidy to all traders, one encouraged entry by outside traders and one served as the control. The cost and entry treatments occurred in different blocks. The study cannot estimate whether the same cost cut would have passed through differently under subsidized entry.

Of the 60 markets, 45 were assigned 200 Kenyan shillings (KES) per 90 kg bag and 15 were assigned KES 400 per bag. Partial bags qualified pro rata. Eligible cash sales were capped at 75 bags, a binding limit for 1.5% of traders. See [design, pp. 3715–3717](https://www.povertyactionlab.org/sites/default/files/research-paper/6372_Competition-%26amp%3B-Entry-in-Ag-Mkts_Kenya_Dec2020.pdf#page=11).

## What the estimates measure

| Outcome | Estimate | Standard error | Observations |
| --- | ---: | ---: | ---: |
| Overall price pass-through | 22.4% | 4.34 pp | 1,860 |
| Lower subsidy | 21.9% | 5.38 pp | 1,860 |
| Higher subsidy | 22.8% | 6.18 pp | 1,860 |
| Excluding large markets | 23.1% | 5.17 pp | 1,255 |
| Excluding two large markets near other study markets on the same day | 23.2% | 4.65 pp | 1,743 |

The [price regressions, pp. 3719–3721](https://www.povertyactionlab.org/sites/default/files/research-paper/6372_Competition-%26amp%3B-Entry-in-Ag-Mkts_Kenya_Dec2020.pdf#page=15) use quantity-weighted prices per trader, market and week, including discounts, extra maize and bundled services. Buyers include households and retailers. Market and week fixed effects, inverse trader-count weights and market-by-block clustered standard errors follow the authors. The low and high slopes share a single regression. Repeated sample sizes refer to the same observations. The [appendix, Table H.4](https://www.aeaweb.org/content/file?id=13465#page=28) checks overlapping subsets. Similar slopes do not establish equality. The number of incumbent traders was not randomly assigned.

[Table 3, p. 3730](https://www.povertyactionlab.org/sites/default/files/research-paper/6372_Competition-%26amp%3B-Entry-in-Ag-Mkts_Kenya_Dec2020.pdf#page=26) reports 454 market-week observations. For a cost cut scaled to KES 1 per kg, the authors estimate 11.05 additional transactions (SE 1.9083) and 845.6 additional kilograms sold (SE 163.5) per weekly market day. The change in average transaction size was −3.143 kg (SE 4.111). Some activity may have moved across markets. These estimates do not identify additional regional consumption. The table reports 454 observations against 480 possible market-weeks from 60 markets and two four-week blocks. We retain the published sample size and make no imputation.

[Table 5, pp. 3737–3738](https://www.povertyactionlab.org/sites/default/files/research-paper/6372_Competition-%26amp%3B-Entry-in-Ag-Mkts_Kenya_Dec2020.pdf#page=34) compares the separate entry intervention with control. Offers increased the number of eligible entrants present by 0.636 (SE 0.0601). The average price effect of offering entry support was −0.180 KES/kg (SE 0.106). The estimate per induced entrant was −0.283 KES/kg (SE 0.160, reported p = 0.077). The latter uses the offer as an instrument and requires its effect on price to operate through entry. These estimates leave room for a small price effect. No row measures the share of AI productivity gains captured by a platform. The setting is a temporary sales subsidy in a particular physical market.

## Reproduction

The estimator in the paper uses a signed change in cost. The published offer levels are per bag. The per-kg changes are −200/90 or −400/90 KES, as confirmed in the appendix. The [article copy from CEPR](https://cepr.org/system/files/publication-files/JA%203854.pdf) has one extra cover page.

- **estimates.csv** preserves printed regression coefficients, standard errors, outcome means and sample sizes. The mean is for the estimation sample. Price pass-through and its standard error are multiplied by 100 for display. The latter is in percentage points. Quantity effects reverse the sign to describe a cost cut, leaving the standard errors unchanged. Entry coefficients keep the paper's signs and units.
- **source.json** identifies the paper, [archived data and code](https://doi.org/10.3886/E119743V1), registry and PDFs. The archive requires sign-in and terms. We checked the published estimates and their interpretation. We did not rerun the regressions or reproduce the paper's structural estimates of profits and welfare.
- **verify.py** checks the CSV, unit conversions, sample counts and the ratio of the entry price effect to the first-stage effect. It checks that the reported first-stage F statistic is possible given rounding of the coefficient and its standard error. Tests reject sign, scale, sample, source and intervention substitutions.

Run from this directory with Python 3.10+. The offline check uses the standard library. Source checks additionally require Poppler's pdftotext.

    python3 verify.py
    python3 verify.py --download
    python3 verify.py article.pdf second-copy.pdf appendix.pdf registry.html

Offline mode marks the original-document test skipped. The other modes check both copies of the published tables and the appendix against SHA-256 fingerprints before text extraction. Appendix Tables H.3 and H.4 reproduce the main coefficient, standard error, outcome mean and sample size. The registry check hashes the selected, whitespace-normalized design and date fields. These are cross-checks of a single study.
