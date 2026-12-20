const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const prices = require('../../investigations/washer/prices')

const read = file => readFileSync(join(__dirname, '../../investigations/washer', file), 'utf8').replaceAll('\r\n', '\n')
const source = read('bls.tsv')
const csv = prices(source)
assert.equal(csv, read('prices.csv'))
const rows = csv.trim().split('\n').slice(1).map(line => line.split(','))
assert.equal(rows.length, 20)
for (const [i, [month, laundry, a, other, b]] of rows.entries()) {
  const expected = i < 12 ? '2017-' + String(i + 1).padStart(2, '0') : '2018-0' + (i - 11)
  assert.equal(month, expected)
  assert.ok(Math.abs(Number(a) - Number(laundry) / 90.708 * 100) < 1e-10)
  assert.ok(Math.abs(Number(b) - Number(other) / 63.748 * 100) < 1e-10)
}
assert.deepEqual(rows[12], ['2018-01', '90.708', '100', '63.748', '100'])
for (const [i, rawA, rawB, indexedA, indexedB] of [
  [0, '94.138', '64.486', '103.78', '101.16'],
  [13, '86.107', '64.090', '94.93', '100.54'],
  [17, '102.001', '65.166', '112.45', '102.22'],
  [19, '99.390', '65.688', '109.57', '103.04']
]) {
  const [, laundry, a, other, b] = rows[i]
  assert.deepEqual([laundry, other, Number(a).toFixed(2), Number(b).toFixed(2)],
                   [rawA, rawB, indexedA, indexedB])
}

const [header, ...lines] = source.trim().split('\n')
const padded = lines.reverse().map(line => line.replaceAll('\t', '  \t  ') + '\t')
assert.equal(prices([header + '\tfootnote_codes', ...padded].join('\r\n')), csv)
assert.equal(prices(source.replace(/.*M13.*\n/g, '') + 'CUSR0000SEHK02\t2018\tM01\t0\n'), csv)
assert.throws(() => prices('<html>Access denied</html>'), /header/)
assert.throws(() => prices(source + lines.at(-1)), /Duplicate CUUR0000SS30021 2017-01/)
assert.throws(() => prices(source.replace(/.*65\.688\n/, '')), /Missing CUUR0000SEHK02 2018-08/)
assert.throws(() => prices(source.replace('M01', 'M00')), /Invalid period/)
for (const value of ['0', '-1', 'NA', '90.7x', '\t1']) {
  assert.throws(() => prices(source.replace('90.708', value)), /Invalid index for CUUR0000SS30021 2018-01/)
}
console.log('Washer CPI passed for 20 months × 2 series, rebasing, endpoints and invalid inputs')
