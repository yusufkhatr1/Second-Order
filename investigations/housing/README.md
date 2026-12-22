# Migration, rent burden and permits

Choose Housing under Questions to explore. The latest year, 2025, opens first. Use the arrow keys in the year selector to compare 2021–2025. Open the source counts below the comparison to check the arithmetic offline.

## Reproduce the two extracts

Match San Diego County, California (06073) and Maricopa County, Arizona (04013) by five-character county FIPS and year. Preserve the leading zero. The reference extracts were checked December 18, 2026. Later releases can revise the numbers.

- [migration.csv](migration.csv) uses the Census Bureau’s [Vintage 2025 county population estimates](https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/totals/co-est2025-alldata.csv). Join STATE and COUNTY. For year Y, use POPESTIMATE for Y−1 and INTERNATIONALMIG, DOMESTICMIG and NETMIG for Y. Flows cover the 12 months ending July 1. They count net moves in people and exclude births and deaths. International migration includes moves in both directions across the US border. Geographic allocation relies in part on proxies. See the [estimation methods](https://www2.census.gov/programs-surveys/popest/technical-documentation/methodology/2020-2025/methods-statement-v2025.pdf#page=8).
- [housing.csv](housing.csv) uses the annual [ACS one-year Summary Files](https://www.census.gov/programs-surveys/acs/data/summary-file.html), table B25071, GEO_ID 0500000US06073 and 0500000US04013. Use B25071_001E (percent) and B25071_001M (published 90% margin in percentage points). This is the median of household gross rent shares among cash renters with computable ratios. Gross rent includes applicable utilities and fuels. Dividing separately published medians would give a different statistic. See [ACS subject definitions](https://www2.census.gov/programs-surveys/acs/tech_docs/subject_definitions/2024_ACSSubjectDefinitions.pdf).
- For prior_july_stock use the July 1 column for Y−1, all tenures, in [Vintage 2025 county housing estimates](https://www.census.gov/data/datasets/time-series/demo/popest/2020s-total-housing-units.html), CO-EST2025-HU-06 and CO-EST2025-HU-04. For authorized_units use calendar-year private housing units authorized by building permits from Census BPS via FRED, [San Diego](https://fred.stlouisfed.org/series/BPPRIV006073) and [Maricopa](https://fred.stlouisfed.org/series/BPPRIV004013). These are unit counts. One permit can cover multiple units and construction may never finish.

## Calculation

Run `node scripts/build.js` from the project root. [comparison.js](comparison.js) requires all ten keys in each extract and checks the combined flow against the sum of the components. The dashboard rounds rates only for display. Bars share a zero midpoint and a common scale across all years.

- Each migration rate = 1,000 × net people ÷ previous July population. These are calculated rates. For San Diego in 2024, (17,665 − 22,231) × 1,000 ÷ 3,279,736 = −1.39.
- Permit rate = 1,000 × authorized units ÷ previous July housing units. For Maricopa in 2024, 36,380 × 1,000 ÷ 1,919,281 = 18.96.
- Rent burden gap in percentage points = San Diego estimate − Maricopa estimate. The displayed margins apply to the individual ACS estimates. They cover sampling error only.

ACS and permits cover calendar years, so the migration window overlaps only part of each period. Rent levels can influence moves, and counties differ in housing stock and renter incomes. This descriptive comparison cannot isolate an effect of immigration on rents.
