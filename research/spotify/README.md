# Spotify streaming hours per monthly active account

Spotify reported 73 billion streaming hours in 2019 and 211 billion in 2025. Its active audience also grew. Dividing annual hours by twelve times the average of four quarter-end audience counts gives **25.1 hours per month in 2019** and **24.8 in 2025**. The seven annual estimates range from 24.3 to 25.1 hours.

## What goes into the estimate

* The numerator is worldwide hours of content streamed in a calendar year, in billions. Spotify reports the total across content formats.
* The denominator approximates account-months. Each quarter-end count in millions includes ad-supported and premium accounts with any positive consumption in the preceding 30 days. One person may have multiple accounts.
* Let H be the annual total and M1 through M4 the four quarter-end counts. We compute `H × 1,000 / (3 × (M1 + M2 + M3 + M4))`. The factor of 1,000 converts billions to millions. We retain the exact average of the four reported counts and round only the final estimate to the nearest tenth, with ties rounded up.

Spotify reports totals in whole billions of hours and audience counts in whole millions. Quarter-end snapshots miss within-quarter changes. In a growing market they can overstate the average monthly audience and understate the ratio. The mix of content, markets and accounts changes across years. Playback can also occur in the background. Small differences should be interpreted cautiously.

The estimate describes aggregate playback per active account on one service. It cannot tell us how an individual changed behavior, how concentrated listening was, or how much attention was available elsewhere. The reports do not establish a causal effect of catalog growth or AI.

## Source trail

[filings.csv](filings.csv) records the figures transcribed from Spotify Technology S.A. disclosures filed with the US Securities and Exchange Commission. All source links are direct. The [annual reports](https://investors.spotify.com/financials/default.aspx) use Item 4.B for the annual total (search for “our audience streamed”) and Item 5 for the December MAU count and definition. Each interim report gives two counts in the “MAUs were” sentence for the current quarter and the same quarter one year earlier. The 2020, 2021, 2023 and 2025 filings cover every March, June and September from 2019 through 2025. Overlapping observations must agree.

[sources.csv](sources.csv) lists the matching Spotify investor PDFs, one-based physical PDF pages, retrieval dates in UTC and SHA-256 digests. Annual reports supply annual hours and December MAUs. Earlier shareholder letters list MAU growth and the current total. Interim filings give current and prior-year snapshots, including June 2020 in the June 2021 filing. For 2022 onward, page 7 of each fourth-quarter shareholder deck lists the previous December and all four quarters of the reporting year.

These are two routes to the same company's disclosures. Agreement checks transcription and units. We have no independent access to the underlying usage logs. [aggregates.csv](aggregates.csv) contains the seven annual calculations and all inputs. The publisher hosts the original documents. This package contains only reported figures, source references and replication code.

## Reproduction

Run from this directory with Python 3.9 or later. The first two commands work offline with the standard library.

```sh
python3 -B reproduce.py
python3 -B test_method.py
python3 -B crosscheck.py
```

Use `python3 -B reproduce.py --print-csv` to print the table. The last check requires Poppler's `pdftotext` (tested with 25.04.0). It downloads 19 PDF files, verifies their hashes before parsing, checks all seven totals and 28 quarterly counts against the filing transcription and recomputes the estimates with integer arithmetic. For offline verification, use `python3 -B crosscheck.py --directory /path/to/files` with a file named `doc_id.pdf` for each source. A changed hash, missing disclosure or inconsistent value requires a fresh source review.
