# The Economics of Abundance

### Artificial intelligence, production costs and the value of distribution

Pedro Del Valle · December 2026 · Working draft 0.2

[Português](essay.pt-BR.md) · [Research design](hypotheses.md) · [References](references.md)

## Abstract

Who captures the economic value created when artificial intelligence lowers the cost of producing goods and services? This essay examines three resources that may remain scarce. They are computing capacity, rights to validated discoveries and access to demand. The central hypothesis is that intermediaries who influence consumer choice may gain bargaining power when supply grows faster than buyers’ ability to evaluate alternatives. I identify conditions under which this prediction could fail and propose ways to test it.

**Keywords** · artificial intelligence, attention, distribution, technological change, consumer choice

## 1. The problem of a thousand firms

An accounting software company can start closing the books for its customers. It can then charge for a larger share of the work a customer needs done. Julien Bek describes this opportunity in [Services: The New Software](references.md#production).

What happens when a thousand other firms can do the same thing?

If the services are comparable and switching is easy, competition may pass much of the saving to customers through lower prices. Customers still need to discover suppliers, assess quality and decide whom to trust with their data.

Under what conditions does cheaper execution make the ability to influence that decision more valuable?

## 2. What comes after services?

[Sectoral employment series](references.md#employment) show agriculture’s declining share of global employment and the rise of services. These categories describe where people work. They reveal little about which tasks people perform or who keeps the productivity gains.

A firm could automate bank reconciliation and devote more time to advising clients. It would still be classified as a service provider. Detecting this shift requires tracking hours per task per client alongside prices and margins.

## 3. Three potential sources of value

### 3.1. Computing infrastructure

As the cost of a task falls, more applications may become economically viable. Total energy use rises if the increase in task volume outweighs the reduction in energy per task. Comparisons over time require a consistent standard of task quality.

The [International Energy Agency](references.md#production) estimates that electricity use at AI-focused data centres rose 50% in 2025. This observation is consistent with expanding use. It cannot identify how much of the expansion greater efficiency caused.

A thousand competing accounting firms may buy computing capacity from the same suppliers. Those suppliers’ bargaining power depends on the time and cost required to expand capacity or find substitutes.

### 3.2. Discovery and validation

Many mathematical solutions can be checked step by step. This makes it possible to explore several paths and discard failed attempts. In an [internal OpenAI evaluation](references.md#discovery) on selected problems, the same model’s score rose from 67.3% to 78.5% in persistent mode with up to 24 hours per problem.

In drug research, proposing a molecule and demonstrating that it works in patients require different resources. If the number of candidates grows faster than testing capacity, access to laboratories, data and trials may become more valuable.

The share of returns that inventors retain also depends on protection for a discovery, available substitutes and who can manufacture and distribute the solution.

### 3.3. Attention, trust and access to demand

A listener can delegate the search for a song. Listening still takes time. [Estimates from the original essay](references.md#attention) put monthly Spotify consumption near 25 hours per user in both 2019 and 2025 despite catalogue growth.

Omdia estimates that 1% of YouTube videos accounted for 91% of watch time in December 2025. This snapshot shows concentration. Establishing a trend requires observations from multiple periods under comparable measurement rules.

A recommendation can change what someone wants as well as help them find something they already wanted. [Experiments on social influence and advertising](references.md#choice) help distinguish these mechanisms. A sale credited to a channel might have occurred without it.

## 4. Who captures the gains?

Consider two costs per incremental sale. Production costs P and customer acquisition costs D. Acquisition’s share of these two costs is

$$
S = \\frac{D}{P+D}
$$

| Illustrative scenario | Production | Acquisition | Acquisition share |
| --- | ---: | ---: | ---: |
| Baseline | 80 | 20 | 20% |
| Lower production cost | 20 | 20 | 50% |
| Lower acquisition cost as well | 20 | 10 | 33.3% |

In the third scenario, acquisition spending per sale falls by half while its share rises. A distributor could receive less per sale even as distribution accounts for a larger fraction of the budget.

Testing the hypothesis requires measuring what the intermediary receives per incremental sale, what it spends to generate it and how many sales would disappear in its absence. Profit per sale and total profit can also move in different directions.

## 5. When the hypothesis could fail

Purchasing agents could compare thousands of offers, verify reputations and switch suppliers cheaply. If buyers can easily change agents, competition may return much of the saving to them. If a few agents control recommendations, bargaining power may shift to those platforms.

The [research design](hypotheses.md) proposes market comparisons and controlled tests of recommendations. Evidence against the thesis would include a sustained decline in both profit per incremental sale and total intermediary profit in markets with the fastest supply growth relative to comparable markets.

## 6. Conclusion

Returning to the thousand accounting firms, my bet is to investigate who can bring customers to all of them. How many customers would never have hired the service without that intervention? The answer helps establish the value distribution created. The ability to negotiate a share of that value determines whether the opportunity is attractive.

---

Conceptual essay without peer review. The examples motivate hypotheses. This project has yet to run the proposed tests. [Author disclosure](README.md#author-disclosure) · [Sources and limitations](references.md)
