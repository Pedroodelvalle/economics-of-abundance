# Would you let an assistant buy for you if a product might sell out?

When asked to imagine a rushed sale, **26.4%** chose automatic purchasing for at least four of six products. In a well-stocked scenario without time pressure, **6.6%** did. In both scenarios most participants stopped short of delegating that often.

Participants had to choose between two AI assistants. One suggested a purchase and left the final decision to the shopper. The other could complete the purchase automatically. **Participants chose between hypothetical modes. The experiment did not execute a purchase.** There was no option to decline both assistants.

## What was measured

Darius-Aurel Frank, Michał Folwarczny and Tobias Otterbring, [Consumer Acceptance of High-Autonomy AI Assistants Is Driven by Perceived Benefits in Online Shopping Settings Characterized by Scarcity](https://doi.org/10.1002/mar.70074), *Psychology & Marketing* 43(3), 538–555. Published online October 28, 2025 and in the March 2026 issue. See [Study 2A, §§7.1–7.2.2, pp. 545–546 and Figure 2](https://onlinelibrary.wiley.com/doi/full/10.1002/mar.70074).

Study 2A assigned 201 US Prolific participants to one of two online scenarios. The scarcity prompt combined Black Friday, limited supply and time pressure. The control described ample stock, variety and time. The paper specifies random product order but does not explicitly describe random assignment to these two scenarios. It gives no field date for Study 2A. The contrast cannot isolate urgency, stock levels or sale framing.

| Participant chose automatic purchase | Control | Scarcity | Pearson χ², 1 df | Reported p | Cramér's V |
|---|---:|---:|---:|---:|---:|
| At least once in six choices | 57.1% | 77.3% | 9.30 | 0.002 | 0.22 |
| At least four times in six choices | 6.6% | 26.4% | 13.54 | <0.001 | 0.26 |

The two rows use the **same 201 participants**. The stricter threshold is a subset of the first. Treating all 1,206 product choices as independent observations would inflate the sample. The percentages refer to people, without estimating the fraction of purchases delegated, authorization of payments or real-world market share. Neither test establishes how representative these participants are of other shoppers.

## Checks and limits

`urgency.csv` contains only reported values for Study 2A. `min_auto_choices` is the inclusive cutoff. `n` is the full participant sample. `p_relation` distinguishes a printed value (`eq`) from an upper bound (`lt`). We checked the published percentages in the text against Figure 2 and performed the following arithmetic checks. The article supplies neither participant-level data nor group sample sizes in this section.

1. Enumerate every possible split of 201 participants into two nonempty groups. Assume unweighted integer counts, the same denominators for both outcomes and complete responses. For each printed percentage `p`, retain all counts `k` out of `n` for which `|100 × k/n − p| ≤ 0.05` percentage points. Include either possible outcome on rounding ties. Require the count for at least four to be no larger than the count for at least one.
2. Only one joint solution remains. In the control group it implies 52/91 and 6/91. In the scarcity group it implies 85/110 and 29/110. **These counts are inferred under the stated assumptions.** They serve as an internal check and are excluded from the chart CSV.
3. For each threshold the verifier constructs the 2×2 table of participants above or below the cutoff by condition. Pearson's uncorrected χ² agrees using both the determinant formula and a sum over expected cells. The one-degree-of-freedom tail probability is `erfc(sqrt(χ²/2))`. Cramér's V is `sqrt(χ²/201)`. Both rows reproduce the printed precision or bound. The source does not provide confidence intervals for these two proportions.

## Why the other studies are excluded

- **Study 1, pp. 544–545.** Google ad clicks measure interest in a message. The ads offered no real checkout and the test did not manipulate scarcity.
- **Study 2B, pp. 547–548.** A UK Prolific group of 325 imagined replacing a smartphone. It could choose a notification, automatic purchase or neither. The authors report a preference for notifications in both settings. The six printed shares do not yield any single unweighted integer table at this total under ordinary rounding to one decimal. Matching only the high-autonomy shares and χ² of 6.10 would imply groups of 163 controls and 162 under scarcity. Together with the printed notification share, this would leave 27/163 controls choosing neither, or 16.6%, where the paper prints 16.7%. That reconstruction gives V of 0.14 where the paper prints 0.13. The reason is unknown. We exclude the estimates and make no correction. Comparing the experiments cannot identify the effect of allowing an opt-out because several features changed.
- **Study 3A, pp. 548–549.** The 167 US Mechanical Turk respondents imagined buying a camera. The analysis relates stated intentions to perceived benefits in a factorial design.
- **Study 3B, pp. 550–551.** The 180 US Prolific respondents imagined shopping for a laptop. They chose between two modes and rated each. The authors model indirect effects through perceived benefits. These outcomes cannot establish what people would actually authorize.

## Source and reproduction

The [published PDF in Norway's national research archive](https://nva.sikt.no/registration/019cfc17212b-828eded8-6c0c-4ba3-a9f4-f39f7159baa8) is listed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The paper's data statement on p. 553 directs requests for original data to the corresponding author. We found no open response file. No microdata, original figure or PDF is redistributed. This is a verification of published aggregates.

Retrieved December 20, 2026 UTC. The verifier checks the [archive metadata](https://api.nva.unit.no/publication/019cfc17212b-828eded8-6c0c-4ba3-a9f4-f39f7159baa8) with an application/json request, requests a fresh link for file `a3fefe52-4158-4237-82f9-d74b34dde92c`, verifies the PDF and extracts the percentages and statistics in memory. A changed source requires review.

- PDF SHA-256 `78552076df614c6e6285011f1124bc2c54546e692d75bfb0f7f434f79fb07786`
- CSV SHA-256 `285590088a5a5c11b56aaf6604439c651a60ae70d5ae8e5d9e09ada5f0b1c977`

Run from this directory. Offline checks use Python 3's standard library. Source verification also needs Poppler's `pdftotext`.

```sh
python3 -B verify.py
python3 -B verify.py --download
```
