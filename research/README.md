# Evidence for five open questions

Data release of 20 December 2026 UTC · [Browse the charts](https://pedroodelvalle.github.io/economics-of-abundance/data/) · [Dados em português](https://pedroodelvalle.github.io/economics-of-abundance/pt/data/)

What remains scarce when intelligence becomes abundant? These are checks on parts of that question. The five [proposed tests](../hypotheses.md) are still open. This repository contains no private customer data.

| Question | Relevant evidence and source files | What would settle more of it? |
| --- | --- | --- |
| Where do the hours go? | [World employment](work/WDI.md), [US history](historical/), [time with AI](work/METR.md), [support agents](work/QJE.md) | Observe task hours, quality, workload and time off at the same workplaces before and after adoption. |
| Who gets seen? | [Netflix hours](netflix/), [Spotify playback](spotify/) | Follow creators as well as titles with exposure windows, formats and markets held constant. |
| Whose advice counts? | [Store badges](aces/), [human and AI choices](abxlab/), [customer service](presale/) | Observe actual purchases and returns under random delegation with and without trusted advice. |
| Who keeps the savings? | [eBay accounts](ebay/), [o3 rates](cost/), [NVIDIA revenue](work/NVIDIA.md) | Measure costs, incremental sales and profits in the same markets. The three sources concern separate businesses and transactions. |
| Does a second partnership pay? | [Creator survey](creators/), [ad frequency experiment](yahoo/) | Randomize creator relationships at equal spend and compare incremental profit to a holdout. Neither study tests this directly. |

[Formal statements in Lean](erdos/) measure one piece of the infrastructure for scientific work. A statement may be available long before a solution.

## First answers and predictions

[Read our answers](https://pedroodelvalle.github.io/economics-of-abundance/questions/) · [Leia em português](https://pedroodelvalle.github.io/economics-of-abundance/pt/questions/) · [Dated register, arithmetic and scoring rules](forecasts/)

We expect the choice of store to move to assistants faster than the choice of a personal gift. In markets with several interchangeable sources of demand, an effective introduction can still command a low fee. The [five tests](../hypotheses.md) now give a direction, scope, rival explanation and evidence that would make us revise each answer. The register includes five point forecasts for 2027 and two statements about future survey responses. No one should mistake their historical checks for a record of real-time forecasts.

| Additional check | Why it matters |
| --- | --- |
| [Same number of titles](netflix/#what-if-the-list-stayed-the-same-size) | In the first half of 2026 the top 1% took a larger share than one year before. At the same group size as in 2025 the share fell. We check all four year-over-year pairs. |
| [Time use at work](timeuse/) | An experiment distinguishes email time from activity outside usual hours. App time does not identify paid time. |
| [Family and friends in Brazil](bonds/) | The 1991–92 questionnaire mentions acquaintances. Fieldwork for the international 2022 label took place in 2018. |
| [Shopping under pressure](urgency/) | People had to pick an assistant. Study 2B, which allowed neither, failed our numerical reconciliation and stays out of the chart. |
| [Maize prices in western Kenya](pass-through/) | Prices and volume responded to a cost cut. The seller's net gain cannot be read off the price change. |
| [Familiar names in ads](social-ads/) | Responses changed when the ad showed two names. This is evidence for a rival explanation, not a comparison of repeat creators or a sales test. |

## Who decides what we buy?

[Read the note](agency/choice.md) · [Ler em português](agency/choice.pt-BR.md) · [Sources, exclusions and scenarios](agency/README.md) · [Proposed experiment](agency/protocol.md)

The new work extends the agents question. A person may keep the right to approve payment even as a ranking system changes which products they see.

| Evidence | Scope |
|---|---|
| [United States](ccia/) and [Brazil](brazil/) | Two different questions about willingness to delegate. Keep the bases and response options separate. |
| [Store and product choice](ccia/choice.md) | In the same US survey, reported influence on the brand or product was at least as common as reported influence on the store. Both questions used the smaller base of people who had shopped with AI. |
| [Agent trading pilot](deal/) and [matched product choices](twins/) | Consequential trades among volunteers, then a separate comparison of product predictions with a popularity rule. |
| [Book choices](salvi/) and [gifts](gifts/) | An incentivized selection and stated intentions about getting advice. |
| [Relationships](ties/), [reply attribution](heard/), [status](status/) and [peer adoption](peer-ai/) | Open answers, a randomized label, a paid offer and experimental valuations. These measure different mechanisms. |
| [Final consumption shares](consumption/) | Who records an expenditure in national accounts. |
| [Forecasting tournament](xpt/), [researcher survey](grace/) and [two US samples](extinction/) | Distributions of subjective judgments. Different events and horizons. |

## What we checked

- **Recalculated from public observations.** We re-ranked all six Netflix workbooks twice, re-counted twelve historical catalogue snapshots and re-estimated METR's completion-time model from the released file. The model check includes a second calculation of its uncertainty and alternative treatments of missing data. We cannot audit records the original researchers excluded.
- **Reconciled reports.** We matched 105 world employment cells across the World Bank API and three bulk exports. We checked all Spotify, eBay, NVIDIA and o3 inputs against the publications listed with each extract. Two documents from one issuer still count as one source. The US employment transcription and exact 2025 eBay GMV check include manual steps.
- **Checked published tables.** The ACES, ABXLab, pre-sale support, Pew and Yahoo folders preserve the inputs used here. Their tests read individual cells from the original PDFs. Where records are unavailable, verification stops at the published tables and our arithmetic. The [support operation paper](work/QJE.md) is background reading only.
- **Limits on comparison.** We keep estimates in their original units and samples. The normal intervals we construct for the Yahoo campaign, pre-sale support, office applications and cost pass-through are pointwise approximations, using the published, rounded estimate ± 1.96 standard errors. They do not test the difference between two treatment effects. METR uses the reported HC3 convention on the log scale, then transforms both endpoints. No confidence bands were invented for series lacking standard errors.

## Reproduce this release

Use Python 3.10 or later at the repository root. The offline audit uses the standard library. It checks local data, test fixtures, arithmetic, invalid inputs, and the entire [site payload](series.json). It explicitly skips tests that require retrieving external files.

```sh
python3 -B research/verify.py
python3 -B research/derive.py > /tmp/abundance-series.json
cmp research/series.json /tmp/abundance-series.json
```

To repeat the source audit, use a temporary Python environment with [Poppler](https://poppler.freedesktop.org/) (`pdftotext`) and curl on the path. The second spreadsheet implementation uses openpyxl and SQLite. Run from the repository root.

```sh
python3 -m venv /tmp/abundance-audit-env
/tmp/abundance-audit-env/bin/python -m pip install openpyxl==3.1.5
/tmp/abundance-audit-env/bin/python -B research/verify.py --online
```

The full check repeats the offline suite, retrieves publisher files and checks the pinned records. It ran with 182 tests and no skips for this release. Live publishers can revise their data or remove a document. Investigate changes before updating a pin. The source notes record manual steps separately. Never silently replace a series with a new vintage.

[derive.py](derive.py) converts the checked tables into [series.json](series.json). The [bilingual registry](../src/content/datasets.ts) and [decision studies](../src/content/agency.ts) use that file for charts, tables and downloads. [Site tests](../src/lib/research.test.ts) check CSVs, the [acquisition share calculator](../src/lib/economics.ts), cited sources and archive boundaries. The [manual publication workflow](../.github/workflows/pages.yml) repeats the offline audit and site checks before deployment. Source verification is separate so a network outage cannot mutate a release.

## Corrections and exclusions

- **Spotify.** The 2019 catalogue included podcast titles and used a lower bound. A later call gave an approximate music count for a different period. We withdrew the claim that the same catalogue grew fivefold. The seven playback estimates count active accounts and include all content.
- **YouTube.** [Omdia](https://omdia.tech.informa.com/pr/2026/jan/youtube-reaches-29-billion-videos-as-music-and-shorts-dominate-viewing) dates a catalogue estimate to December 2025. We could not establish the precise watch-time window or re-rank source observations. Netflix measures a different platform.
- **Erdős.** The old five snapshots and AI attribution lacked a reproducible source chain. The current series has a new definition and URL. It concerns formal statements.
- **Astra.** [The provider's release](https://openai.com/index/introducing-gpt-6-3-astra/) describes an internal evaluation. Without item-level data we cannot repeat the comparison. We also withheld broad quality-adjusted price claims that would require combining unverified model evaluations and prices.
- **Original publications.** The [first article](https://github.com/Pedroodelvalle/economics-of-abundance/tree/f9744af2f17e6ff6d29759db0b94274f4989efdc) and [working draft](https://github.com/Pedroodelvalle/economics-of-abundance/tree/16bfc999dfa6151fedf7e02e36032da00a3dc396) retain their original wording. Source notes on the site identify later checks. If a problem changes the interpretation of a series, keep the previous record and document the correction.

AI assisted with source discovery, extraction, checks and translation. The checks are reproducible and have not been independently peer reviewed. Pedro Del Valle founded Conty and has a commercial interest in the distribution hypothesis. See [the disclosure](../README.md#author-disclosure) and [contribution guidance](../CONTRIBUTING.md).
