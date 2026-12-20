# The Economics of Abundance

### Artificial intelligence, production costs and the value of distribution

Pedro Del Valle · December 2026 · Working draft 0.3

[Português](essay.pt-BR.md) · [Research design](hypotheses.md) · [References](references.md)

## Abstract

Who captures the economic value created when artificial intelligence lowers the cost of producing goods and services? I see three places where scarcity may persist. They are computing capacity, rights to discoveries that hold up under testing and the ability to bring in buyers. My bet on the third depends on two questions. Can you change what a customer chooses? How easily could someone else do the same job?

**Keywords** · artificial intelligence, attention, distribution, technological change, consumer choice

## 1. The problem of a thousand firms

An accounting software company can start closing the books for its customers. It can then charge for a larger share of the work a customer needs done. Julien Bek describes this opportunity in [Services: The New Software](references.md#production).

What happens when a thousand other firms can do the same thing?

If the services are comparable and switching is easy, competition may pass much of the saving to customers through lower prices. Customers still need to discover suppliers, assess quality and decide whom to trust with their data.

Under what conditions does cheaper execution make the ability to influence that decision more valuable?

## 2. What comes after services?

[Sectoral employment series](research/work/WDI.md) show agriculture’s declining share of global employment and the rise of services. These categories describe where people work. They reveal little about which tasks people perform or who keeps the productivity gains.

A firm could automate bank reconciliation and devote more time to advising clients. It would still be classified as a service provider. My guess is that jobs will change from the inside first. To see how, track what people do for each client alongside prices, margins and hours on the clock.

In [a trial across 66 firms](research/timeuse/README.md), people offered an assistant spent about 82 fewer minutes a week in Outlook. The study couldn’t tell us how much shorter their workweek became. In [a different experiment](research/work/METR.md), experienced developers took longer on familiar projects when they could use AI. Even the time saving is a question we have to measure.

## 3. Three potential sources of value

### 3.1. Computing infrastructure

As the cost of a task falls, more applications may become economically viable. Suppose we can do the same job to the same standard with half the energy. If we do the job more than twice as often, total energy use rises.

[OpenAI cut its standard o3 prices](research/cost/README.md) by 80% in June 2025. [NVIDIA’s data center revenue](research/work/NVIDIA.md) in the October 2026 quarter was about 28 times the figure four years earlier. Those are different markets. We can see how a cheaper input and growing demand for infrastructure might coexist. We can’t attribute one company’s growth to the other’s prices.

A thousand competing accounting firms may buy computing capacity from the same suppliers. Those suppliers’ bargaining power depends on the time and cost required to expand capacity or find substitutes.

### 3.2. Discovery and validation

Many mathematical solutions can be checked step by step. This makes it possible to explore several paths and discard failed attempts. Someone first has to express the problem in a form a computer can check. In the [Erdős catalogue](research/erdos/README.md), 283 problems had statements in Lean in December 2025. By November 2026, 1,025 did. A statement can be ready years before anyone has a proof.

In drug research, proposing a molecule and demonstrating that it works in patients require different resources. If the number of candidates grows faster than testing capacity, access to laboratories, data and trials may become more valuable.

The share of returns that inventors retain also depends on protection for a discovery, available substitutes and who can manufacture and distribute the solution.

### 3.3. Attention, trust and access to demand

A listener can delegate the search for a song. Listening still takes time. [Our estimates for Spotify](research/spotify/README.md) put monthly playback near 25 hours per active account in both 2019 and 2025.

At [Netflix](research/netflix/README.md), the top 100 took about 19% of named viewing hours in the first half of both 2025 and 2026. More titles appeared in the second report. There is room here for a different story from the one I started with. Better search could give small producers an audience of their own.

A recommendation can change what someone wants as well as help them find something they already wanted. [Experiments on social influence and advertising](references.md#choice) help distinguish these mechanisms. A sale credited to a channel might have occurred without it.

It matters which decision is still open. I might know exactly which record to give my brother and leave an assistant to choose the shop. In a [US shopping survey](research/ccia/README.md), 56% were comfortable with recommendations and 39% with automatic orders under limits they set. A shop can lose the sale before the shopper has delegated a single payment.

## 4. Who captures the gains?

Consider two costs per incremental sale. Production costs P and customer acquisition costs D. Acquisition’s share of these two costs is

$$
S = \frac{D}{P+D}
$$

| Illustrative scenario | Production | Acquisition | Acquisition share |
| --- | ---: | ---: | ---: |
| Baseline | 80 | 20 | 20% |
| Lower production cost | 20 | 20 | 50% |
| Lower acquisition cost as well | 20 | 10 | 33.3% |

In the third scenario, acquisition spending per sale falls by half while its share rises. A distributor could receive less per sale even as distribution accounts for a larger fraction of the budget.

Testing the hypothesis requires measuring what the intermediary receives per incremental sale, what it spends to generate it and how many sales would disappear in its absence. Profit per sale and total profit can also move in different directions.

Here’s a second example. With no campaign, a store sells six pairs of shoes. A newsletter ad lifts sales to ten. The store keeps $40 per pair after other costs. The ad adds $160 before its fee.

Suppose a local running club could get the store to nine sales for free. Now the most it makes sense to pay for the newsletter is $40. The ad still brings in four extra sales compared with doing nothing. Only one sale sets it apart from the next best option.

That gap puts a ceiling on the fee in this example. The two sides still have to negotiate. The publisher has costs. And a buyer might gain from being introduced to a better product even if the store gains very little.

## 5. When the hypothesis could fail

Purchasing agents could compare thousands of offers, verify reputations and switch suppliers cheaply. If buyers can easily change agents, competition may return much of the saving to them. If a few agents control recommendations, bargaining power may shift to those platforms.

When sellers’ costs fall by the same amount, I expect prices to fall further where a buyer can move their history to a competitor. If switching gets easier and prices barely change, I’d look more closely at who sets the defaults and who pays for placement.

The [research design](hypotheses.md) proposes market comparisons and controlled tests of recommendations. Evidence against the thesis would include a sustained decline in both profit per incremental sale and total intermediary profit in markets with the fastest supply growth relative to comparable markets.

A more basic assumption is that people still get to act on what they want. We could live alongside machines, even become closely integrated with them, while losing that freedom. If human beings disappeared, a theory about competing for human attention would cease to explain how resources move. We explore those possibilities in [our study of choice](research/agency/choice.md).

## 6. My bet

I’d still want to meet the person who can bring customers to all thousand accounting firms. I’d ask one more question before investing. If that person stopped tomorrow, how many customers could the firms win back on their own?

I expect the hardest work to replace to be earning a recommendation from someone whose judgment others trust. If a new assistant can do that just as well, my bet on distribution gets a lot less interesting. Here are the [predictions we’ll check](research/forecasts/README.md).

---

This draft hasn’t been peer reviewed. The examples motivate hypotheses. This project has yet to run the proposed tests. [Author disclosure](README.md#author-disclosure) · [Sources and limitations](references.md)
