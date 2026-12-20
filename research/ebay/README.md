# What reaches the income statement?

How much does eBay earn for each $100 of merchandise volume? The answer depends on what we count. From 2024 to 2025, revenue per $100 rose from $13.77 to $13.94. Operating income per $100 fell from $3.10 to $2.86. Consolidated operating income also fell in absolute terms, from $2,318m to $2,277m.

## Source record

Use the fiscal years ended 31 December, US dollars in millions as reported. Read the two **Key Operating Metrics** comparisons in Item 7 and **Income from operations** in the Consolidated Statement of Income in Item 8. Checked on 20 December 2026 UTC.

| Period | Primary HTML filing | Second reading and extra check |
| --- | --- | --- |
| 2022–24 | [eBay 2024 Form 10-K](https://www.sec.gov/Archives/edgar/data/1065088/000106508825000037/ebay-20241231.htm) | [Company PDF, p. 44](https://ebay.q4cdn.com/610426115/files/doc_financials/2024/q4/eBay-10-K-2024.pdf#page=44) and [p. 65](https://ebay.q4cdn.com/610426115/files/doc_financials/2024/q4/eBay-10-K-2024.pdf#page=65) |
| 2023–25 | [eBay 2025 Form 10-K](https://www.sec.gov/Archives/edgar/data/1065088/000106508826000027/ebay-20251231.htm) | [Annual report, p. 43](https://www.sec.gov/Archives/edgar/data/1065088/000155278126000287/e26087_ebay-ars.pdf#page=43) and [p. 64](https://www.sec.gov/Archives/edgar/data/1065088/000155278126000287/e26087_ebay-ars.pdf#page=64). [2025 earnings release, pp. 2 and 7](https://ebay.q4cdn.com/610426115/files/doc_financials/2025/q4/eBay-Q4-2025-Earnings-Press-Release-FINAL.pdf) |

The duplicate fiscal years agree. These are different publications from one issuer. We manually checked the exact 2025 GMV and rate in both SEC formats. The release only confirms GMV rounded to $79.6 billion. The source audit checks this rounded value and both 2024 and 2025 income and revenue amounts programmatically, plus all three years in the 2024 filing. It fails on a changed file hash.

## Computation

* Gross merchandise volume (GMV) includes tax and shipping on paid transactions before adjustments for returns or cancellations. Use as-reported values throughout. Substituting currency-neutral GMV breaks the reconciliation.
* Divide net revenues by GMV and multiply by 100. Compare with eBay’s own take rate in every year. Use the same denominator for consolidated GAAP operating income. Round each ratio once to two decimal places, half up. Operating income divided by revenue would answer a different question.
* Revenue includes advertising and other services. Operating expenses, mix, accounting charges and currency movements can all change the ratios. Neither identifies incremental profit, individual seller fees, changes in manufacturing cost or bargaining power. The acquisition cost share in [the proposed test](../../hypotheses.md#distribution) has an entirely different denominator.

## Reproduce

Run in this directory. The first check needs only Python 3.10+. The second reads the two company PDFs with Poppler and leaves the published files untouched.

```sh
python3 -B verify.py
curl -fsSL 'https://ebay.q4cdn.com/610426115/files/doc_financials/2024/q4/eBay-10-K-2024.pdf' -o /tmp/ebay-20241231.pdf
curl -fsSL 'https://ebay.q4cdn.com/610426115/files/doc_financials/2025/q4/eBay-Q4-2025-Earnings-Press-Release-FINAL.pdf' -o /tmp/ebay-q425.pdf
python3 -B verify.py /tmp/ebay-20241231.pdf /tmp/ebay-q425.pdf
```
