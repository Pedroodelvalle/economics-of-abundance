# Who decides what we buy?

[Research note](choice.md) · [Texto em português](choice.pt-BR.md) · [Test design and estimands](protocol.md) · [Open question 03](../../hypotheses.md#agents)

Version 0.4, 20 December 2026. A critical selection of evidence for the project’s distribution hypothesis. This is an exploratory reading, without peer review or a claim of systematic coverage. We asked which steps people delegate, how well a model represents them, what social motives could survive automation and when the underlying assumption of human demand might fail.

[Version 0.3](https://github.com/Pedroodelvalle/economics-of-abundance/tree/080c517fc80d29362b43fddfca7f9f5fa06aab1e/research/agency) · Version 0.4 adds a [direct comparison of store and product influence](../ccia/choice.md) that challenges the broader interpretation. We keep the existing predictions about personal gifts unchanged.

[Version 0.2](https://github.com/Pedroodelvalle/economics-of-abundance/tree/d6c68e2b9d7536283a3a04728d4b0a7e8cca545e/research/agency) · Version 0.3 adds the [Brazilian questionnaires](../bonds/), [time pressure and scarcity](../urgency/), revised Brazilian prose and [predictions to check](../forecasts/). The first questionnaire combines friends with acquaintances. We begin the friends comparison in 1997.

[Version 0.1](https://github.com/Pedroodelvalle/economics-of-abundance/tree/d40490015630dd7eb2f0d68e548a69c7b6350d9f/research/agency) · Version 0.2 added a real trading pilot, two tests of preference matching, the recipient’s view of AI assistance and two panels on all-cause extinction. We retained the first food-choice example below and now lead with a comparison anyone can repeat.

## Trace a claim

| Question | Observation | What we checked | What remains unknown |
|---|---|---|---|
| Would people delegate a purchase? | [US adults, September 2026](../ccia/) | All printed cells in three figures, the group definitions and rounding. Separate comfort from reported use and trust. | Transaction history, individual overlap and unrestricted authorization. |
| Where did the buyer report a change? | [Retailer and product](../ccia/choice.md) | Both published totals, 18 bar labels and the difference in reported nonpurchase across two survey questions. | Whether the buyer surrendered a decision, whether this was a gift and the joint responses. |
| Does urgency change delegation? | [US shopping scenarios](../urgency/) | Both thresholds for choosing automation, printed tests and feasibility of the implied cells. | Real orders, a fully voluntary choice and the effect of timing alone. |
| What persists? | [World Values Survey, Brazil](../bonds/) | Five questionnaires and both OWID exports, plus four WVS country reports. | Whether reported importance describes a durable need or an actual relationship. |
| Is refusal an option? | [Brazilian consumers, March 2026](../brazil/) | The “never” option, the question described in the caption and the full reported base. | Exact Portuguese wording, individual weights and subsequent purchases. |
| Can agents already settle on trades? | [Project Deal](../deal/) | Participant instructions, the consequential run and simulated markets in the company report. | The number invited, veto rights, a transaction ledger and verified deliveries. |
| Would a profile beat a simple guess? | [Product choices](../twins/) | Nine menus, 501 participants, the authors’ predicted choices and independent comparisons with peers. | Unprompted choices in stores, welfare and repeatability. |
| Would the agent pick my product? | [Califano & Caracciolo (2026)](https://doi.org/10.1016/j.foodqual.2026.105930) | Matched tasks and the reported endpoints in §3.1, documented below. | An individual’s willingness to delegate or keep the choice. |
| Can a seller influence a buyer through the assistant? | [Book selection](../salvi/) | Both relevant contrasts, five model strata, arithmetic and source tables from a preregistered preprint. | Own-money sales, individual data and long-term effects. |
| Is outside advice welcome for a gift? | [UK gift studies](../gifts/) | All five pairs of published descriptive means, dispersions and sample flows. | Behavior at checkout and recipient satisfaction. |
| Does authorship matter to a recipient? | [Feeling heard](../heard/) | Six ratings per person and all four combinations of true and attributed authorship. | Lasting effects in a close relationship. |
| Which relationships come to mind? | [Pew’s open responses](../ties/) | Two full topic tables and the rankings across 19 topics, with the Italian tie at published precision. | The value of relationships over centuries or in every society. |
| Do people pay for a visible distinction? | [Indonesian credit cards](../status/) | Replication of acceptance shares, effects and uncertainty from the public experiment files. | Which motive drove each decision. The bank’s transaction logs are private. |
| Can other people’s adoption increase the value of AI? | [Parents’ choices](../peer-ai/) | Five experiments, including two independent-arm comparisons. We recalculated values and contrasts. | Actual purchases and sustained use by teenagers. |
| Are people still driving consumption? | [World expenditure](../consumption/) | Two World Bank exports of the same aggregates, 55 common years. | Who initiated, ranked or vetoed a purchase. |
| How likely did people consider extinction itself? | [Two US panels](../extinction/) | Recomputed quartiles from both sets of responses. All causes, 100 years starting in each survey year. | The physical risk and what fraction is attributable to AI. |
| How might we lose control? | [XPT](../xpt/) and [2023 ESPAI](../grace/) | Event definitions, samples, individual probability judgments, middle ranks and spread. | The chance of literal extinction alone or of humanity surviving with little power. |

These observations have different units, incentives, populations and time horizons. Reading them together suggests hypotheses. We calculate no combined willingness score, conversion rate or probability of human survival.

## Preference matching

Our [reanalysis of Peng and colleagues](../twins/) asks two questions. How often would the most popular product among everyone else have matched the person? How often would a prediction for a different person on the same menu have matched? Each comparison excludes the participant’s own vote or prediction. Neither was preregistered. The model has a small descriptive lead over popularity in the binary choice and falls behind on both three-item tasks. The peer benchmarks use knowledge a seller might lack before launch. We cannot use their results to predict spending.

### A separate food-choice comparison

Califano and Caracciolo, *Food Quality and Preference*, 142, 105930. [Journal record](https://doi.org/10.1016/j.foodqual.2026.105930) · [Naples repository](https://www.iris.unina.it/handle/11588/1047011) · [Full article, §§2.1, 2.2, 3.1 and Figure 2](https://www.researchgate.net/publication/403487937_Do_large_language_models_shop_like_people_Comparing_GPT_and_human_food_choices_using_discrete_choice_experiments) · [Author’s summary](https://www.agecon.org/fc/research/do-large-language-models-shop-like-people/).

The authors replayed repeated discrete choices with GPT-4.1-nano-2025-04-14 at temperature 0.5. The original studies enrolled 296 UK consumers for chocolate, 868 Italian consumers for tomato sauce and 721 Italian consumers for fresh tomatoes. Each faced three or four tasks, including the possibility of opting out. The model saw the same sequence with or without a profile. Section 3.1 reports **35%** in the uninformed fresh-tomato condition and **54%** in the informed sauce condition as the endpoints of the observed range. Uniform random-choice reference rates differ across those tasks (25% and about 33%). The later comparison of models with a group’s modal choice has a different denominator.

Both percentages are published descriptive results checked against the full text. The raw choices depend on author access. We did not recreate responses, calculate an average, plot an accuracy series, infer a gain from profiling, or describe that range as a confidence interval. New models, an actual buyer’s written instructions, messier catalogs or a repeated relationship could produce different results. Treat this as a narrow test of agreement. The [proposed field study](protocol.md) adds self-consistency, permission and independent outcomes.

## Competing interpretations

- [Smith, *The Theory of Moral Sentiments*, III.2](https://www.adamsmithworks.org/documents/tms-reading-guide-part-iii-section-i) distinguishes receiving approval from deserving it. [Veblen, *The Theory of the Leisure Class*, chapters II and IV](https://www.gutenberg.org/files/833/833-h/833-h.htm) develops the positional interpretation. A status motive predicts a larger effect where distinctions can be recognized. A private preference for design could survive anonymity.
- [Baumeister & Leary (1995)](https://doi.org/10.1037/0033-2909.117.3.497) review attachment as a basic motivation. [Ryan & Deci (2000)](https://selfdeterminationtheory.org/SDT/documents/2000_RyanDeci_SDT.pdf) distinguish autonomy, competence and relatedness. Delegation could support all three if it frees time for others and helps express a choice. It could also remove a valued sign of personal effort. To distinguish these accounts, vary who knows about assistance and measure appreciation separately from fit.
- Persistent social needs could increase reliance on AI if peers adopt or the tool can find a rare gift. They provide no logical guarantee that relationships retain a price premium, that a particular distributor keeps its margins or that a buyer can exercise authority. Historical accounts are theories, with no longitudinal proof of immutable preferences here.

## Scope of the forecast comparisons

The [US panels](../extinction/) asked how likely permanent human extinction from any cause was over the next 100 years. They specified that no human would ever live again. We report these judgments separately from the two AI-specific sources below. The archived methods describe an unresolved recruitment count and a secondary tabulation we withheld.

The XPT question includes near-extinction and a causal link to AI by the end of 2100. The author survey combines extinction and comparably severe permanent disempowerment. Its horizons are listed for each wording. Its sample is selected by publication and response, while tournament participants were recruited differently. These are elicited beliefs. We neither assign probabilities to the scenarios in the note nor infer a chance of extinction from shopping behavior.

[Recorded rank endpoints](ranks.csv) allow independent offline interpolation of each 25th, 50th and 75th percentile. For n valid judgments in a group, sort their percentages and index from zero. For probability p use index (n − 1)p. The two inputs are the floor and ceiling observations. Interpolate linearly by the fractional part. With an integer index both values are identical. The [calculation](spread.py) uses decimal arithmetic. [Tests](test_spread.py) refetch the pinned data, reconstruct those ranks, compare all quartiles with Python’s inclusive quantiles and check the reported ESPAI interquartile widths. These intervals describe the middle halves of respondents’ beliefs. They give no confidence limits on event risk or on the median. The confidence bounds in the journal’s XPT replication table concern a different statistic.

The [2024 ESPAI report, §3.9](https://aiimpacts.org/wp-content/uploads/2026/09/ESPAI2024.pdf#page=22) also discusses a pooled result across question versions. We keep the 2023 verifiable item-level series separate. [Good Judgment’s 2070 question 5](https://goodjudgment.io/AI/Superforecasting_Power-Seeking_AI_I_main_project.pdf#page=23) uses conditional assumptions and does not require continued human survival. Neither supplies the missing joint probability.

## When the thesis stops applying

At any stated horizon, consider species survival first. Conditional on survival, ask how much goal-setting and enforceable authority people retain. Human–machine integration can occur at different levels of control. A new interface need not imply a change of principal. For example, [Card et al. (2024)](https://doi.org/10.1056/NEJMoa2314132) describe communication by one participant using a speech neuroprosthesis. This offers no estimate of future integration or continuous human control.

| Situation | Implication for distribution | Evidence to seek |
|---|---|---|
| Human goals, reversible delegation | An agent can improve bargaining and expose obscure sellers. | Veto success, ability to inspect alternatives, portability and seller entry. |
| Tighter integration | The same technology might increase personal autonomy or increase dependence on the operator. | Who owns the account, sets updates, can refuse an instruction or leave without losing essential functions? |
| Unequal or diminished authority with survival | A small set of providers or institutions might capture access to demand. | Whether reordering choices, portability or disabling sponsored substitutions remains possible across income groups and jurisdictions. |
| Human extinction | Human final demand and the value of reaching human buyers cease to be the objects of this study. | Distinguish literal extinction from the operational near-extinction threshold in a forecast. |

[Gradual Disempowerment](https://arxiv.org/abs/2501.16946) develops an institutional pathway as a hypothesis. The [International AI Safety Report 2026, pp. 77–78](https://internationalaisafetyreport.org/sites/default/files/2026-02/international-ai-safety-report-2026.pdf#page=77) considers loss of control and the range of expert views. Control can vary across people and over time. Survival, permanent autonomous control, assisted agency and an unequal society are not four mutually exclusive events. A probability for one cannot yield the others by subtraction.

## What we left out

[Project Swap](https://www.anthropic.com/research/project-swap) involved actual book exchanges. We could not reproduce the denominator for the pairwise agreement score from the sample sizes and list lengths in footnotes 2 and 4 and the [appendix, section E](https://assets.claude.com/7dcd7d8de6e132048f391f5201439c5e11b9fb2c.pdf#page=10). The ordering exercise included books selected by the market and a trading rule. It cannot tell us how many people would authorize a purchase from their own accounts.

Research on [electricity switching](https://doi.org/10.1016/j.enpol.2022.112855) and [paid investment decisions](https://www.felixholzmeister.com/resources/articles/holzmeister_etal_2023.pdf) helps define alternatives. We have no comparable open count of eligible shoppers who could delegate both product selection and spending to a generative AI assistant. We excluded both from the indicators.

## Verification

From the repository root, run `python3 -B research/verify.py` or use the [full source audit](../README.md#reproduce-this-release). The [edition checks](test_edition.py) compare the numerical sequence and links in both languages with the reviewed release. They catch drift in transcription. They cannot turn an author-reported figure into a replicated estimate. The [design tests](test_estimands.py) have synthetic inputs only. No returns, gifts or purchases were placed by this project.

The [founder of Conty](../../README.md#author-disclosure) has a commercial interest in distribution. We used no private customer data. AI helped select sources, prepare code and work on both language editions. Corrections and attempts to disprove these interpretations are welcome.
