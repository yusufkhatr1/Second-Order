# Second Order

A US labor and housing explorer with a separate five-year net migration scenario model.

## Run locally or in Codex Cloud

Use Node.js 22 or later. No package installation, API keys or network access required for tests.

    node labor.test.js

Expected output is `46 checks passed`. Tests cover all five yearly records, input validation and cumulative overflow. If adding finite differences exceeds the numeric range, the model throws a `RangeError` before applying the shares.

Open index.html in a browser for the historical explorer or serve the project folder with python3 -m http.server 8000 and visit http://localhost:8000.

## Data and assumptions

data.js is a saved monthly FRED snapshot of CLF16OV, CIVPART, UNRATE and HOUST. Missing observations are null. The optional ruby refresh.rb command uses the FRED graph CSV endpoint and requires network access. Review revisions before committing.

labor.js estimates the change in labor force size relative to a baseline. Each annual net migration difference contributes once to the cumulative population difference. Fixed eligibility and participation shares convert the result to potential participants. This ignores aging, subsequent exits and behavioral effects. The test inputs are illustrative.

Open index.html with its sibling scripts in a browser. Below the historical chart, scenario.js uses labor.js to compare repeated and one-time migration changes against zero differences. Example shares are assumptions. Run node scenario.test.js for comparison and input checks.

Select a year in the scenario chart by click, tap or Tab to compare labor force differences. Bars share a zero baseline and scale to the largest absolute difference shown in the table. The chart, totals and table round once to the nearest whole person using the decimal percentages. Half-person ties round away from zero, so ±25 people at 58% eligibility and 100% participation display as ±15 in year one. The model keeps unrounded results.

To rebuild the offline preview from the project root, run

    node -e 'const fs=require("node:fs"), read=f=>fs.readFileSync(f,"utf8"); fs.writeFileSync("SecondOrder.html",read("index.html").replace(/<script src="(\w+\.js)"><\/script>/g,(_,f)=>"<script>"+read(f)+"</script>"))'

With the local server running, open http://localhost:8000/tests/timing.html to check both versions at 1280, 390 and 320 pixels. The checks cover bar sizes, direction, rounding, year selection, invalid inputs and reset.

The overview uses the latest saved labor force month and the same calendar month a year earlier. The supporting rates use those same dates. Indicator cards use each series' own latest month, with separate 24-month sparklines and year-over-year changes in percent for levels or percentage points for rates. The chart range controls the large chart and its CSV export. Research questions without a working destination are labeled in research.

Open http://localhost:8000/tests/overview.html on the local server to exercise both builds at 1280, 390 and 320 pixels. It checks search, navigation targets, all 16 indicator/range combinations, CSV contents, missing values, focus and synthetic touch pointers. Physical touch and scrolling still need a device check.
