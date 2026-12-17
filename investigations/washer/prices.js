const {readFileSync} = require('node:fs')
const {join} = require('node:path')

const series = ['CUUR0000SS30021', 'CUUR0000SEHK02']
const months = Array.from({length: 20}, (_, i) =>
  new Date(Date.UTC(2017, i, 1)).toISOString().slice(0, 7))

// Accept either the BLS housing file or its four-column offline extract.
function prices(source) {
  const [header, ...lines] = source.split(/\r?\n/)
  if (!/^series_id\s+year\s+period\s+value(\s|$)/.test(header.trim()))
    throw new Error('Expected BLS housing file header')

  const values = new Map()
  for (const line of lines) {
    // Keep empty fields so a footnote cannot stand in for a missing value.
    const [id, year, period, raw] = line.split('\t').map(field => field.trim())
    if (!series.includes(id) || !['2017', '2018'].includes(year)) continue
    if (period === 'M13') continue // annual average
    if (!/^M(0[1-9]|1[0-2])$/.test(period))
      throw new Error(`Invalid period for ${id} ${year}: ${period}`)
    const month = year + '-' + period.slice(1)
    if (!months.includes(month)) continue
    const key = id + ' ' + month
    if (values.has(key)) throw new Error('Duplicate ' + key)
    if (!/^\d+(\.\d+)?$/.test(raw) || !Number.isFinite(Number(raw)) || Number(raw) <= 0)
      throw new Error('Invalid index for ' + key)
    values.set(key, raw)
  }

  function index(id, month) {
    const key = id + ' ' + month
    if (!values.has(key)) throw new Error('Missing ' + key)
    return values.get(key)
  }

  const csv = ['month,laundry_raw,laundry_jan2018_100,other_appliances_raw,other_appliances_jan2018_100']
  for (const month of months) {
    const columns = series.flatMap(id => {
      const raw = index(id, month)
      return [raw, 100 * Number(raw) / Number(index(id, '2018-01'))]
    })
    csv.push([month, ...columns].join(','))
  }
  return csv.join('\n') + '\n'
}

if (require.main === module) {
  const file = process.argv[2] || join(__dirname, 'bls.tsv')
  process.stdout.write(prices(readFileSync(file, 'utf8')))
}
module.exports = prices
