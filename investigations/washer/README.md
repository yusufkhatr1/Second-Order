# US appliance prices, January 2017 through August 2018

From January to June 2018, the laundry equipment CPI rose **12.45%** and
the other appliances CPI rose **2.22%**. Laundry equipment fell **5.07%**
in February relative to January. These monthly observations cannot isolate
a tariff effect. Seasonality and other price changes can affect both series.

| Monthly CPI-U series | Original base | Jan 2018 | Jun 2018 | Aug 2018 |
| --- | --- | ---: | ---: | ---: |
| Laundry equipment (`CUUR0000SS30021`) | 1982–84 = 100 | 90.708 | 102.001 | 99.390 |
| Other appliances (`CUUR0000SEHK02`) | Dec 1997 = 100 | 63.748 | 65.166 | 65.688 |

Both measure U.S. city average prices for urban consumers, in index points,
without seasonal adjustment. Laundry equipment covers washers, dryers and
combination units. BLS flags its smaller sample. Other appliances include
floor cleaners and small kitchen appliances. Use this category for context
only. The series have different bases, so compare changes within each series.

## Source and method

Retrieved December 16, 2026 (Pacific) from the [BLS housing file](https://download.bls.gov/pub/time.series/cu/cu.data.12.USHousing).
[bls.tsv](bls.tsv) retains the first four fields of both series for all of
2017 and 2018 with padding removed. Exclude annual averages (M13) and
stop at August 2018. Require one positive observation per series per month.
Missing or duplicate observations stop the check. No interpolation.

[prices.csv](prices.csv) pairs each raw value with
`100 × value / that series’ January 2018 value`. Subtract 100 from the
rebased index to get the percent change since January. For example,
`100 × (102.001 / 90.708 − 1)` rounds to 12.45%. Round only for display.

Verify the definitions using the BLS [series ID guide](https://www.bls.gov/cpi/factsheets/cpi-series-ids.htm),
[item codes](https://download.bls.gov/pub/time.series/cu/cu.item),
[item descriptions](https://www.bls.gov/cpi/additional-resources/entry-level-item-descriptions.htm)
and [June 2018 release](https://www.bls.gov/news.release/archives/cpi_07122018.htm)
(Table 2, heading and notes 2–3). Its 13.1% laundry increase compares
June 2018 with June 2017 (90.169), a different starting month.

## Reproduce from the repository root with Node 22+

Run offline to check the saved CSV, all 40 indexes, calendar, reported
endpoints, source formatting and rejection of invalid or incomplete data.

    node investigations/washer/prices.test.js
    node investigations/washer/prices.js

For an independent refresh, download the linked BLS housing file and
compare the output without overwriting the snapshot. An empty diff means
the window matches. Review any changes before replacing saved data.

    node investigations/washer/prices.js /path/to/cu.data.12.USHousing | diff -u investigations/washer/prices.csv -
