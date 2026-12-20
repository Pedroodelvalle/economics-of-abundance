# World final consumption expenditure, 1970–2024

How large is the expenditure recorded for households and the institutions serving them? Who determined what to buy is a different measurement problem.

## Sources and scope

World Bank, World Development Indicators (WDI), world aggregate WLD, release dated 16 December 2026, retrieved 20 December 2026. [Households and non-profit institutions serving households](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NE.CON.PRVT.ZS) and [general government](https://databank.worldbank.org/metadataglossary/world-development-indicators/series/NE.CON.GOVT.ZS), each expressed as a percentage of GDP. [Terms of use](https://www.worldbank.org/en/about/legal/terms-of-use-for-datasets) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We select and reshape the data. No World Bank endorsement is implied.

- [API](https://api.worldbank.org/v2/country/WLD/indicator/NE.CON.PRVT.ZS;NE.CON.GOVT.ZS?source=2&format=json&per_page=500) → [frozen JSON](raw/wdi.json).
- [Household bulk export](https://api.worldbank.org/v2/en/indicator/NE.CON.PRVT.ZS?downloadformat=csv) and [government bulk export](https://api.worldbank.org/v2/en/indicator/NE.CON.GOVT.ZS?downloadformat=csv) → [two world rows](raw/bulk.csv). The two formats are a check on extraction from one provider.
- [Published pairs](world.csv) keep all decimal places. The chart rounds for display.

## Rule

Use the two WLD ratios as published. Require exact decimal agreement between both formats, including the pattern of missing observations. Of 1960–2025, the first ten years are blank in both series. The household figure for 2025 is missing. The 55 common years are consecutive. We never fill in 2025, infer one sector by subtraction or normalize these numbers to 100. Investment and net exports also enter GDP. Separate aggregates may differ in coverage, and later national accounts revisions can change earlier observations.

The household series includes non-profits and imputed items. Government spending may benefit individuals. See the [2025 System of National Accounts, pre-edit version](https://unstats.un.org/Unsd/nationalaccount/docs/2025_SNA_Pre-edit.pdf), paragraphs 9.45 and 10.31–38, on the distinction between paying for and receiving a good. This is conceptual context only. It does not imply that every source country has implemented that edition.

An order placed by a person and the same order placed by their software can fall into the same sector. These series cannot measure autonomous spending by machines, individual control, transaction counts or a shift in preferences.

## Reproduce

From `research/` run `python3 -B -m consumption.wdi` for the exact CSV and `python3 -B -m unittest -v consumption.test_wdi` for reconciliation and rejection cases. Set `CHECK_CONSUMPTION=1` to get fresh copies of all three exports. A different release date requires manual review.
