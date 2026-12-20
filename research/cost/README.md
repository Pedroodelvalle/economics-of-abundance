# One model, two API prices

We compare two price quotes for one supplier and one model. The source gives two observations, so we leave May blank. No interpolation or annualization.

**EN.** In June 2025, OpenAI cut both standard o3 token prices by 80%. The company said the model stayed the same. How much of the saving reached customers after teams paid for retries, tools and review?

**PT.** Em junho de 2025, a OpenAI reduziu em 80% os dois preços por token do o3. Segundo a empresa, o modelo continuou o mesmo. Quanto dessa economia chegou ao cliente depois de contar as novas tentativas, as ferramentas e a revisão humana?

| Nominal USD per million text tokens | April 2025 | June 10, 2025 |
|---|---:|---:|
| Standard input, uncached | 10.00 | 2.00 |
| Standard output | 40.00 | 8.00 |

## Evidence

1. OpenAI's [API changelog](https://developers.openai.com/api/docs/changelog) records the o3 launch on April 16, 2025 and the price reduction on June 10, 2025. The [model page](https://developers.openai.com/api/docs/models/o3) lists the snapshot `o3-2025-04-16` for o3. The [deprecation schedule](https://developers.openai.com/api/docs/deprecations) records shutdown on December 11, 2026, so these are historical prices.
2. OpenAI and Tribe AI's [model selection guide](https://developers.openai.com/cookbook/examples/partners/model_selection_guide/model_selection_guide), section 6.1, dates the table to April 2025. The low, medium and high effort rows for o3 all give the same two prices. The [archived notebook](https://github.com/openai/openai-cookbook/blob/e60a4251bb6e9a4cec1869ae474744d1acbcfb48/examples/partners/model_selection_guide/model_selection_guide.ipynb) is pinned to May 9, 2025, before the June change. Read markdown cell 56 (zero-based). The April table supplies a month, so the dataset deliberately avoids an exact day for the first price.
3. [OpenAI's announcement on June 10](https://community.openai.com/t/o3-is-80-cheaper-and-introducing-o3-pro/1284925), first post only, gives the new input and output rates, the 80% reduction and the supplier’s statement that the model was unchanged after inference optimization. The author [identified himself as OpenAI’s developer community lead](https://community.openai.com/t/introduce-yourself/45/967). Use his text. Ignore replies, generated captions and all prices for o3-pro. The model page independently repeats both new rates in its standard text token table.
4. These sources describe one seller's published terms. Agreement across its documents can detect transcription errors. It cannot independently establish realized bills, backend compute savings or identical answer quality. Historical performance was not re-tested.

## Computation

For each token direction separately, the percentage decrease equals `100 × (April quote − June quote) / April quote`. All prices use current USD for their dates. No combination of input and output, fixed token bundle or weight choice is required. Context is 200,000 tokens. The case excludes cached input, batch, flex, priority and negotiated terms, tool fees and ancillary customer costs. Reasoning effort and retries can change total token use even at a fixed quoted price.

`o3.csv` carries the two factual quotes, source URLs, snapshot and units. SHA-256 `51cb02293642c5946f22ffbf3b5d9fc93739cd1e50aca92c8c6c0d1a9ebda12b`. No full notebook, external text, user posts or other third-party documents need to be redistributed.

`o3.py` reads the pinned notebook as JSON, checks its SHA-256 (`4600eac55de52c77275a1bb4bc159d2ae65fadc4f17483432662326c2b13b6d2`), reads the June announcement's structured first post, validates both events through the release log and cross-checks the model page for snapshot, standard rates and units. Dynamic pages are checked by content, not whole-page hashes. The input and output prices must reproduce the seller's stated percentage change exactly. A changed or unavailable source requires review.

Use Python 3.9+ without additional packages. Verified on December 20, 2026 UTC.

```sh
python3 -B o3.py
python3 -B -m unittest -v test_o3
CHECK_O3_SOURCE=1 python3 -B -m unittest -v test_o3
```

## Scope of inference

The example holds the named model fixed according to the supplier. A standardized task, repeatable quality threshold, measured completion cost and representative mix of providers would be needed for a quality-adjusted industry index. This case answers a narrower question. Can a given model become cheaper to call before its replacement arrives?
