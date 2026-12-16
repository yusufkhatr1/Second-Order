// Annual net migration differences relative to a baseline, in people.
// Each cohort stays in the population with unchanged eligibility and participation.
// This simple scenario excludes aging, mortality, later departures and indirect effects.
function laborScenario(annualDifferences, eligibleShare, participation) {
  if (!Array.isArray(annualDifferences) || annualDifferences.length !== 5 ||
      !Array.from(annualDifferences).every(Number.isFinite)) {
    throw new TypeError('Provide five annual differences in people')
  }
  for (const rate of [eligibleShare, participation]) {
    if (!Number.isFinite(rate) || rate < 0 || rate > 1)
      throw new RangeError('Shares must be between zero and one')
  }
  let populationDifference = 0
  return annualDifferences.map((difference, index) => {
    populationDifference += difference
    if (!Number.isFinite(populationDifference))
      throw new RangeError('Population difference overflow in year ' + (index + 1))
    const eligibleDifference = populationDifference * eligibleShare
    return {year:index+1, populationDifference, eligibleDifference,
            laborForceDifference:eligibleDifference * participation}
  })
}

if (typeof module !== 'undefined') module.exports = laborScenario
