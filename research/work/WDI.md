# Employment by sector, world

**Question.** Which sector employed the largest share of workers worldwide? This describes where people worked. It cannot tell us how AI changed the tasks they performed.

**Result.** In the World Bank's 16 December 2026 release of ILO estimates, services account for 35.4% of world employment in 1991 and 50.6% in 2025. The point estimate exceeded half in 2019, dipped below it in 2020–23, then exceeded half again in 2024 and 2025. The observations are estimates near a numerical threshold. These small crossings need not be statistically distinguishable from 50%.

**PT.** No mundo, os serviços respondiam por 35,4% do emprego em 1991 e por 50,6% em 2025, segundo estimativas da OIT. Uma contadora pode passar a semana orientando clientes em vez de conferir recibos e continuar no mesmo setor. Para saber como ela usa as horas que ganhou com a IA, precisamos acompanhar as tarefas.

## Provenance and reuse

Credit the International Labour Organization (ILO), ILO Modelled Estimates database (ILOEST), disseminated through World Bank, World Development Indicators (WDI), source 2. The WDI metadata date their retrieval from ILOSTAT to 17 January 2026. We retrieved WDI on 20 December 2026 UTC. This dataset's World aggregate (WLD, API code 1W) covers every year from 1991 through 2025. Each observation is the share of total employment by sector of economic activity, both sexes combined. The API contains no standard errors or confidence bands for these estimates. The historical series for the United States has a different population and methodology. Keep the series separate.

| Sector | WDI definition and license | WLD time series |
| --- | --- | --- |
| Agriculture, forestry, fishing and hunting | [SL.AGR.EMPL.ZS](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.AGR.EMPL.ZS) | [World Bank Data](https://data.worldbank.org/indicator/SL.AGR.EMPL.ZS?locations=1W) |
| Industry, including construction, mining and utilities | [SL.IND.EMPL.ZS](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.IND.EMPL.ZS) | [World Bank Data](https://data.worldbank.org/indicator/SL.IND.EMPL.ZS?locations=1W) |
| Services | [SL.SRV.EMPL.ZS](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/SL.SRV.EMPL.ZS) | [World Bank Data](https://data.worldbank.org/indicator/SL.SRV.EMPL.ZS?locations=1W) |

The WDI metadata specify [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) for each series. Changes by The Economics of Abundance consist of selecting WLD, transposing the years and rounding for presentation. The WLD aggregate is the weighted series published by the World Bank. We do not average country percentages or infer a missing sector as a residual.

The [ILO model](https://ilostat.ilo.org/resources/concepts-and-definitions/ilo-modelled-estimates/) combines national reports with estimated missing observations and projections. Estimates can be revised. Employer activity defines sector. No occupation mix, worker transitions, working hours, task composition or exposure to AI can be recovered from these three percentages. Coverage differences across surveys include self-employment, unpaid family work and the military.

## Reproduction

Run in this directory with Python 3.9+ and its standard library. For completely offline verification, use the first two commands. The third also checks the live WDI API and extracts World from three ZIP downloads without writing to the archive.

```sh
python3 -B wdi.py
python3 -B -m unittest -v test_wdi
python3 -B wdi.py --online
```

1. Keep the [original API response](https://api.worldbank.org/v2/country/WLD/indicator/SL.AGR.EMPL.ZS;SL.IND.EMPL.ZS;SL.SRV.EMPL.ZS?source=2&format=json&per_page=500) as `raw/wdi.json`. Validate the release date, one complete page, series IDs, aggregate, labels, flags, year cells and percentage bounds. The 93 pre-1991 nulls remain unavailable. No interpolation, backfill or zero substitution.
2. From three separate WDI bulk exports ([agriculture](https://api.worldbank.org/v2/en/indicator/SL.AGR.EMPL.ZS?downloadformat=csv), [industry](https://api.worldbank.org/v2/en/indicator/SL.IND.EMPL.ZS?downloadformat=csv), [services](https://api.worldbank.org/v2/en/indicator/SL.SRV.EMPL.ZS?downloadformat=csv)), select only World and archive full-precision cells in `raw/wdi-bulk-world.csv`. Compare all 105 published values exactly with decimal arithmetic. The formats check transcription and parsing, not the validity of the underlying ILO model. They share one upstream source.
3. Verify the sector sums differ from 100% by no more than 0.00001 percentage point before rounding. This invariant applies to this specific snapshot. The largest discrepancy is 0.00000330096 percentage point in 1992. Emit all 35 years at original precision. The optional `--places 1` display rounds each value independently, half up. For example, 25.8 + 23.7 + 50.6 = 100.1 in 2025. Keep the original estimates.
4. Online checks fail on a new WDI vintage. Treat that as a review trigger. Keep the dated snapshots and tests to reproduce this release.

SHA-256 pins in `wdi.py` protect the archived inputs. No network request is made without `--online`.
