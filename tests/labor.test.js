// Run with node tests/labor.test.js or jsc src/labor.js tests/labor.test.js
const scenario = typeof require === 'function' ? require('../src/labor.js') : laborScenario
let checks = 0

function check(changes, eligible, participation, populations, eligibleTotals, laborTotals) {
  const rows = scenario(Object.freeze(changes), eligible, participation)
  if (!Array.isArray(rows) || rows.length !== 5) throw Error('Expected five years')
  for (let i = 0; i < 5; i++) {
    const row = rows[i]
    if (!row || row.year !== i + 1 || row.populationDifference !== populations[i] ||
        row.eligibleDifference !== eligibleTotals[i] || row.laborForceDifference !== laborTotals[i])
      throw Error('Unexpected year ' + (i + 1) + ' for ' + changes + ': ' + JSON.stringify(row))
  }
  checks++
}

function rejects(errorType, changes, ...shares) {
  try {
    scenario(changes, ...shares)
  } catch (error) {
    if (!(error instanceof errorType)) throw error
    checks++
    return
  }
  throw Error('Expected ' + errorType.name + ' for ' + [changes, ...shares])
}

const zero = [0,0,0,0,0]
check(zero, .8, .625, zero, zero, zero)
check([-100,-100,-100,-100,-100], .8, .625,
      [-100,-200,-300,-400,-500], [-80,-160,-240,-320,-400], [-50,-100,-150,-200,-250])
check([100,0,0,0,0], .8, .625, [100,100,100,100,100], [80,80,80,80,80], [50,50,50,50,50])
check([100,0,-100,0,0], .8, .625, [100,100,0,0,0], [80,80,0,0,0], [50,50,0,0,0])
const mixed = [1.5,-2,0,3,-1]
const totals = [1.5,-.5,-.5,2.5,1.5]
check(mixed, 0, 1, totals, zero, zero)
check(mixed, 1, 0, totals, totals, zero)
check(mixed, 1, 1, totals, totals, totals)
check(mixed, .5, .25, totals, [.75,-.25,-.25,1.25,.75], [.1875,-.0625,-.0625,.3125,.1875])

for (const changes of [null, '12345', {}, [1], [1,2,3,4,5,6], [1,2,,4,5]])
  rejects(TypeError, changes, .8, .625)
for (const invalid of [NaN, Infinity, -Infinity, null, '0.5', false, undefined]) {
  rejects(TypeError, [0,0,invalid,0,0], .8, .625)
}
for (const rate of [-.01, 1.01, 80, -1, NaN, Infinity, -Infinity, null, '0.5', false, undefined]) {
  rejects(RangeError, zero, rate, 1)
  rejects(RangeError, zero, 1, rate)
}

const max = Number.MAX_VALUE
const extremes = [max,0,-max,0,0]
check([max,-max,-max,max,0], 1, 1, extremes, extremes, extremes)
rejects(RangeError, [max,max,0,0,0], 1, 1)
rejects(RangeError, [0,0,0,-max,-max], 0, 0)

;(typeof print === 'function' ? print : console.log)(checks + ' checks passed')
