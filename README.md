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

The next milestone is to connect the model to the explorer with editable assumptions and a five-year breakdown. Keep scenarios visibly separate from observed series.
