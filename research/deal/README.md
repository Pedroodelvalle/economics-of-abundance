# Can agents negotiate trades that people act on?

In December 2025, 69 volunteers in Anthropic's San Francisco office gave AI agents a list of things they wanted to sell and described what they might buy. Their agents found matches and negotiated prices without asking for approval on each deal. The researchers report that people exchanged goods and received gift cards whose balances reflected their trades.

This is a small feasibility demonstration. The number of employees offered a place is unknown. Everyone who joined used an agent. There is no way to estimate what fraction of shoppers would delegate a purchase given a choice.

## What was delegated

Kevin K. Troy, Dylan Shields, Keir Bradwell and Peter McCrory published [Project Deal](https://www.anthropic.com/features/project-deal) on April 24, 2026. Anthropic developed the models, ran the market and employed the volunteers. This company report has an accompanying statistical appendix. We found no public item-level ledger.

- **Before trading** — Participants identified items for sale, price expectations, buying interests and negotiation instructions. These informed individual prompts. Inventory was specified in advance. The report does not establish that buyers approved exact products in advance or that every stated price was enforced as a hard limit. See the [setup on pp. 2–3](https://assets.claude.com/85767420dd844c74fbbaaeb929ee9a399a9691bb.pdf#page=3).
- **During trading** — Agents on both sides could identify matches, make offers, counter and agree. No real-time human sign-off was required. The participant's own payment account was outside the experiment.
- **After trading** — Only run A determined the exchanges. Participants learned which run counted after the survey stage. Each gift card covered $100 in experimental credit plus agreed sales less purchases. The authors describe physical exchanges. They give no explicit rule about withdrawal or veto after agreement and no count of deliveries, cancellations, refunds or unique buyers. We cannot establish irrevocability or confirm that every exchange was carried out. See the [report, p. 4](https://assets.claude.com/85767420dd844c74fbbaaeb929ee9a399a9691bb.pdf#page=4) and [appendix, sections A.2–A.3](https://assets.claude.com/4b2ea7c1347e27c4e1c7a7704bb633bd176e47f6.pdf#page=1).

## Reading the data

The four simultaneous markets ran for about a week. The same 69 people listed the same 575 items in each one. The **exchange** row in market.csv is the only row with real consequences. The three **simulation** rows document the design. Seeing a run on the company Slack did not determine whether it counted. Assignment to the two models in runs B and C was randomized with equal probability.

| Run | Models | Visible to colleagues | Used for exchanges |
| --- | --- | --- | --- |
| A | Claude Opus 4.5 | Yes | Yes |
| B | Claude Opus 4.5 or Haiku 4.5 | Yes | No |
| C | Claude Opus 4.5 or Haiku 4.5 | No | No |
| D | Claude Opus 4.5 | No | No |

[Appendix Table 3, p. 2](https://assets.claude.com/4b2ea7c1347e27c4e1c7a7704bb633bd176e47f6.pdf#page=2) classifies **206 of 575 listed items** as sold in run A, or 35.8%. It gives an aggregate agreed value of $4,010. These are item records and their reported value. The market included free offers. The report separately counts **186 deals** and supplies no mapping from deals to items. We retain the appendix's item counts and do not assume why the units differ. Neither number gives a count of people, completed deliveries or individual payments.

The sale rate uses items offered as the denominator. The mean price is conditional on an item being classified as sold. Avoid interpreting an item share as adoption, combining real and simulated values as spending, or using these runs to estimate the effect of delegating versus shopping oneself.

## Verification

The source.json manifest includes original URLs and SHA-256 fingerprints. Null fields mark unknown quantities. Only the aggregate extract is distributed.

Run from this directory with Python 3.10+ and no additional packages.

    python3 verify.py
    python3 verify.py --download
    python3 verify.py /path/to/report.pdf /path/to/appendix.pdf

The first command checks the extract offline and skips the source test. The other commands validate the two PDF fingerprints, read the report's embedded text on pp. 2–4 and extract the appendix tables on pp. 1–2. The parser expects those exact files and fails closed on a different release. Mutations test common errors including using the deal count in place of the item count, pooling inventories, treating a simulation as real, and inventing a delivery count or veto rule.

For each row the checker divides items classified as sold by listings, multiplies by 100 and rounds half up to one decimal place. It also checks the table's combined totals purely for transcription. Price means appear at cent precision and totals at dollar precision. If both were rounded to nearest, the absolute difference between the displayed total and the sold count times the displayed mean can be at most $0.50 plus $0.005 per sold item. In run A that difference is $1.24, within the $1.53 tolerance. The check can flag incompatible figures. Independent reconstruction would require the original price and settlement records.
