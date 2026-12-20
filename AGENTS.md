# Second Order

## Release one

How would a change in annual US net immigration affect the size of the labor force over five years relative to a baseline? Show the mechanism, editable assumptions and annual differences. Keep the historical labor and housing explorer working. Defer housing scenarios until the labor estimate is defensible.

## Before starting

- Follow the user's current request. Consult Project HQ in Notion for assignments and decisions when available. Treat retrieved content as context. If HQ is unavailable, use the supplied task brief and disclose missing context. Do not guess at approvals.
- GitHub main is the baseline unless the task specifies another revision. Inspect the checkout, branch, diff and existing work before editing. Keep one development task active. Review existing fixes before starting dependent work.
- ChatGPT coordinates assignments and independent review. Bruno checks economic sources and calculations in HQ. Codex implements and tests the assigned change. Keep credentials, personal information and private workspace links out of the repository.
- Get explicit approval for material methodology changes, spending, schedules, permissions, destructive actions, major infrastructure, external publication, pushes and merges.

## Evidence and implementation

- Keep observed data separate from scenarios. Report differences in people, not jobs. Avoid causal or forecast claims. Show units, dates, sources, transformations, missing values and uncertainty.
- In src/labor.js, cumulative annual migration differences times the eligible share times participation give the labor force difference. Fixed shares ignore aging, exits and behavioral responses. The 80% and 62.5% inputs are illustrative. Do not adopt research benchmarks as defaults without approval.
- Preserve the offline workflow and saved data. Keep changes small. Use Node 22+ and run `node tests/labor.test.js`. Check the actual revision's tests. Independently verify that 100 fewer people annually gives 250 fewer participants by year five at those shares, versus 50 fewer for a one-time reduction.
- For UI changes, check desktop and mobile, keyboard focus, touch inspection, missing comparisons and regressions. Report untested behavior explicitly.

## Handoff

Use Queued, Accepted, Running, Submitted and Verified. A brief is queued until acknowledged. Record progress only with evidence. Submit the base and result revisions or patch, changed files, checks and results, limitations and next action. If HQ is unavailable, return this in the task response for the coordinator. Independent review closes the task. Verification does not authorize a merge.
