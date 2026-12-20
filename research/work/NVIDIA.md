# NVIDIA Data Center revenue, quarter ending in October

**Finding.** For the quarter ending in October 2026 NVIDIA reported 28 times the Data Center revenue it reported for the quarter ending in October 2022. The same company sells computing and networking products to customers using them for many kinds of work. Its sales cannot measure global AI investment, the price of intelligence, the cost of a useful answer or its customers’ profits.

**PT.** A NVIDIA faturou 28 vezes mais com data centers no trimestre encerrado em outubro de 2026 do que no mesmo trimestre de 2022. Uma pergunta continua em aberto. Quanto desse investimento reduziu o custo de uma tarefa para quem comprou os equipamentos?

## Five matched quarters

Read Part I, Item 1, Segment Information, the Data Center row within revenue by specialized market or market platform. Use the current-year **Three Months Ended** column. Quarterly financial statements are unaudited. Data Center is a market category. NVIDIA's reportable segments are Compute & Networking and Graphics. The press releases round more aggressively than the quarterly statements.

| End date | Fiscal Q3 | Data Center, USD m | Total revenue, USD m | 10-Q | Release, USD bn |
|---|---|---:|---:|---|---|
| 2022-10-30 | FY2023 | 3,833 | 5,931 | [Note 15](https://www.sec.gov/Archives/edgar/data/1045810/000104581022000166/nvda-20221030.htm) | [3.83](https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2023) |
| 2023-10-29 | FY2024 | 14,514 | 18,120 | [Note 15](https://www.sec.gov/Archives/edgar/data/1045810/000104581023000227/nvda-20231029.htm) | [14.51](https://investor.nvidia.com/news/press-release-details/2023/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2024/default.aspx) |
| 2024-10-27 | FY2025 | 30,771 | 35,082 | [Note 14](https://www.sec.gov/Archives/edgar/data/1045810/000104581024000316/nvda-20241027.htm) | [30.8](https://investor.nvidia.com/news/press-release-details/2024/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2025/default.aspx) |
| 2025-10-26 | FY2026 | 51,215 | 57,006 | [Note 13](https://www.sec.gov/Archives/edgar/data/1045810/000104581025000230/nvda-20251026.htm) | [51.2](https://investor.nvidia.com/news/press-release-details/2025/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2026/default.aspx) |
| 2026-10-25 | FY2027 | 107,610 | 115,844 | [Note 13](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm) | [107.6](https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-Third-Quarter-Fiscal-2027/default.aspx) |

For each row, the corresponding quarter in the next filing repeats the previous figure where available (four checks). Two quarterly tables linked by the [NVIDIA investor relations archive](https://investor.nvidia.com/financial-info/quarterly-results/default.aspx) corroborate the five Data Center amounts and all five total revenues. Both tables agree on the two shared quarters. All three presentations come from the same issuer. Agreement tests transcription and consistency across releases.

* [FY25 Q2 trends](https://s201.q4cdn.com/141608511/files/doc_financials/2025/Q225/Rev_by_Mkt_Qtrly_Trend_Q225.pdf), page 1. Eight quarters, newest first. SHA-256 `5c78971d7fdc44338a93014671a7922685e4402d6c68825d94fc0d48915533c8`.
* [FY27 Q3 trends](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Rev-by-Mkt-Qtrly-Trend-Q327.pdf), page 1. Eleven quarters, oldest first. SHA-256 `52c58e2f3552bcd41cd5d87589d117ab2196e3df851e53c4d89a752d12a8361e`.

The FY27 Q3 trends footnote and the accompanying 10-Q describe a FY27 Q1 change to market presentation and a FY27 Q2 reclassification from AI Clouds, Industrial, & Enterprise to Hyperscale. The company recast prior comparisons. Restrict comparisons to the aggregate Data Center row and report the caveat.

## Rules and provenance

Use nominal USD millions as reported. Convert to USD billions by dividing by 1,000 only for display. Keep source precision until the final display step. The quotient of the latest and earliest quarters is 107610 / 3833 = 28.074615…, or 28.07 times when rounded to two places. No annualization, inflation adjustment or sector extrapolation.

Read the linked 10-Q filings and issuer press releases on 20 December 2026 UTC. The five filing transcriptions in `raw/nvidia-q3.csv` contain numeric facts and URLs. I checked those cells directly against each public filing. The tests do not scrape SEC filings. `raw/nvidia-trends.csv` contains only the two numerical rows of each issuer PDF, transposed to one line per quarter per exhibit. Credit NVIDIA for all reported figures. No license for republication of the full documents has been assumed. Link to the original documents.

Run `python3 -B nvidia.py` and `python3 -B -m unittest -v test_nvidia` for offline checks with Python 3.9+. Use `CHECK_NVIDIA_SOURCE=1 python3 -B -m unittest -v test_nvidia` for a live, hash-pinned extraction from both NVIDIA documents including PDF comparisons. The optional online check requires Poppler’s `pdftotext` executable. New source files or revisions trigger rejection pending review.
