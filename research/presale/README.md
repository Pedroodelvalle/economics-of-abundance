# Does a chatbot help someone decide to buy?

One retailer tested a chatbot for shoppers who reached out before buying. Against an automated notice that support was unavailable, the share placing an order rose by an estimated 1.31 percentage points. Against a human support agent, the estimate was −0.0768 percentage points, with enough uncertainty to include both a gain and a loss.

## Source and population

Lu Fang, Zhe Yuan, Kaifu Zhang, Dante Donati and Miklos Sarvary. [Generative AI and Sales Productivity, Field Experiments in Online Retail](https://arxiv.org/abs/2510.12049v6), working paper, v6 posted 29 June 2026. We use the manuscript dated 30 June 2026. Treat these results as preliminary. Fang and Yuan consulted for the retailer and Zhang worked there during the study, as disclosed on [p. 1](https://arxiv.org/pdf/2510.12049v6#page=1).

[Section 2.2 and Table 2, pp. 9–11](https://arxiv.org/pdf/2510.12049v6#page=9) cover a randomized field experiment at an unnamed cross-border platform. In September–October 2023, the main sample consisted of shoppers requesting assistance about goods sold directly by the platform. The retailer operates across many countries. The sample's country composition is unspecified. [Table B1, p. 40](https://arxiv.org/pdf/2510.12049v6#page=40) reports 29,157 chatbot users assigned to treatment and 15,457 to the automated notice. [Figure A1, p. 36](https://arxiv.org/pdf/2510.12049v6#page=36) illustrates the interfaces. The bot could answer questions on product features, availability, pricing and delivery.

We use [Appendix C, pp. 41–42](https://arxiv.org/pdf/2510.12049v6#page=41), equation 2 and every column of Tables C1 and C2 (extensive margin). The authors report one main comparison and three supplementary comparisons. The latter have less design detail, including no separate timing or per-arm counts in these tables. Do not sum the samples or assume independent contrasts. The tables report no formal interaction test between these comparisons. Use the September–October dates for the main sample only.

## Reading the CSV

Each row is a comparison. The first column identifies the corresponding column in C1 and C2.

- 'GenAI Reply' denotes the chatbot. 'GenAI+Human Reply' denotes a chatbot with escalation to a person when a request remains unresolved. 'No Service' denotes the standard automated notice, and 'Human Reply' denotes exclusively human assistance.
- 'n_consumers' counts both arms in a comparison. The conversion outcome is 1 if the consumer placed at least one order during the experiment and 0 otherwise. Sales are total USD spent per consumer on orders, including zeros.
- 'order_probability_effect' and 'order_probability_se' are the reported assignment coefficient and standard error for conversion. The regression includes fixed effects for experiment entry day. We multiply each by exactly 100 using decimal arithmetic to express them in percentage points as 'order_effect_pp' and 'order_se_pp'. 'sales_effect_usd' and 'sales_se_usd' are the corresponding sales estimate and standard error.
- 'order_relative_pct' and 'sales_relative_pct' are the authors' reported effects relative to the control mean, in percent. We transcribe them at Appendix C precision. We do not infer control rates from rounded coefficients. The 'p_label' fields preserve the source's nominal significance labels. Unstarred means the source reports no star at the 10% threshold. We have no exact p-values or multiplicity adjustment here.

## Limits

The shopper chose whether to order. A comparison of support channels cannot reveal the effects of asking an AI agent to select and pay for a product, or of removing a trusted recommendation. The no-service comparison also changes whether help is available. The human-service comparison is inconclusive and supplies no proof of equal performance. These results do not establish long-term demand, net sales after returns, profits or effects across other retailers.

## Verification

With Python 3.10+ and Poppler, run inside this directory.

    curl -fLsS https://arxiv.org/pdf/2510.12049v6 -o /tmp/2510.12049v6.pdf
    python3 verify.py /tmp/2510.12049v6.pdf

The script checks the PDF hash, verifies every reported value against the appendix and compares the main result to Tables 4 and 5 on pp. 17 and 21. Additional tests cover the main sample count, comparison labels and percentage-point conversion. With no PDF the source audit is explicitly skipped. The retailer's transaction logs were unavailable. The audit verifies the reported estimates and unit conversion without refitting the study.
