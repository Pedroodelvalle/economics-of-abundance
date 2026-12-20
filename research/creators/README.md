# How often do people recall a purchase after seeing a creator's post?

In July 2022, 30% of US adult social media users said they had, at least once, bought something after seeing a creator post about it. The survey measured what people recalled about the order of events. It leaves open whether those purchases would have happened anyway.

## Source and method

Pew Research Center, [American Trends Panel, Wave 111, questionnaire and methods](https://www.pewresearch.org/wp-content/uploads/2022/11/online-shopping-methodology-topline.pdf#page=11), fieldwork July 5–17, 2022. Pew's [report of November 21, 2022](https://www.pewresearch.org/short-reads/2022/11/21/for-shopping-phones-are-common-and-influencers-have-become-a-factor-especially-for-young-adults/) independently displays the headline percentages from the same survey.

The probability-based survey used the American Trends Panel supplemented by an Ipsos KnowledgePanel oversample. Its target population was noninstitutionalized US adults. Pew weighted the responses. Of 6,034 respondents, 5,892 internet users were asked about social media use. The three items below were asked only of the 4,628 social media users (SNSUSE=1). These are unweighted respondent counts. Do not multiply them by weighted shares to infer response counts. Pew's [p. 6](https://www.pewresearch.org/wp-content/uploads/2022/11/online-shopping-methodology-topline.pdf#page=6) gives a ±2.0 percentage-point margin of error at 95% confidence for the full survey. This document does not give a margin for these 4,628 respondents, so none is imputed.

Each CSV row is one weighted response share from [p. 11](https://www.pewresearch.org/wp-content/uploads/2022/11/online-shopping-methodology-topline.pdf#page=11). All three questions have the same eligible group. They are not sequential stages in a purchase process.

- ONLSHOP3 measures following any influencer or creator on social media.
- ONLSHOP4 measures recalling ever having bought an item after seeing it in a creator's social post.
- ONLSHOP5 measures self-assessed impact on purchasing decisions.

Shares are rounded by Pew. Each question has a separate nonresponse category reported as less than 0.5%. The repeated no_answer_lt_pct value records the strict upper bound, not an additional response share. No cross-tabulation or combined score is implied. The survey captures no transaction value, verification of orders, repeated partnership, reason for the purchase, trust in a specific person, AI delegation, or causal effect of a creator post.

## Verification

    curl -fLsS https://www.pewresearch.org/wp-content/uploads/2022/11/online-shopping-methodology-topline.pdf -o /tmp/pew-shopping.pdf
    python3 verify.py /tmp/pew-shopping.pdf

Use Python 3.10+ and Poppler. Tests verify SHA-256 and compare item IDs, respondent bases, response categories, percentages and nonresponse notation against the public PDF. Without the PDF, only local consistency checks run. The source is Pew's published cross-sectional summary. We did not reweight microdata.
