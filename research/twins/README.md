# Would it pick the same thing?

In a preprint, 501 participants chose among products on three hypothetical shopping trips. GPT-4.1 made a second set of selections using each participant’s earlier survey answers. On the two-option task the model matched 290 people. Picking the most popular product among the **other** people facing the same menu matched 279. In both three-option tasks that simple rule matched more choices than the model.

| Task | People | Model with a profile | Most popular among peers | Another profile, expected |
|---|---:|---:|---:|---:|
| Two options | 501 | 290 (57.88%) | 279 (55.69%) | 55.09% |
| Three options, attraction | 501 | 294 (58.68%) | 315 (62.87%) | 59.74% |
| Three options, compromise | 501 | 275 (54.89%) | 291 (58.08%) | 53.91% |

The last two comparisons are our own exploratory benchmarks. The authors compared matching with a uniform draw. Their reported 58%, 59% and 55% agree with our counts at their precision. Replacing a fair draw with a popular item changes the question. How much could someone guess without any record of **your** tastes, given the choices other people made on this menu?

## What is paired?

[Peng et al., *Digital Twins as Funhouse Mirrors*, preprint v5, Appendix J.4, pp. 119–122](https://arxiv.org/pdf/2509.19088v5#page=119) · [Released files, fixed revision](https://github.com/TianyiPeng/Twin-2K-500-Mega-Study/tree/afe2bb933fce377ed196f441a4c12962cb55a53a/results/context_effects) · [Questionnaire and human responses](https://github.com/TianyiPeng/Twin-2K-500-Mega-Study/tree/afe2bb933fce377ed196f441a4c12962cb55a53a/.dat/context_effects/raw_data).

Each participant completed one task of each type after practice. The study varies the product category across trial types and counterbalances order. The binary task has two products. The attraction task adds a deliberately less attractive alternative to one product. The compromise task adds an extreme alternative so a target becomes the middle option. The nine menus cover printers, televisions and cellphones. The supplement calls the last category a telephone plan. We follow the survey instrument, which presents phones, insurance and specifications.

We join the published answers and simulated responses by stable participant key and exact question field. We exclude practice, require three completed choices per person and check numeric options against the questionnaire’s recode map and the model’s exported labels. This matters especially for televisions, where choices 1, 2 and 4 are stored with different recodes. A hit requires the same item. We preserve separate codes for each of the two non-target options. Each participant’s questions agree across exports. No new model responses were generated.

The main run is `full_persona_without_reasoning_2025-06-18` with full survey history, explicit reasoning instruction off and temperature 0.7. Temperature controls sampling variability. We repeated every calculation on `temperature_zero_2025-07-31`, also with a full profile. It matched 287, 296 and 271 people respectively. The same product led the human vote in each run because we held all human answers fixed. We only have the stored completions. We cannot audit each private history or every step between the original prompt and the export.

## Calculations

[Counts](counts.csv) record all 132 cells across both runs, including zeros. For each menu let C(i,j) count people picking option i whose model picked j. Let h and m be the human row totals and model column totals, n the number of people on that menu and H the sum on the diagonal.

- **Own profile.** Count H exact matches.
- **Peer choice.** For someone who chose i, remove one vote from h(i), leave the other counts unchanged and find the most common product among the remaining people on this menu. If i wins, add h(i) hits. Stop on a tie. Every menu here had a unique winner after each possible exclusion.
- **Another profile.** Give each person equal weight. Draw a different participant on the same menu uniformly and compare that model’s answer to the first person’s. Over everyone on the menu the expected count is `(sum_i h(i) m(i) − H) / (n − 1)`. The subtraction removes all same-person matches. The test checks the expression against every eligible ordered pair.

Sum each count over the three menus for a given trial type and divide by 501. Do not take an unweighted average of menu rates. The 501 people recur across tasks. No participant is counted twice within a task. The descriptive rule uses peers’ answers after the study. A new store without past sales could not use it directly. The third benchmark changes whose prediction we inspect, with no rerun of the model. People in each comparison saw the same product options and could have seen the other tasks in a different order.

These descriptive checks cover one sample. They cannot identify the causal effect of a profile or rank models in the wider population. The survey required choices under hypothetical budgets. No one delegated funds. We have no retest of the same person, acceptable set, price of an error or chance to return the product. A helpful assistant could offer a better option than the one a person first picked.

## Reproduce

From `research/` using Python 3.10 or newer, run the arithmetic and offline tests. With curl, Poppler and a network connection the last command also verifies all nine SHA-256 pins, the main text figures, both configurations and all exported choices. It checks the contingency-table arithmetic against a separate row-wise calculation.

```sh
python3 -B -m twins.agreement
python3 -B -m unittest -v twins.test_agreement
CHECK_TWINS=1 python3 -B -m unittest -v twins.test_agreement
```

[Code and source pins](replicate.py) · [Formulas](agreement.py) · [Tests](test_agreement.py) · [Proposed follow-up](../agency/protocol.md)
