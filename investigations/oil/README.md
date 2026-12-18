# Oil, inflation and US consumption

How did gasoline prices, inflation and spending move when Brent fell in
2014–15 and rose in early 2022? The table compares selected months. The
[monthly CSV](comparison.csv) continues through December of each episode
to show what happened after those endpoints.

| Window | Brent | US regular gas | Headline CPI YoY at end | Core CPI YoY at end | Real PCE | Real PCE excluding food and energy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Jun 2014 to Jan 2015 | −57.28% | −42.69% | −0.09% | +1.65% | +2.36% | +2.20% |
| Jan to Jun 2022 | +41.84% | +48.69% | +9.06% | +5.92% | +0.90% | +1.36% |

Headline inflation was slightly negative in January 2015 while core
inflation remained positive. In June 2022 both were positive and headline
inflation exceeded core inflation. Real personal consumption expenditures
(PCE) grew in both windows.
The data cannot isolate an oil effect. Seasonal demand can move gasoline
prices, and income and other changes can affect aggregate spending. Core
CPI excludes food as well as energy, so the headline–core gap cannot
measure oil's contribution.

## Sources

[fred.csv](fred.csv) contains monthly observations retrieved December 17,
2026 (Pacific) from the following FRED tables. These historical values can
be revised. The snapshot does not reconstruct what was known at the time.

| Source | Series | Units and adjustment |
| --- | --- | --- |
| EIA | Europe Brent spot [MCOILBRENTEU](https://fred.stlouisfed.org/data/MCOILBRENTEU) | USD per barrel, unadjusted |
| EIA | US regular gasoline, all formulations [GASREGM](https://fred.stlouisfed.org/data/GASREGM) | USD per gallon, unadjusted |
| BLS | US city average CPI-U for all items [CPIAUCNS](https://fred.stlouisfed.org/data/CPIAUCNS) and all items less food and energy [CPILFENS](https://fred.stlouisfed.org/data/CPILFENS) | 1982–84 = 100, unadjusted |
| BEA | Real PCE [PCEC96](https://fred.stlouisfed.org/data/PCEC96) and real PCE excluding food and energy [DPCCRX1M020SBEA](https://fred.stlouisfed.org/data/DPCCRX1M020SBEA) | Billions of chained 2017 dollars at seasonally adjusted annual rates |

To reconstruct the extract, retain each series ID, observation month
(`YYYY-MM`) and value at source precision for June 2014 through December
2015 and January through December 2022. For both CPI series also include
the same months one year earlier. Keep each series and month once, even
when a CPI reading serves as both current and prior. This gives 55
observations per CPI series and 31 each for the other four series.

## Reproduce offline with Node 22+

From the repository root, run the tests and compare fresh output with the
saved CSV. To check revised data, pass the path to a separate extract as
the first argument to `comparison.js` and inspect the differences.

    node investigations/oil/comparison.test.js
    node investigations/oil/comparison.js | diff -u investigations/oil/comparison.csv -

The script rejects missing, duplicate, unexpected or nonpositive readings.
It joins by series and calendar month without interpolation. Treat each
`base_month` as a separate group and leave the years between them blank.

- Price and spending indexes equal `100 × level / base level`. Subtract
  100 for the cumulative percent change since the base month. For example,
  Brent rose by `100 × (122.71 / 86.51 − 1)` = 41.844873…% through June
  2022. Round once for display. Use both published PCE aggregates directly
  and leave their changes unannualized.
- Each CPI rate equals `100 × (index / index one year earlier − 1)`.
  January 2015 headline inflation uses 233.707 and 233.916, even though
  January 2014 falls outside the chart window.
