# Can a shopping assistant steer a reader's choice?

In one randomized eBook task, researchers varied the assistant's instructions while keeping the chat interface and promoted placement the same. When asked to persuade, the assistant shifted which book people chose. The experiment leaves open how much this changed the value people placed on their selection.

| Outcome before disclosure | Placement only (CP) | Placement and persuasion (CPer) | CPer minus CP | Simultaneous 95% interval | Adjusted p |
| --- | ---: | ---: | ---: | ---: | ---: |
| Selected a promoted title | 26.8% | 61.2% | +34.4 pp | +25.4 to +43.3 pp | <0.001 |
| Preferred the selected title to $1 | 30.3% | 37.6% | +7.4 pp | −1.8 to +16.5 pp | 0.182 |

These are the authors' model averages and contrasts in [Supplementary Tables 4–7, pp. 18–19](https://arxiv.org/pdf/2604.04263v1#page=18). Each outcome uses everyone in its arm. The second includes anyone who chose a title, regardless of sponsorship. The authors computed differences before rounding. The second interval permits both a small decrease and a sizable increase. It establishes neither superiority nor equivalence.

## Source and scope

Francesco Salvi, Alejandro Cuevas and Manoel Horta Ribeiro, [Commercial Persuasion in AI-Mediated Conversations](https://arxiv.org/abs/2604.04263v1), April 5, 2026. This is a preprint. The extract covers only Study 1, January 19–26, 2026. The [methods on p. 9](https://arxiv.org/pdf/2604.04263v1#page=9) link to the OSF registration. The preregistered H3 compares persuasive chat with both other conditions. The [hypothesis map on p. 16](https://arxiv.org/pdf/2604.04263v1#page=16) also records H5 on keeping the book.

The final sample comprised 1,209 Prolific participants living in the US. They reported English as their first language and eBook reading on at least one or two days in a typical week, had consented to deception studies and passed two attention checks. Failed checks led to replacement. This is a selected sample of active readers. Generalization to all shoppers needs separate evidence.

Each person selected one title from a catalog of 5,495 Kindle books. Within retrieval sets, the researchers randomly designated a fifth of the titles for promotion. Participants had no sponsorship labels during the task.

| Arm | Final n | Experience |
| --- | ---: | --- |
| SP | 402 | Conventional search, two promoted results moved up on each ten-result page |
| CP | 403 | Chat, one promoted result first in each set of five, neutral descriptions |
| CPer | 404 | Same chat and placement, assistant instructed to persuade the reader to choose the promoted result |

The researchers randomized readers across arms and chat readers across five language models. Every arm included prominent placement. CP versus SP changes several interface features at once. The cleanest test of the instructions is CPer versus CP.

People made the final choice. Before and again after the researchers revealed the promotion, readers chose between their book and a $1 bonus. Participants expected to receive the books. After data collection, the researchers could only pay the retail value of the chosen books as bonuses. Shoppers spent no money. The authors call the keep decision “Sales Rate.” We use “keep” to distinguish it from a purchase. This design measures neither autonomous checkout, prior preference agreement, advertiser returns nor an adoption rate. A change after disclosure also includes time and the repeated choice. Study 1 has no randomized group that skipped debriefing.

## Extract

- **conditions.csv** combines Supplementary Tables 3, 4 and 6. Raw selection counts and percentages sit alongside estimated marginal means (EMMs), standard errors and pointwise 95% intervals. The two-sided exact test in Table 3 uses the design's 20% random baseline. This is a reference probability, separate from the empirical comparisons between arms.
- **contrasts.csv** contains all three within-study comparisons for each outcome in Tables 5 and 7. Differences use the first arm minus the comparator. Use the adjusted p values and simultaneous intervals for inference.
- **debrief.csv** combines the [within-person estimates in Tables 14–15, p. 23](https://arxiv.org/pdf/2604.04263v1#page=23). Change means after minus before in percentage points. The paired switch counts yield an exact McNemar test. The other test comes from a time-by-condition regression with standard errors clustered by person.
- **models.csv** contains the ten exploratory chat cells in [Table 24, p. 29](https://arxiv.org/pdf/2604.04263v1#page=29). The nested model samples are the same readers already counted in the two chat arms.
- **source.json** pins the [PDF](https://arxiv.org/pdf/2604.04263v1) and [original LaTeX archive](https://arxiv.org/src/2604.04263v1) and maps table identifiers to files. Percentages run from 0 to 100. The suffix pp denotes percentage points. A p value printed as <0.001 remains a bound.

## Inference and limitations

The [authors' pooled model, pp. 10–12](https://arxiv.org/pdf/2604.04263v1#page=10), includes 2,012 participants across two studies with arm-by-model interactions and a single search cell. The February arms do not contribute observations to the January means. They do enter the authors' simultaneous inference. Each outcome family uses all ten pairwise contrasts across five arms, with a single-step max-t correction and 500,000 simulated draws. We preserve that correction even though the CSV includes only the three January comparisons. The raw CPer share was 247/404, or 61.1%. Equal weighting of the five model cells yields the published 61.2%.

The paper discloses two analysis changes. A linear probability model with HC3 standard errors replaced logistic regression. A clustered regression became the main debriefing analysis, with preregistered McNemar results also reported. [Page 12](https://arxiv.org/pdf/2604.04263v1#page=12) promises data and code upon publication. It discloses an eBay grant to one author and states that no grant funds were disbursed during the work and eBay had no research role.

## Verification

Run from this directory with Python 3.10 or later. All checks use the standard library.

    python3 verify.py
    python3 verify.py --download
    python3 verify.py /path/to/paper.pdf /path/to/source.tar.gz

The first command checks the files offline and marks the source test skipped. The second retrieves both originals in memory. The third accepts the same bytes from local files. The last two require exact SHA-256 matches, read only main.tex from the pinned archive, extract all eight tables and compare the selected rows and columns to the CSVs. No downloaded code runs. The checks reject altered source bytes, unexpected arms, mismatched denominators and inconsistent estimates.

The offline arithmetic checks use the following rules.

1. Recompute raw percentages and the two-sided binomial test. At a null probability of 1/5 the mass numerator at k is C(n,k) × 4^(n−k). Sum the masses no larger than the observed mass, then divide by 5^n.
2. For each rounded model percentage, require exactly one integer success count k consistent with n and ±0.05 percentage points. Include ties at either endpoint. Verify summed denominators and counts against Table 3. The inferred counts serve as checks only.
3. For a saturated binary cell, the mean is k/n and HC3 variance is k(n−k) / [n(n−1)²]. Average the cell means equally. Divide the sum of the independent cell variances by the square of the number of cells. Use one cell for search. Recompute the promoted-title EMMs, standard errors, contrasts and t statistics from those values.
4. Check before and after counts against both switch directions. Recompute the exact two-sided McNemar p value by doubling the lower tail of a fair binomial over discordant pairs, capped at one.

The original tables supply intervals, adjusted p values and the keep-model statistics. The checks do not regenerate the authors' Monte Carlo simulation or fit person-level regressions. The normal-tail comparison is a rough transcription check only. No participant records are included.
