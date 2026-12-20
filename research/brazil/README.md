# Would a shopper let an AI agent place an order alone?

**Brazil, March 2026.** In a survey of 2,273 consumers in Brazil, the weighted share selecting **Never** when asked about the maximum purchase an agent could complete unsupervised was **32%**. It is a stated response to a survey question. The researchers asked about a spending ceiling. The figure does not report a particular product, actual purchases or acceptance of an agent’s recommendations.

**Português.** Em março de 2026, uma pesquisa ouviu 2.273 consumidores no Brasil. Ao indicar até quanto deixariam um agente de IA comprar sem supervisão, 32% responderam “nunca”. O percentual é ponderado. A pergunta mede disposição declarada.

## Source and commercial interest

[PYMNTS Intelligence, 2026 Global Digital Shopping Index, Brazil Playbook, August 2026](https://www.pymnts.com/report/playbook/global-digital-shopping-index-new-brazilian-shopper/). The study was produced in collaboration with Visa Acceptance Solutions, a commercial payments provider. The publication acknowledges Visa’s support and describes PYMNTS Intelligence as retaining editorial and analytical control. The public material does not specify funding amounts. The survey was fielded in March. August is the publication month.

* [Figure 11, printed p. 34, PDF page 18](https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf#page=18) measures the maximum value at which Brazilian shoppers would allow unsupervised checkout by an agent. The refusal option is labeled “Never”. Its bar shows 32% and the source note specifies 2,273 complete Brazilian consumer responses. The description here paraphrases the chart caption. We could not verify the exact Portuguese questionnaire or its response order.
* [Printed p. 35](https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf#page=18) repeats that result. [Printed p. 31](https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf#page=16) also states the Brazilian value beside one for the United States. These are multiple presentations of the same observation.
* [Methodology, PDF page 23](https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf#page=23) says country samples are weighted to their national adult populations. The report does not provide individual responses, weights, recruitment, an effective sample size, item-specific response rates or enough information to calculate design-based uncertainty. Treat this as descriptive survey evidence. It does not license a population confidence interval or a causal claim.

## What we verified

`brazil.csv` contains one attributed numerical finding. We reproduced extraction from the primary report. We could not independently reconstruct the original weighting from respondent data. No figure, full report or respondent file is distributed. The publisher reserves reproduction rights in its document.

The PDF SHA-256 is `766d71cf6b3d5fc19111160c69ef8f2f3517f93509f34d9e8268d782c47b2de8`. The CSV SHA-256 is `a27ad8166138faf43125f90176b1168e830ad79442ac9d6e893a3751b319d88e`. Verified December 20, 2026 UTC.

The online check downloads the public PDF, verifies its hash and reads only the fixed edition's text streams for printed pages 30–31, 34–35 and methodology. It matches chart labels to percentages by horizontal position, then independently checks the nearest percentage above “Never”. It verifies the survey base, date, weighting statement, collaboration and both textual repetitions. A manual read of the rendered chart and a second text extraction using Poppler confirmed the result. A revised PDF must be reviewed separately.

Run with Python 3.9+ and its standard library. The first two commands are offline. The last runs the complete check against the publisher.

```sh
python3 -B brazil.py
python3 -B -m unittest -v test_brazil
CHECK_BRAZIL_SOURCE=1 python3 -B -m unittest -v test_brazil
```

## Exclusions

* The seven rounded percentages in Figure 11 sum to 101%. A 32% refusal share does not justify inferring an exact respondent count, an exact complementary rate or authorization to spend without conditions. No estimate for any other answer is inferred.
* Figure 10 on [printed p. 33](https://www.pymnts.com/wp-content/uploads/2026/08/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Brazil-Edition-August-2026.pdf#page=17) gives a base of 1,046 for a cancellation-window scenario also presented in Figure 9 above a different base of 2,273. We excluded that claim. Figure 11 identifies its own Brazilian base unambiguously.
* The study's three-market sample size is given as 5,241 in the country edition and [July study](https://www.pymnts.com/wp-content/uploads/2026/07/PYMNTS-Intelligence-Global-Digital-Shopping-Index-Agentic-Deep-Dive-July-2026.pdf#page=34), versus 5,841 in the [June overview](https://www.pymnts.com/wp-content/uploads/2026/06/PYMNTS-Intelligence-Global-Digital-Shopping-Index-June-2026.pdf#page=2). We do not use a pooled denominator. The country report and its landing page both give the Brazilian base as 2,273.
* Preferences for selecting a payment method, interest in comparing prices, an intention to use an agent in the future and a purchase made without prior approval are all different questions. They have no role in this result.
