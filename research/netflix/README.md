# How concentrated was Netflix watch time?

The 100 largest individual entries accounted for 19.07% of the watch hours in individually listed entries in the first half of 2026. One year earlier, the share was 19.00%. The intervening half-year was higher at 20.38%. A larger number of listed entries does not move in lockstep with the top 100 share in this short series.

## What this comparison can tell us

This is a descriptive global series for one streaming service. It measures watch hours allocated to published entries. We cannot observe the number of distinct viewers, creators or eligible unlisted titles, how much time each viewer spent, or what they saw recommended. A film, season, special or episode can be a separate line. One producer or franchise may occupy many lines. Different works can also share a title. No deduplication by text is appropriate for this measure.

Each half-year has a new ranking. Differences in release timing, runtime, rights, audience size, markets, and format mix affect these comparisons. This design cannot isolate the effect of a larger catalogue, AI or a recommendation algorithm. Testing that mechanism would require comparable audiences, formats, release ages and an independently measured supply of eligible titles.

## Inputs

The [source manifest](sources.csv) contains the dated Netflix releases, links to the original XLSX downloads, retrieval date in UTC and exact SHA-256 digests. These are publicly downloadable company reports. We found no explicit open-data licence in the releases. For this reason, the accompanying material contains source links, aggregate findings and replication code. Netflix hosts the original files.

The window covers all six consecutive reports with separate television and film sheets from July 2023 through June 2026. The [January–June 2023 release](https://about.netflix.com/en/news/what-we-watched-a-netflix-engagement-report) used one combined sheet, listed titles with more than 50,000 hours viewed and had no Views column. We exclude it. [July–December 2023](https://about.netflix.com/en/news/what-we-watched-the-second-half-of-2023) introduced separate sheets and the views metric, hours divided by runtime. The later workbooks describe a 50,000-view reporting threshold for separate entries. We cannot confirm the identical inclusion policy for every earlier release.

## Counting rule

1. Read both worksheets for each half-year. Row 6 gives headers. Read the entry name from column B and integer Hours Viewed from column E starting at row 7. Keep entries available in some countries as well as those available globally. The column G Views metric determines neither the weight nor the ranking.
2. Pool both sheets. Keep every individually named row, including repeated titles. Remove blank rows, footnotes, Other Shows and Other Movies. These grouped rows appear only in the final two reports. Their hours are recorded separately in [aggregates.csv](aggregates.csv). A blank grouped-hours field means no aggregate was present in that file.
3. Sort all named rows by published hours in descending order. Divide the sum of the first 100 by the sum of every named row and multiply by 100. Repeat using the smallest integer k covering at least 1% of the named rows, which varies from 156 to 174. Keep exactly the specified number of rows. Equal hours are interchangeable at a cutoff. The two pairs of boundary columns in the CSV show that no tie crosses either cutoff.
4. Retain integer hours and round percentages only at the end to two decimals, with halfway cases rounded up. All included hours occur in multiples of 100,000. Small movements should be read with caution. The percentages are exact arithmetic on reported values, not precision claims about underlying unrounded watch time.

## Sensitivity to the unlisted tail

The 2025 H2 workbook footnotes in Shows B7754 and Movies B8732 give the grouped hours for 2024 H2. The 2026 H1 workbook footnotes in Shows B8202 and Movies B9186 provide the equivalent figure for 2025 H1. The last two workbooks give grouped hours directly in column E, in rows 7752 and 8730 for 2025 H2 and rows 8200 and 9184 for 2026 H1. In 2026 H1, Other Shows also includes all video podcasts.

Adding these amounts **only to the denominator** gives a sensitivity check for the four periods with available totals. The numerators and list of named entries remain fixed. We cannot rank titles inside these aggregates. The same adjustment is unavailable for the first two periods.

| Period | Grouped hours | Combined hours | Top 100 share | Upper 1% of named rows |
| --- | ---: | ---: | ---: | ---: |
| 2024 H2 | 581,200,000 | 94,696,300,000 | 18.58% | 23.57% |
| 2025 H1 | 662,600,000 | 95,849,100,000 | 18.87% | 24.34% |
| 2025 H2 | 757,200,000 | 96,207,800,000 | 20.22% | 25.58% |
| 2026 H1 | 859,900,000 | 97,664,500,000 | 18.91% | 25.01% |

## Verification

From this directory using Python 3.10 or later, run the offline checks and then the source-level check. Both use the standard library.

```sh
python3 test_method.py
python3 reproduce.py
```

The first command tests rounding, ties, row counts, invalid inputs and published aggregate ratios. It also compares the original releases’ headline totals with the sums, allowing for the stated precision and grouped hours. The second downloads all six workbooks in memory, rejects any changed digest, validates the worksheets and recomputes every field. To use a local set of the six unmodified files, save them as 2023H2.xlsx through 2026H1.xlsx and pass `--directory /path/to/files`. The optional `--print-csv` flag writes candidate results to standard output.

An independent implementation in [crosscheck.py](crosscheck.py) was also run using openpyxl 3.1.5 and SQLite. It identifies named entries through numeric Views, ranks by Hours Viewed using SQL, verifies both cutoff pairs and exact rounded shares, and recomputes the sensitivity table. It takes the same optional directory argument.

```sh
python3 crosscheck.py
```

The two implementations share the original company reports. Agreement checks extraction and arithmetic. It cannot independently verify Netflix’s underlying playback logs.
