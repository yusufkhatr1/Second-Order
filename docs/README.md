# Data, methods and development

[Back to Second Order](../README.md)

## Run locally

Open [SecondOrder.html](../SecondOrder.html) locally for the standalone version. For development, open [index.html](../index.html) with the repository folders alongside it. Tap a chart or focus it and use the arrow keys. Home and End jump to the endpoints.

## Historical explorer

[Saved monthly observations](../data/data.js) start in January 2015. All four series are seasonally adjusted. The saved coverage required by the validator runs through November 2026 for labor and October 2026 for housing. Each series can advance independently.

| Series | Producer | Source units | Dashboard units |
| --- | --- | --- | --- |
| [CLF16OV](https://fred.stlouisfed.org/series/CLF16OV) | BLS | Thousands of people | Millions of people |
| [CIVPART](https://fred.stlouisfed.org/series/CIVPART) | BLS | Percent | Percent |
| [UNRATE](https://fred.stlouisfed.org/series/UNRATE) | BLS | Percent | Percent |
| [HOUST](https://fred.stlouisfed.org/series/HOUST) | Census Bureau and HUD | Thousands of units at an annual rate | Millions of units at an annual rate |

The overview compares the latest labor force month with the same month one year earlier. Supporting rates use those dates. Each indicator card uses its own latest month and 24-month sparkline. Annual changes use percent for levels and percentage points for rates. A missing value retains its calendar month and breaks the line. The selected chart range also sets the CSV export range. Exports retain source units. The 1Y view and CSV include the same month a year ago and all 12 months since then. The longer views retain 36, 60 or 120 observations.

In January 2026, BLS updated the population weights used in its household survey. [BLS Table B](https://www.bls.gov/news.release/archives/empsit_03062026.htm#:~:text=Table%20B.%20December%202025-January%202026) puts the effect on the labor force estimate at −1,417 thousand people. Earlier published levels retain the old weights. The dashboard flags this break and uses published values throughout. Differences across January 2026 include the effect of the change in measurement.

## Labor force scenario

For each year, add up the annual differences in net immigration relative to baseline through that year. Multiply this cumulative difference by the eligible share and the participation rate. For example, five annual reductions of 100 people give `−500 × 0.80 × 0.625 = −250` participants in year five.

The inputs are illustrative. The model holds both shares constant and assumes each cohort remains in the population. It ignores aging, mortality, subsequent departures and behavioral responses. The output measures a difference in people relative to baseline. It cannot predict employment or job creation.

## Historical investigations

- [Migration and rent burden](../investigations/housing/README.md) covers the two county extracts, reporting periods and rates.
- [Oil, inflation and spending](../investigations/oil/README.md) documents the EIA, BLS and BEA monthly series, episode dates, index bases and year-over-year CPI calculations.
- [Washer tariffs](../investigations/washer/README.md) documents the BLS price categories, policy dates and sensitivity to the starting month.

Each investigation keeps its source extract, transformation code and derived values together. The build checks the oil and washer CSVs against their saved inputs and joins the county extracts before generating the chart data, README figure and standalone dashboard.

## Verification

Run from the repository root with Node.js 22 or newer. The offline checks require no package installation or API key.

```sh
node scripts/check.js
```

This checks generated files, runs the Node tests and runs Ruby refresh fixtures when Ruby is available. Use `node scripts/check.js --require-ruby` to require every suite. Use `node scripts/build.js` after editing sources and `node scripts/build.js --check` to check output without writing files.

For browser tests, run `python3 -m http.server 8000 --bind 127.0.0.1` and open the pages below. They exercise both builds at 1280, 390 and 320 pixels.

| Page | Coverage |
| --- | --- |
| [Overview](http://127.0.0.1:8000/tests/overview.html) | Search, all 16 indicator and range combinations, CSV, missing values and keyboard controls |
| [Simulator](http://127.0.0.1:8000/tests/timing.html) | Annual differences, rounding, year selection, invalid inputs and reset |
| [Washer tariffs](http://127.0.0.1:8000/tests/washer.html) | Navigation, baseline selection and exports |
| [Oil](http://127.0.0.1:8000/tests/oil.html) | Linked charts, keyboard and synthetic touch inputs, tables and downloads |
| [Housing](http://127.0.0.1:8000/tests/housing.html) | Year controls, migration rates, rent burden, margins, permits and navigation |

Check touch scrolling on a physical device and spoken values with a screen reader separately.

## Refresh the explorer

Run `ruby scripts/refresh.rb --dry-run` with network access and Node.js on PATH to compare all four FRED downloads with the saved snapshot without writing files. The JSON report lists the last month in each version, all gaps in the download and each changed month with its old and new values.

Only changes between two numbers count as revisions. The report lists new months (`added`), lost observations (`missing`) and restored observations (`filled`) separately from revisions. Each delta is the downloaded value minus the saved value. Rate differences use percentage points. The largest revision retains its sign and uses the earliest month in an absolute tie.

Run `ruby scripts/refresh.rb` to download again and replace the snapshot. FRED can change between requests. Both commands reject malformed or shorter histories and validate the full candidate. Calendar months must be consecutive, with explicit nulls for gaps and a numeric last observation. Values must be finite and nonnegative. Rates cannot exceed 100%.

Review the changes in `data/data.js` for revisions and freshness. Run `node scripts/build.js` and then `node scripts/check.js --require-ruby`. The refresh leaves the historical investigation extracts unchanged.
