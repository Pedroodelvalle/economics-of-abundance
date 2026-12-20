# Did AI change the store or the product?

[Read the note](../agency/choice.md) · [Leia em português](../agency/choice.pt-BR.md) · [Source record](source.json) · [Data](influence.csv) · [Cross-check](checkout.csv) · [Tests](verify.py)

## Finding

The [2026 SPICE Report, figure 43](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=53) describes 1,323 US adults who had used an AI tool while shopping. They reported on their most recent such occasion. The report groups three responses as influence. It gives **56% for the retailer and 59% for the brand or product**. Under the narrower question of switching to a familiar option, the order reverses. No estimate of uncertainty for the comparison is available.

| Response | Retailer (%) | Brand or product (%) |
|---|---:|---:|
| What I would have chosen anyway | 28 | 24 |
| Changed my plan, chose a familiar alternative | 25 | 23 |
| Had no plan, chose a familiar option with help | 19 | 23 |
| Bought from a retailer or brand for the first time | 12 | 13 |
| Did not buy | 8 | 8 |
| Unsure | 8 | 9 |

We retained the complete base in each column. For the published definition the three rows give 25 + 19 + 12 = 56 and 23 + 23 + 13 = 59. The narrow definition uses the second row only. The printed groups are mutually exclusive **within** each column. They refer to the same survey subgroup. We do not have the paired responses across columns. Neither the number who changed both decisions nor a paired significance test can be recovered from these margins. The narrow comparison was chosen after reading the chart. It is a sensitivity check.

This cuts against a general claim that AI matters more for finding a store. It does not settle the prediction about delegating a personal gift. The retailer and the brand may be the same firm. A response may reflect a suggestion that a buyer considered and accepted. There is no random comparison with an unaided purchase, access to transaction logs, gift-specific result or measurement of authorization. An assisted decision could have been entirely voluntary.

## Which questions can be compared?

CCIA Research Center, a technology industry association, commissioned the online survey from Morning Consult on 17–20 September 2026. The report has a full sample of 2,252 US adults. [Its methods](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=65) describe weighting. Do not apply the overall reported margin of error to this subgroup or the difference between the columns.

There are two separate values of 56% in this survey. One concerns the influence of AI on the retailer **among people who used AI while shopping**. The other concerns [comfort receiving suggestions](README.md) **among all respondents**. They are different measurements.

[Figure 44](https://ccianet.org/wp-content/uploads/securepdfs/2026/11/2026-SPICE-Report_Final.pdf#page=54) uses the same subgroup size. It asks where the last transaction finished. It shows 11% reporting no purchase, whereas both questions in figure 43 show 8%. The wording differs. We cannot explain the discrepancy from the report. We preserve all six responses in [checkout.csv](checkout.csv), leave the denominators unchanged and do not estimate conversion. The 16% who reported completing a purchase within an AI tool cannot be classified as granting it permission to buy autonomously.

## Verification

We read both complete pages and the extracted images. For figure 43 we checked the row labels, bases and two summary labels, then compared with the accompanying text on pp. 52–53. For figure 44 we checked the six rows against the text on p. 53. The chart headings and notes govern when the prose is less specific.

From the repository root run `python3 -B research/ccia/verify.py --download`. The check requires the exact published file by SHA-256. It compares 18 transcribed bar labels with separate fixtures and inspects the bar heights embedded in PDF image objects 264 and 269. Each chart is 1,500 by 720 pixels. Blue and orange runs must reach zero. The distance between the zero and 30% marks is 305 and 331 pixels respectively. We allow half a percentage point for rounding and two raster pixels. These measurements only check the printed labels. No observation is estimated from pixels. The [release tests](../test_release.py) verify the denominator and each summary used in the [bilingual note](../agency/test_edition.py).
