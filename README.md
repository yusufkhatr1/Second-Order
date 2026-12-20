# Second Order

Explore US labor and housing data, investigate oil prices and the 2018 washer tariffs, or compare five-year net migration scenarios.

## Run locally or in Codex Cloud

Use Node.js 22 or later. No package installation, API keys or network access required for tests.

    node check.js

This checks the offline build, runs all Node test suites and tests the refresh with temporary data if Ruby is installed. Use `node check.js --require-ruby` to require every suite. Browser checks remain separate.

Open `SecondOrder.html` for the self-contained dashboard. To inspect a monthly chart, tap a month or focus the chart and use the arrow keys. Home and End jump to the first and last months.

Open index.html in a browser for the historical explorer or serve the project folder with python3 -m http.server 8000 and visit http://localhost:8000.

## Data and assumptions

`data.js` is a saved monthly FRED snapshot of CLF16OV, CIVPART, UNRATE and
HOUST. Missing observations are null. The optional `ruby refresh.rb` command
uses the FRED graph CSV endpoint and requires network access and Node.js 22+
on your path. It checks the CSV columns and dates, rejects shorter histories
and runs the same snapshot checks as the build before replacing `data.js`.
Run `ruby refresh.test.rb` to exercise the refresh offline with temporary
files. After a live refresh, review revisions and run `node build.js` to
update the standalone dashboard.

Run `node snapshot.test.js` for offline data checks. Both `node build.js` and
`node build.js --check` validate the snapshot before processing any outputs.
Each series needs one row per month from January 2015, with an explicit
`null` for a gap so the chart keeps its calendar spacing. The last row must
have a value. Minimum coverage is November 2026 for labor and October 2026
for housing. Later releases can arrive independently. Values must be finite
and nonnegative, with rates at most 100%. These checks cover structure and
ranges. Compare with FRED separately to assess freshness or revisions.

labor.js estimates the change in labor force size relative to a baseline. Each annual net migration difference contributes once to the cumulative population difference. Fixed eligibility and participation shares convert the result to potential participants. This ignores aging, subsequent exits and behavioral effects. The test inputs are illustrative.

Open index.html with its sibling scripts in a browser. Below the historical chart, scenario.js uses labor.js to compare repeated and one-time migration changes against zero differences. Example shares are assumptions. Run node scenario.test.js for comparison and input checks.

Select a year in the scenario chart by click, tap or Tab to compare labor force differences. Bars share a zero baseline and scale to the largest absolute difference shown in the table. The chart, totals and table round once to the nearest whole person using the decimal percentages. Half-person ties round away from zero, so ±25 people at 58% eligibility and 100% participation display as ±15 in year one. The model keeps unrounded results.

## Oil comparison data

Run `node investigations/oil/comparison.test.js` to reproduce the
[2014–15 and 2022 comparisons](investigations/oil/README.md) from six saved
FRED series. The offline build checks the saved comparison CSV against those series
and embeds it in both views. Open the Energy question or use #oil. Switch
periods and inspect a month on any panel with a tap, arrow keys, Home or
End. The chart readouts and monthly tables show energy prices and real
spending as indexes with percent changes from June 2014 or January 2022.
CPI rates compare each month with the same month a year earlier.
The sources section includes the full CSV.

Run `node investigations/oil/chart.test.js` for chart and CSV checks.
With the local server running, open http://localhost:8000/tests/oil.html
to test both builds at 1280, 390 and 320 pixels.

## Washer investigation and offline build

Open SecondOrder.html in a browser and select Investigations to see all questions. Choose Trade for the washer study. Both builds also support the #washer fragment. Use the month buttons, tap the chart or focus it and press the arrow keys, Home or End. Change the base month to see the sensitivity of the comparison. The headline keeps its January baseline. Expand the sources section to export both raw and indexed monthly values for the chosen base.

The [data notes](investigations/washer/README.md) document the saved extract. The build verifies prices.csv against bls.tsv, generates investigations/washer/monthly.js and bundles all local scripts into SecondOrder.html. Run these commands from the repository root.

    node investigations/washer/prices.test.js
    node investigations/washer/chart.test.js
    node build.js
    node build.js --check

Use the last command on its own to verify the checked-in outputs without changing any files. Open http://localhost:8000/tests/washer.html with the local server running for navigation, interaction and export checks in both builds.

With the local server running, open http://localhost:8000/tests/timing.html to check both versions at 1280, 390 and 320 pixels. The checks cover bar sizes, direction, rounding, year selection, invalid inputs and reset.

The overview uses the latest saved labor force month and the same calendar month a year earlier. The supporting rates use those same dates. Indicator cards use each series' own latest month, with separate 24-month sparklines and year-over-year changes in percent for levels or percentage points for rates. The chart range controls the large chart and its CSV export. Research questions without a working destination are labeled in research.

Open http://localhost:8000/tests/overview.html on the local server to exercise both builds at 1280, 390 and 320 pixels. It checks search, navigation targets, all 16 indicator/range combinations, CSV contents, missing values, focus and synthetic touch pointers. Physical touch and scrolling still need a device check.
