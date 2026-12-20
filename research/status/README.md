# Does the card itself matter?

An Indonesian bank offered existing Gold customers the same upgrade for an extra 360,000 rupiah per year. The credit limit, benefits, services and need for a replacement card were the same. Some customers would receive another gold-colored card. Others would receive a distinctive Platinum card.

Among the people reached, **37 of 271** accepted the Gold benefits upgrade (13.7%). **124 of 564** accepted one of the two Platinum offers (22.0%). The difference was **8.33 percentage points**, with a heteroskedasticity-robust standard error of **2.72 points**. The study's permutation test reports *p* = 0.004 for this pooled comparison.

## Two checks on the interpretation

* The standard Platinum offer told customers they had been selected at random. It attracted 59 of 281 (21.0%). The alternative script described recipients as top customers and attracted 65 of 283 (23.0%). The difference of 1.97 points has a standard error of 3.49 points. The authors report *p* = 0.549. This experiment leaves considerable uncertainty about the extra effect of praise.
* A separate experiment offered existing Platinum holders a chance to request an offer for a proposed Diamond card. When callers mentioned that eligibility for Platinum had expanded to lower-income customers, 17 of 42 expressed interest (40.5%), versus 11 of 51 in the comparison group (21.6%). Interested customers agreed to a charge of 10,000 rupiah to receive a formal offer once launched. This records interest in a future product. The raw difference is imprecise at 18.91 points (SE 9.62, authors’ *p* = 0.068). The adjusted estimate was 20.58 points (SE 9.67, authors’ *p* = 0.032). Inference at the 5% level depends on the specification.

## Design and limits

The September 2015 experiment randomized 1,260 eligible Gold customers individually within income and current-fee strata. Each arm had 420 assignments. The callers reached 271, 281 and 283 respectively. Pooling the two Platinum arms follows the paper's stated plan. The standard Platinum vs Gold comparison holds the selection wording constant. Its difference was 7.34 points (SE 3.21, authors’ *p* = 0.025).

The March 2016 experiment assigned 90 existing Platinum customers per arm and reached 51 and 42. We use the paper's reached samples of 835 and 93. Unreached people have no observed decision. Differential reach, particularly in the smaller experiment, can affect the comparison.

The first experiment measures acceptance of a paid offer. Whether people ultimately used the card and how often they displayed it are separate questions. Appearance, brand, sales language and expectations about recognition can all matter. The treatment does not isolate any one motive. The bank's transaction data were withheld under a confidentiality agreement. We omit the observational comparison of spending in social settings. These experiments cannot establish a permanent preference or predict how demand will respond to abundant AI.

## Sources

[Bursztyn, Ferman, Fiorin, Kanz and Rao (2018), Quarterly Journal of Economics 133(3), 1561–1595](https://doi.org/10.1093/qje/qjx048). See the [published paper](https://home.uchicago.edu/~bursztyn/Status_Goods.pdf), pp. 1569–1574, Figure II and Table I, and pp. 1582–1585, Figure IV and Table III. [Trial registration](https://www.socialscienceregistry.org/trials/828). The [Harvard Dataverse replication archive](https://doi.org/10.7910/DVN/UXMULN) is version 1.1, released 6 July 2018 under CC0 1.0. That designation applies to the archive. The published article remains with its publisher.

[sources.csv](sources.csv) lists the source URLs, locators and SHA-256 digests. [reported.csv](reported.csv) records the paper's displayed results, converted to percentage points. The permutation *p* values are transcribed. They are not recomputed here. The authors’ Table I permutation script includes age in the observed adjusted model but omits age from the simulated regressions. We therefore emphasize the raw comparison and show both coefficients and standard errors independently.

## Calculation

[arms.csv](arms.csv) records assignments, reached customers, affirmative decisions and affirmative decisions per 100 reached. The Platinum pooled row repeats the standard and merit arms combined. Count either the separate arms or the pooled row. [effects.csv](effects.csv) reports differences in percentage points and robust standard errors to three decimals. All calculations use unrounded observations.

1. Read Experiment1.dta and Experiment2.dta. Use the authors’ exclusion flag, check that it matches missing decisions, and retain the original assignments for response counts. Use decision and Y for the first and second experiment respectively.
2. Estimate a linear probability model with intercept and treatment. In experiment 1, add stratum and caller indicators, credit limit, gender, Muslim indicator, Jakarta indicator and age for Table I column 2. In experiment 2, adjust for income, credit limit, gender, Muslim indicator, Jakarta indicator and age for Table III column 2. The first comparison pools both Platinum arms. Figure II contrasts use just the two relevant arms.
3. Residualize outcome and treatment against the intercept and controls. If x is residualized treatment, e the full regression residual, n the sample size and k the number of fitted parameters, use HC1 variance `[n / (n − k)] × sum(x² e²) / sum(x²)²`. Multiply estimates and standard errors by 100. Check the effects, sample sizes and available standard errors against the printed paper.

## Reproduction

Run from this directory with Python 3.10 or later and its standard library.

```sh
python3 -B test_method.py
python3 -B reproduce.py
```

The first command works offline. It independently checks raw effects and HC1 errors from counts, exercises adjusted regression on synthetic data and rejects missing decisions, rank failures and altered source bytes. The second verifies all six hashes before reading either data file and recomputes both output tables. It never executes downloaded scripts. Use `--directory /path/to/inputs` for files named as in the manifest, or `--print-csv` to inspect candidate output.
