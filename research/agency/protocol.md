# Who has the last word? A proposed field test

**Design only · December 2026 · v0.3.** No participants, observations or results. This extends [question 03](../../hypotheses.md#agents). The design must be finalized and registered before any recruitment. It has not been registered. No choice in the following protocol authorizes a purchase today.

## Four questions that need different observations

1. **Would I delegate?** Offer a real choice of shopping arrangements at the same budget, with meaningful alternatives. Record which arrangement was chosen, what it permits and whether it is chosen again.
2. **Would the agent choose what I would choose?** Compare its private pick with my private baseline pick on an identical menu. Also ask me again without assistance to measure how often I agree with myself.
3. **Whose interests prevail?** Vary the source of a truthful recommendation while holding the item, information, position and price fixed. Distinguish a genuine endorsement from advertising. Record attempts to change goals or revoke permissions separately.
4. **Was it a good choice?** Keep consent, satisfaction, returns, realized cost, delivery, time, recipient response and regret separate. A better outcome may require choosing something new. Agreement can coexist with a bad decision.

## Proposed study

Recruit consenting adult buyers across several independent retailers and price bands. Include routine replacements and gifts. For gifts, obtain separate consent from any participating recipient and recommender. Collect closeness and visibility of the gift giver’s identity **before** assignment. Avoid making a relationship, a disability, a contact list or personal messages a condition of participation. Offer an accessible manual route, the same budget and a genuine no-purchase option in every arm.

**Before any advice.** On a fixed, in-stock menu record the buyer’s goal, price ceiling, exclusions, priority order among features, preferred item or abstention, ties and acceptable alternatives. Collect a neutral private pick from the agent using only the authorized brief. Hide each pick from the other until both are logged. Freeze the model, instructions, catalog, seller incentives and display order. Preserve a consented, redacted record of the inputs and version. For reliability, obtain a delayed unaided repeat on the identical menu in a separate random subsample. Test baseline elicitation effects against a group that does not see the menu in advance.

**Assignment.** Randomize buyers within retailer, budget and intended use. In one arm they compare unaided. In the other they can delegate selection to an agent under revocable rules. In each arm, randomly show or withhold the same prior recommendation from a person the buyer trusts. Collect that recommendation before assignment. Require actual endorsement, no fabricated quote or hidden sponsorship. Hold availability and timing fixed. Ensure the recommendation is visible to the decision-maker in each active arm. Randomize at the level of a household or shared recommender network when spillovers are possible. Include enough independent units within each stratum or collapse strata before assignment.

**Payment.** Every participant keeps the right to opt out, to change selections and to cancel. A reversible checkout simulation can test ordering without per-item confirmation. An actual purchase would require separate, informed consent and explicit authorization. Do not treat a simulated order as a purchase. Use safe test orders to check refusal of forbidden items, stopping after revocation and the ability to switch provider without losing preferences. A lack of overrides can indicate satisfaction, an invisible alternative or a costly veto.

**Follow-up.** Record final choice, seller, delivery, total paid including fees, return and cancellation, recipient assessment, buyer regret and choice of arrangement for a later purchase. Define each time window before recruitment, for instance a 30-day return window after delivery. Mark administrative censoring. External purchases require a separate consented measurement. Do not assign a zero to an unobserved outcome.

## Estimands to register

The primary outcome Y is a completed, retained purchase of the pre-nominated item within the fixed window. The nomination exists before randomization in all four groups. A verified no-purchase counts as zero. Missing records remain missing. Estimate by assignment, even when a participant declines delegation. Let m(a,r) denote the group mean, with a for the offer of delegation and r for visibility of the recommendation.

```text
effect of advice with delegation offered       = m(1,1) − m(1,0)
effect of advice with manual shopping          = m(0,1) − m(0,0)
interaction                                   = [m(1,1) − m(1,0)] − [m(0,1) − m(0,0)]
```

For this formula, [estimands.py](estimands.py) checks a single unweighted block. With missing binary outcomes it returns the sharp worst-case limits obtained by setting unknowns to zero or one in the direction that minimizes or maximizes the interaction. These bounds say nothing about sampling error. [Tests](test_estimands.py) enumerate all completions in a synthetic example. Run `python3 -B -m unittest agency.test_estimands` from `research/`. No pooled estimator or future design weights have been chosen.

A negative interaction means advice changed this outcome less in the delegation arm. Report both component differences and all four levels. Do not infer the effect of actually using the agent by dropping people who declined it. Keep gift versus routine heterogeneity secondary, predefine the triple interaction, and distinguish randomized conditions from measured closeness. A product-level recommendation can affect category spending without changing seller share. Report both outcomes separately.

For **choice agreement**, make the denominator all eligible identical-menu tasks with both independent picks. Count mutual abstention separately from matching items. Compare exact matches, membership in the buyer’s acceptable set and violation of a hard constraint. Report the missing denominator, the full choice matrix and agreement conditional on an unaided purchase. Benchmarks include the buyer’s own retest, the most popular feasible item and the cheapest feasible option, all fixed on separate training data where relevant. Identical choice alone is neither necessary nor sufficient for permission.

For **willingness to delegate**, record the fraction accepting among everyone offered that option, then repeated delegation among those offered another choice. Distinguish requests for suggestions, cart assembly, explicit one-off approval and recurring orders under preset limits. Record revocations attempted, successful revocations, time to stop and whether anyone was charged after revocation. With no attempts the observed success rate is undefined. Run a separate standardized veto test for all systems.

Before launch, set a minimum meaningful interaction and equivalence margin, power for the interaction under plausible baseline rates, adjustment for clustering and loss to follow-up, stopping rules, estimators, two-sided uncertainty intervals, multiplicity control and missing-data bounds. Estimate intention-to-treat effects with randomization-aware inference. Report assignment counts, uptake and losses by arm. Publish the registration, deviations, deidentified sufficient statistics, analysis and rejection tests before describing results here.

## What could change the thesis?

- **Assistance preserves relationships.** Buyers still act on trusted advice and can revoke orders. The person may keep authority even if almost all checkout steps are automated.
- **Advice loses influence.** The pre-specified interaction is materially negative, retained matches decline, and the pattern survives checks on availability and trust. Test whether retailers compete on verifiable attributes or pay to reach agents.
- **Choice moves upstream.** Cheap switching, open catalogs and enforceable buyer instructions should limit a provider’s power. A repeated inability to change ranking, transfer a history or stop sponsored substitutions would count against this prediction.
- **Personal choice is less central than expected.** If the cost of gift delegation falls, recipients know how their gift was chosen, willingness to delegate remains high and differences in regret and recipient appreciation fall within the registered equivalence margins, revise the hypothesis. Failure to reject a difference alone would be insufficient.

## Separate follow-ups on delegation

These extensions retain the original four-arm test above. They require separate samples and randomizations. The three contrasts below concern revocable permission. The retained-order endpoint above remains separate.

1. **Routine or personal.** Enroll people who need both a repeat purchase for themselves and a gift for someone close. Determine eligibility, closeness, price bands, relevance to recipients and comparable prior experience before assignment. Randomize which occasion comes first. For the primary comparison use only the first occasion. Offer the same budget, time, menu size, display order policy, refund terms and informed choice between manual selection and a revocable agent. The outcome is permission for the agent to choose the exact product, coded for everyone assigned, with confirmed refusal as zero. Predict the rate for repeat orders minus gifts is positive. This is a contrast between two buying occasions. It does not by itself isolate emotional closeness from familiarity or product category.
2. **The cost of waiting.** Collect a fixed SKU, preferred seller and binding maximum price first. Run a consequential, reversible reservation task with a manual option. Randomize only the stated and implemented probability that a reservation will lapse during the confirmation delay. Publish the two probabilities before recruitment. No invented stock shortages, hidden costs, real card charges or deceptive urgency. Estimate the difference in the share granting advance checkout permission, high risk minus low risk. We expect a positive difference. Treat permission in a reservation task separately from willingness to spend one's own money.

3. **The shop or the gift.** Enroll people with a real occasion and a chosen recipient. Record the gift category, budget, shortlist of acceptable items, acceptable sellers and a private first choice of both item and shop before randomization. Require equally many alternatives per dimension and all combinations available at the same delivered price, delivery date and return terms. Block by retailer group, recipient closeness, price band and occasion. Offer only one decision per buyer, assigned at random. In one arm the agent may pick the shop for the buyer’s chosen item. In the other it may pick the gift at the buyer’s chosen shop. Keep the manual route, final payment approval, time to revoke and agent disclosure identical. Record an active grant of permission by the deadline, independent of the recommendation or transaction that follows. Distinguish a documented refusal from a missing response. We predict a higher rate for choosing the shop. A difference today cannot identify the speed of adoption. Repeat the same design in later cohorts before making a claim about timing.

In each comparison use the share granting permission in the first specified condition (repeat order, high risk or choice of shop) minus the same share in the other condition. [Code](estimands.py) and [synthetic checks](test_estimands.py) bound each difference when some outcomes are missing. These are identification bounds within a block. Standardize over common block weights and account for clustering and sampling uncertainty in the registered analysis.

For each study, define the unit, power, nonresponse bounds and family of comparisons before the first observation. Report the intention-to-treat effect for every assigned buyer with uncertainty and worst-case bounds for missing responses. Use simultaneous 95% intervals. Support requires the lower bound above zero. An upper bound at or below zero contradicts the direction. Otherwise report that the test is inconclusive.

**Who can change the seller?** For a further experiment use a fixed-price catalogue with matched delivery dates, disclosed sponsored placement, randomized sponsor eligibility and an independent option to transfer the buyer's saved preferences. Measure the sponsored seller’s share among assigned shoppers, including abstentions. Our prediction is a positive sponsor effect that shrinks with portability. Estimate that interaction separately from absolute switching rates. Freeze identical product, retailer eligibility and ranking inputs other than the assigned interventions. A result in this simulated market would need confirmation in real orders.

A study of these transactions cannot estimate existential risk, intrinsic human needs in perpetuity or the fraction of the world economy under human control.
