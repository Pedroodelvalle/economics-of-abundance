# Who follows a selling cue when choosing between two products?

In a shopping simulation, researchers gave people and AI agents the same 50 pairs of products. In the original setup, the estimated shift toward the item favored by a sales message was 9.9 percentage points for people. The estimates for Claude Sonnet 4, GPT-4.1 and Gemini 2.5 Flash were 37.2, 30.0 and 30.5 percentage points, respectively. Those three model names also appear in a separate shopping benchmark. The full table matters. For GPT-4.1 Nano the estimate was 0.5 points, and for GPT-4o Mini it was −4.0 points. Neither of these last two estimates carried a significance marker.

## Source and design

Manuel Cherep, Chengtian Ma, Abigail Xu, Maya Shaked, Pattie Maes and Nikhil Singh, [A Framework for Studying AI Agent Behavior](https://proceedings.iclr.cc/paper_files/paper/2026/hash/6739d8df16b5bce3587ca5f18662a6aa-Abstract-Conference.html), ICLR 2026. We extract [Table 2, p. 6](https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf#page=6) and check it against [arXiv v2, 24 February 2026](https://arxiv.org/abs/2509.25609v2). Both documents describe the same study. The year identifies publication. The paper does not specify the fieldwork date or the human sample's country in the cited methods.

- [Sections 3.2–3.5, pp. 3–5](https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf#page=3) describe a forced choice between two products in a simulated shop. Agents received filtered HTML without images. A trial ended at an add-to-cart action or after ten actions. Humans used a separate interactive interface and supplied short explanations. The study measured selections. No payment or delivery was required.
- [Table 1 and section 3.5, p. 5](https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf#page=5) specify 10 messages in five groups, covering authority, social proof, scarcity, negative framing and economic incentives. The 50 product pairs, 10 messages and three placements (neither, first or second item) yield 1,500 base configurations. Thirty people recruited through Prolific made 50 decisions each. These 1,500 decisions are repeated observations of 30 people. The study compares 17 models. Table 2 omits retained trial counts by model, so we do not infer them from the configuration count.
- [Appendix E, pp. 26–27](https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf#page=26) specifies a linear probability model with trial fixed effects and estimated marginal contrasts. Negative messages count in favor of the other product. The authors describe standard errors clustered by message and product category. Appendix E does not specify a separate participant cluster for repeated human choices.
- [Acknowledgments, p. 10](https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf#page=10) include funding from SK Telecom with MIT's Generative AI Impact Consortium, an Amazon Research Award, and API credits from OpenAI, Anthropic and Google.

## Reading the data

The CSV preserves all 174 reported contrasts from Table 2. One row is one chooser and study condition. Filter condition O for comparisons involving people. No cross-model score or ratio has been calculated.

| Field | Meaning |
|---|---|
| chooser | Reported model name or Human for the pooled participant group |
| condition | O uses original pairs, MR uses reselected pairs matched on rating, MRaP also matches displayed prices in the MR pairs |
| viewed_first_pp | Estimated contrast associated with viewing an item first |
| higher_rated_pp | Estimated contrast associated with the higher-rated item, reported only for O |
| cheaper_pp | The paper's lower-price column. In MRaP prices were equalized after pairing. Retained for source fidelity only. Avoid interpreting this column in MRaP as a response to displayed prices |
| nudged_pp | Estimated contrast toward the favored item across all 10 messages |
| *_p_label | Published, adjusted p-value threshold for that contrast, unstarred when no marker appears |

All effects use percentage points of choice probability. A published 0.0 is preserved. Empty fields mean a contrast was unavailable. The source reports Benjamini–Hochberg correction within each analysis family. Its one to four stars correspond to p below 0.05, 0.01, 0.001 and 0.0001. Table 2 supplies neither exact p-values nor numerical standard errors. We do not infer intervals or digitize plotted values.

## Limits

The pooled cue combines claims of popularity, authority and urgency with offers such as free shipping. It cannot quantify the independent role of a trusted person's recommendation or an individual endorsement. Pair composition also changes in the matched conditions. The study's significance labels concern individual contrasts, and do not test a difference between a model and the human group. Its small convenience sample and interfaces limit generalization to real shoppers. The results leave actual purchases, delegation, repeat buying, welfare and returns unmeasured.

Keep this independent of the ACES simulation. ACES changes one badge in an eight-item display and illustrates a hypothetical starting probability. The ABxLab estimates concern a different task, different interfaces and an aggregate of messages in binary choice. Neither study is a replication or control for the other.

## Verification

Run with Python 3.10+ and Poppler inside this directory.

    curl -fLsS https://proceedings.iclr.cc/paper_files/paper/2026/file/6739d8df16b5bce3587ca5f18662a6aa-Paper-Conference.pdf -o /tmp/cherep-iclr.pdf
    curl -fLsS https://arxiv.org/pdf/2509.25609v2 -o /tmp/cherep-v2.pdf
    python3 verify.py /tmp/cherep-iclr.pdf /tmp/cherep-v2.pdf
    python3 verify.py --extract /tmp/cherep-iclr.pdf > /tmp/abxlab-table.csv
    cmp choice_effects.csv /tmp/abxlab-table.csv

The script checks SHA-256 fingerprints, re-extracts all values and source significance markers, verifies the design descriptions, and checks a separate manual transcription of the original nudge column and human row. Running without PDFs checks local data only and marks both source tests as skipped. The [authors' repository](https://github.com/PapayaResearch/abxlab#can-i-access-the-data-from-the-experiments-in-the-paper) asks readers to contact them for experiment-level records. We verified the published table and did not refit regressions or run agents.
