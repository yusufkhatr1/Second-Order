const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const comparison = require('../../investigations/oil/comparison')

const read = file => readFileSync(join(__dirname, '../../investigations/oil', file), 'utf8').replaceAll('\r\n', '\n')
const source = read('fred.csv')
const csv = comparison(source)
assert.equal(csv, read('comparison.csv'))
const [header, ...lines] = source.trim().split('\n')
assert.equal(lines.length, 234)
assert.equal(comparison([header, ...lines.slice().reverse()].join('\r\n')), csv)

const rows = csv.trim().split('\n').slice(1).map(line => line.split(','))
assert.equal(rows.length, 31)
for (const [i, row] of rows.entries()) {
  const year = i < 7 ? 2014 : i < 19 ? 2015 : 2022
  const month = i < 7 ? i + 6 : (i - 7) % 12 + 1
  const base = rows[i < 19 ? 0 : 19]
  assert.equal(row.length, 16)
  assert.equal(row[0], year + '-' + String(month).padStart(2, '0'))
  assert.equal(row[9], base[0])
  for (let column = 1; column <= 6; column++) {
    const cpi = column === 3 || column === 4
    const denominator = Number(cpi ? row[column + 4] : base[column])
    const numerator = Number(row[column]) - (cpi ? denominator : 0)
    const expected = numerator * 100 / denominator
    assert.ok(Math.abs(Number(row[9 + column]) - expected) < 1e-10, row[0] + ' column ' + column)
  }
}

// Changes from each window's start, except CPI which uses the previous year.
function changes(month) {
  const row = rows.find(r => r[0] === month)
  return row.slice(10).map((v, i) => (Number(v) - (i === 2 || i === 3 ? 0 : 100)).toFixed(2))
}
assert.deepEqual(changes('2015-01'), ['-57.28', '-42.69', '-0.09', '1.65', '2.36', '2.20'])
assert.deepEqual(changes('2022-06'), ['41.84', '48.69', '9.06', '5.92', '0.90', '1.36'])
assert.deepEqual(changes('2022-12'), ['-6.46', '-3.17', '6.45', '5.71', '1.28', '1.96'])

// Every source month is required, including CPI observations outside the windows.
for (const line of lines) {
  const [id, month] = line.split(',')
  assert.throws(() => comparison(source.replace(line + '\n', '')), {
    message: 'Missing ' + id + ' ' + month
  })
}
assert.throws(() => comparison('month,value\n'), /header/)
assert.throws(() => comparison(source + lines[0]), /Duplicate MCOILBRENTEU 2014-06/)
assert.throws(() => comparison(source + 'GASREGM,2016-01,1'), /Unexpected observation/)
for (const invalid of ['', '.', '0', '-2', '1,2', '3x', 'NaN', '9'.repeat(310)]) {
  assert.throws(() => comparison(source.replace('3.692', invalid)), /Invalid observation for GASREGM 2014-06/)
}
console.log('Oil comparison passed for 31 months, 186 calculations, 234 omissions and invalid inputs')

// Cumulative unadjusted CPI contributions from BLS Table 1.
{
  const page = require('node:fs').readFileSync(__dirname+'/../../index.html','utf8')
  for (const [weight,start,end,base,last] of [[3.720,290.416,430.142,281.148,296.311],[5.480,318.334,185.142,238.343,233.707]]) {
    const effect = weight*(end/start-1)
    const signed = (effect>0?'+':'−') + Math.abs(effect).toFixed(2)
    require('node:assert')(page.includes(signed+' percentage points') || page.includes(signed+' points'))
    require('node:assert')(page.includes(Math.abs(100*(last/base-1)).toFixed(2)+'%'))
  }
}
