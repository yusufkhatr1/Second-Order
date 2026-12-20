const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const validate = require('../scripts/snapshot')

const saved = readFileSync(join(__dirname, '../data/data.js'), 'utf8')
validate(saved)
assert.throws(() => validate(saved.replace('const series', 'const other')), /declaration/)
assert.throws(() => validate(saved + 'extra()'), SyntaxError)

// Independent calendars keep the fixtures stable when the saved data advance.
const months = []
for (let year = 2015; year <= 2026; year++)
  for (let month = 1; month <= 12; month++)
    months.push(year + '-' + String(month).padStart(2, '0'))
const rows = end => months.slice(0, months.indexOf(end) + 1).map(month => [month, 50])
function fixture(edit) {
  const data = {
    CLF16OV:rows('2026-11'), CIVPART:rows('2026-11'),
    UNRATE:rows('2026-11'), HOUST:rows('2026-10')
  }
  edit(data)
  return 'const series = ' + JSON.stringify(data)
}
validate(fixture(data => {
  data.CIVPART[months.indexOf('2025-10')][1] = null
  data.CLF16OV.push(['2026-12', 101])
  data.UNRATE[0][1] = 0
  data.UNRATE[1][1] = 100
}))

function reject(edit, error) {
  assert.throws(() => validate(fixture(edit)), error)
}
reject(data => delete data.CLF16OV, /Missing series CLF16OV/)
reject(data => data.HOUST.pop(), /HOUST ends before 2026-10/)
reject(data => data.CIVPART.splice(months.indexOf('2025-10'), 1), /CIVPART expected .*2025-10/)
reject(data => data.UNRATE[1] = data.UNRATE[0], /UNRATE expected .*2015-02/)
reject(data => data.HOUST.reverse(), /HOUST expected .*2015-01/)
reject(data => data.CLF16OV[0].pop(), /CLF16OV expected .*2015-01/)
reject(data => data.CIVPART.at(-1)[1] = null, /CIVPART missing latest value for 2026-11/)
reject(data => data.HOUST[0][1] = -1, /HOUST invalid value for 2015-01/)
for (const value of ['50', false, '.', 100.1])
  reject(data => data.UNRATE[0][1] = value, /UNRATE invalid value for 2015-01/)
assert.throws(() => validate(fixture(() => {}).replace(',50]', ',1e400]')), /CLF16OV invalid value/)
console.log('FRED snapshot passed calendar, coverage, gap and value checks')
