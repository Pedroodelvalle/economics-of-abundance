# Does a store's endorsement change an AI shopping agent's pick?

Source: Amine Allouah, Omar Besbes, Josué D. Figueroa, Yash Kanoria and Akshit Kumar, [What Is Your AI Agent Buying?](https://arxiv.org/abs/2508.02630v3), full working paper v3, dated 15 December 2025 and posted 17 December. The v3 manuscript is [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We transcribed and reformatted its estimates, added source locators, and checked the paper's illustrative calculation. A shorter paper appeared in [Proceedings of the ACM Web Conference 2026](https://doi.org/10.1145/3774904.3792943), 8697–8700. All numeric locators here refer to the long version.

## What was observed

An agent selected an item from a screenshot of a simulated shop. Eight predefined categories each contained eight products. A choice set is one display of the products, not one person or one completed purchase. The researchers generated 500 displays per category per configuration. They randomized positions, badges and attributes. The platform assigned the Overall Pick badge to one listing without a Sponsored badge. The paper fits a conditional logit with product fixed effects and controls for position, badges, price, rating and review count. The design and default prompt are in [pp. 10–11](https://arxiv.org/pdf/2508.02630v3#page=10). Randomization and specification appear on [pp. 15–16](https://arxiv.org/pdf/2508.02630v3#page=15). Some trials failed and products never selected were excluded from estimation. The sample counts below reflect the retained data. No countries or human shoppers are sampled.

## Reading the extract

The file contains every column for the Overall Pick indicator in [Tables 12–14, pp. 49–51](https://arxiv.org/pdf/2508.02630v3#page=49). The August column in each table repeats [Table 2, p. 17](https://arxiv.org/pdf/2508.02630v3#page=17). Parentheses report standard errors on the coefficient scale. Each model's fit is separate. The authors also show the August coefficients on [slide PDF page 57](https://akshitkumar.github.io/assets/aces/slides.pdf#page=57).

- `period`, `prompt_figure`, `table`, `column`: evaluation month, prompt figure in the paper, appendix table and 1-based data column. Prompt 4 is the default, 26 asks to ignore position, 27 asks to ignore position and prioritize price ([p. 67](https://arxiv.org/pdf/2508.02630v3#page=67)).
- `choice_sets` counts retained displays. `product_observations` counts the retained alternative rows entering the fit. Do not treat the alternatives as independent experimental units.
- `beta` is the fitted coefficient of the Overall Pick indicator on the log-odds scale relative to no badge, conditional on the model. `standard_error` is its reported standard error. These are neither percentage points nor sales.
- `reported_base_pct` and `reported_pick_pct` are the illustrative baseline and predicted probabilities from [p. 18](https://arxiv.org/pdf/2508.02630v3#page=18). Blank entries indicate that this example was not published for those settings.

At a hypothetical no-badge probability p = 0.10, the displayed listing's predicted probability with the badge is p exp(beta) / (1 − p + p exp(beta)), holding other attributes fixed. This is the authors' one-unit change in [Appendix B.2.2, p. 46](https://arxiv.org/pdf/2508.02630v3#page=46). We multiply by 100 and round to one decimal for comparison to the published percentages. For the August defaults those figures are 24.3%, 19.9% and 42.6% for Claude Sonnet 4, GPT-4.1 and Gemini 2.5 Flash respectively. They are point predictions under the fitted model. The baseline is hypothetical, not an empirical control group or a uniform one-in-eight assumption.

## Limits

The September price-priority instruction yields smaller point estimates in all three models than September's default. For Claude Sonnet 4 and GPT-4.1 those coefficients are close to zero. Use September's corresponding default when discussing prompt sensitivity. Do not compare different months as if only the prompt changed or interpret a difference in significance as a test of the difference. This exercise cannot show that buyers delegate real purchases, that a platform badge replaces a recommendation from a trusted person, or that consumers benefit. Model versions, the fixed product sets, prompts, failed trials and simulated interface all limit generalization.

[Research code](https://github.com/mycustomai/ACES) and [ACE-BB stimuli](https://huggingface.co/datasets/My-Custom-AI/ACE-BB/tree/8f02aa2f4e99c4129304cf85dad4d78446f98a59) describe the simulation. We verified the tables and predictions. We did not recover every individual model response or refit the authors' regressions.

## Reproduce the checks

Run from this directory with Python 3.10+ and Poppler's pdftotext. No model calls or credentials are needed.

```sh
curl --fail --location https://arxiv.org/pdf/2508.02630v3 --output /tmp/aces-v3.pdf
python3 verify.py /tmp/aces-v3.pdf
```

The [Columbia Business School mirror](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/2508.02630v3.pdf) matched the arXiv PDF byte-for-byte on 20 December 2026 UTC. SHA-256 `b177e7e82a6fb653b80b0247e53eb496ae3b2ab5d1f87a67a0e115ee27bd227a`. The checker requires this exact version for the source audit. Running `python3 verify.py` without a PDF performs offline arithmetic and coverage checks and explicitly skips the source comparison.
