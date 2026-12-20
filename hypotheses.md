# Five answers we could be wrong about

20 December 2026 · [First forecasts and scoring rules](research/forecasts/) · [Nossas respostas em português](https://pedroodelvalle.github.io/economics-of-abundance/pt/questions/) · [Evidence register](research/)

Our current answer is that a buyer can still want something deeply personal while delegating the most commercially important part of the choice. People may keep deciding **why** they buy long after software starts deciding **where** they buy. A supplier’s ability to earn attention matters most when it changes what gets bought and when the seller has few substitutes for that supplier. If search gets cheaper and preferences travel easily, the buyer may be the main beneficiary.

The records below are hypotheses, including competing explanations. The project has run no new experiments. The [public register](research/forecasts/) makes five numerical forecasts and two calls about future surveys. The conditional tests below ask harder questions about causes. A correct forecast for an aggregate would be weak evidence for a specific mechanism.

## Work

**What follows the service economy?** Our near-term guess is a different mix of tasks within services. Individual, asynchronous work such as drafting a reply may change faster than a schedule shared with colleagues. Where work expands to fill capacity, an hour saved on email may go to the next customer.

[Randomized access in 66 firms](research/timeuse/) reduced recorded Outlook time. Activity outside usual hours also fell. The measures overlap. [Experienced developers](research/work/METR.md) sometimes took longer with AI. A [support operation](research/work/QJE.md) resolved more issues per hour. The different units and populations rule out a single productivity average. [World employment](research/work/WDI.md) identifies industries, not tasks.

**Call.** In the first comparable independent trial reported in 2027–29, weekly email time will fall by more than 30 minutes while paid time will fall by less than 30 minutes, if at all. Half an hour is a chosen practical threshold. Use the paired eligibility, baseline and joint interval rule in the [replication plan](research/timeuse/). A bigger reduction in paid time or a smaller email gain counts against the prediction. To find out where time went, we need comparable diaries, clients served, rework, unpaid work and blinded quality scores. Some of the benefit may be time off, and some apparent savings may simply leave the logs.

## Attention

**Does abundance concentrate viewing?** We expect limited change in the audience share of a fixed number of hits in the near term. Better discovery may help a small producer reach an audience. Comparing shares for a fixed number of titles with shares for a growing percentile can give different answers even when the viewing distribution barely moves.

**Call.** In [Netflix’s](research/netflix/) first half of 2027 the top 100 named entries will account for less than 20% of named hours. A fifth or more rejects this call. The [forecast register](research/forecasts/) gives our point estimate and how to check it. Recompute the highest 1% of named entries and the sensitivity to grouped hours as secondary results. Do not substitute either measure for the primary one. [Spotify](research/spotify/) is a separate check on time per active account. That ratio cannot measure audience concentration.

**A harder test.** A production company can own many titles. Before seeing 2027 outcomes, define creators by ultimate controlling entity, deduplicate aliases and establish a lookback period for identifying new producers. In a fixed country and format, compare named viewing shares attributable to first releases at a fixed 90-day age. Use all eligible releases including zeros. Report coverage and uncertainty about parent companies. If incumbent producers take more and more time even as concentration by title stays flat, our optimism about new entrants needs revision. The public reports cannot settle this.

## Agents

**Will buyers hand over decisions?** We expect delegation to start with comparison, finding a seller and reordering. A personal gift can be worth more because of who chose it. A fixed wish and a disappearing opportunity may reverse the incentive at checkout. Social pressure can also increase demand for AI itself.

See the [full note](research/agency/choice.md). Evidence on [permission](research/ccia/), [scarcity](research/urgency/), [matching a person](research/twins/), [promoting a book](research/salvi/), [gifts](research/gifts/), [peer adoption](research/peer-ai/) and [family over time](research/bonds/) concerns different decisions. Even a strong human motive can coexist with considerable machine influence. [Store badges](research/aces/) and [ABXLab](research/abxlab/) test agents in simulations. [Retail support](research/presale/) lets people buy for themselves.

**Calls.** Given the same gift occasion, we expect more people to let an agent choose the shop for a specified gift than the gift at a specified shop. Hold price, shipping, returns and the number of alternatives fixed. This comparison tests the gap at a point in time. Repeated cohorts would be needed to track the order in which decisions move. At equal budgets, delegation of a routine replenishment will be more frequent than delegation of a gift for a close person. After the exact item is chosen, a higher risk of missing it will increase willingness to authorize checkout. In separate trials give shoppers a real veto, offer a manual route and distinguish their choice of seller from the item. Compare rates across all assigned participants with missing outcomes reported separately. A tie or reversal in a well-measured comparison challenges the corresponding claim. The [test plan](research/agency/protocol.md) also preserves the original test of how a trusted recommendation affects actual retained orders.

**Boundary.** If a buyer can revoke an instruction and take their history elsewhere, delegation could strengthen the buyer. If an assistant can ignore those instructions or limit what is visible, the same adoption rate could hide a loss of agency. Survival alone does not entail control. [Separate scenarios](research/agency/#when-the-thesis-stops-applying) cover agency, integration, loss of control and extinction.

## Distribution

**Who keeps the savings?** We expect buyers to see more of a supplier’s savings when they can switch easily. If one channel is hard to replace, it can extract part of the saving. Neither market share nor gross revenue measures profit.

Let P be production cost per incremental sale and D acquisition cost. With P falling from 80 to 20 and D fixed at 20, D / (P + D) rises from 20% to 50%. Bringing D down to 10 still leaves its share at a third. This identity alone tells us nothing about the distributor’s profit.

**How much could one channel charge?** Compare expected orders in one period from the same audience with no promotion (N), a particular channel (C) and a free alternative (A). Let m be constant contribution per retained order after other costs. Sales made with the channel create m(C − N) for the seller before the fee. Its advantage over the best other plan is m[C − max(N, A)]. At a negative advantage, the seller strictly prefers another plan even at a zero fee. At zero the seller is indifferent. With paid alternatives compare net contributions, including their fees. When prices or returns differ by arm, calculate total contribution separately within each arm.

In the [interactive illustration](https://pedroodelvalle.github.io/economics-of-abundance/research/the-cost-of-being-chosen/#alternative), N = 6, C = 10, m = $40 and A = 9. The gain versus no promotion is $160. The largest fee the seller can justify is $40. With A = 10, it is zero. These are hypothetical inputs. We assume mutually exclusive options, no capacity effects, no spillovers, one purchase period and a seller maximizing expected contribution. The ceiling says nothing about the negotiated price, consumer surplus or the channel’s costs. See [code](src/lib/economics.ts) and [tests](src/lib/research.test.ts).

**Call.** Cross a uniform unit cost reduction with an option to transfer purchase history to a competing service, in a randomized market-level design. Both features must vary independently. Hold product quality, catalogues, taxes, time and service level fixed. For the same fixed basket compare the difference in final prices (control minus discount) divided by the per-unit saving, with and without portability. Include delivery and mandatory fees. Our prediction is strictly greater pass-through with portability. A zero or negative difference challenges it. Record usage of the option, quantities and costs for all sides. We would reconsider broader distributor capture if both total channel profit and profit per incremental sale fell persistently, relative to comparable markets with less supply growth. When incremental sales are near zero, use total profit and leave the ratio undefined.

[A trial in Kenyan maize markets](research/pass-through/) identifies partial pass-through of a temporary cost cut. It cannot identify our interaction with switching or the response of software markets. [eBay’s accounts](research/ebay/) and [model prices](research/cost/) concern different transactions. No estimate in one source explains the other.

## Trust

**When would we hire the same creator again?** We predict an advantage for a return visit when the creator can demonstrate something that only becomes observable with use. The rival explanation is that independent recommendations are more persuasive or reach a wider audience. This is our lowest-confidence call. Pedro Del Valle founded [Conty](https://appconty.com), which works with creators, and has a commercial interest in this result.

A [Pew survey](research/creators/) records purchases people remember after posts. A [Yahoo experiment](research/yahoo/) changes ad frequency. A [Facebook experiment](research/social-ads/) varies how many familiar names people see in a single ad. None tests repeat creator partnerships or their incremental profit.

**Call.** For a product whose durability can be evaluated after 90 days, a follow-up by the same creator will outperform two creators at the same total budget and no campaign. Before assignment define the durability criterion, uses and return window. Randomize non-overlapping audiences. Use the same two exposure dates, comparable reach, disclosure and production standards. Balance each creator across both roles and keep the second creator’s product access and testing time equal. Use genuine experiences, including negative ones. A product whose properties are immediately visible is a planned comparison.

Measure incremental contribution after fees, production, fulfilment and returns per **assigned** eligible customer, across all channels over 180 days, with a further return window. Estimate repeat minus rotating and repeat minus no campaign. Both must be positive. A precise nonpositive contrast against either arm falsifies our call. A tie in clicks or imprecise sales evidence leaves the economic claim open. Record reach and contact frequency separately. Never select a winner by last-click attribution.

## What counts as a test

These plans need a sample-size calculation, a source of participants, consent, data minimization and a public analysis plan before any fieldwork. For experimental predictions register units, exclusion rules, minimal meaningful differences, stopping rules, handling of attrition and spillovers, and simultaneous 95% intervals for the primary family. Analyze by assignment. Support requires intervals wholly on the predicted side. A precise contrary result counts against the claim. Intervals crossing the decision boundary or an unavailable test leave it open. Publish contrary results. Keep descriptive forecast errors separate from causal tests.
