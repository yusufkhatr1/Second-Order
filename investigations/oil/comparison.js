const {readFileSync} = require('node:fs')
const {join} = require('node:path')

// Start a new index at each window. No observations span the intervening years.
const windows = [['2014-06', 19], ['2022-01', 12]]
const header = [
  'month', 'brent_usd_bbl', 'regular_gas_usd_gal', 'headline_cpi_nsa', 'core_cpi_nsa',
  'real_pce_2017_usd_bn_saar', 'real_pce_ex_food_energy_2017_usd_bn_saar',
  'headline_cpi_12m_prior', 'core_cpi_12m_prior', 'base_month',
  'brent_index', 'regular_gas_index', 'headline_cpi_yoy_pct', 'core_cpi_yoy_pct',
  'real_pce_index', 'real_pce_ex_food_energy_index'
]

function comparison(source) {
  const [first, ...lines] = source.trimEnd().split(/\r?\n/)
  if (first !== 'series_id,month,value') throw Error('Expected FRED extract header')
  const values = new Map()
  for (const line of lines) {
    const fields = line.split(',')
    const [id, month, value] = fields
    const key = id + ' ' + month
    if (fields.length !== 3 || !/^\d+(\.\d+)?$/.test(value) ||
        !Number.isFinite(Number(value)) || Number(value) <= 0)
      throw Error('Invalid observation for ' + key)
    if (values.has(key)) throw Error('Duplicate ' + key)
    values.set(key, value) // Preserve source precision in the output.
  }

  const unused = new Set(values.keys())
  function get(id, month) {
    const key = id + ' ' + month
    if (!values.has(key)) throw Error('Missing ' + key)
    unused.delete(key)
    return values.get(key)
  }

  const rows = [header]
  for (const [base, count] of windows) {
    const [year, start] = base.split('-').map(Number)
    const index = (id, value) => 100 * (value / get(id, base))
    for (let i = 0; i < count; i++) {
      const month = new Date(Date.UTC(year, start - 1 + i, 1)).toISOString().slice(0, 7)
      const prior = (Number(month.slice(0, 4)) - 1) + month.slice(4)
      const brent = get('MCOILBRENTEU', month)
      const gas = get('GASREGM', month)
      const cpi = get('CPIAUCNS', month), core = get('CPILFENS', month)
      const total = get('PCEC96', month), excluding = get('DPCCRX1M020SBEA', month)
      const priorCpi = get('CPIAUCNS', prior), priorCore = get('CPILFENS', prior)
      const derived = [
        index('MCOILBRENTEU', brent), index('GASREGM', gas),
        100 * (cpi / priorCpi - 1), 100 * (core / priorCore - 1),
        index('PCEC96', total), index('DPCCRX1M020SBEA', excluding)
      ]
      if (!derived.every(Number.isFinite)) throw Error('Invalid comparison for ' + month)
      rows.push([month, brent, gas, cpi, core, total, excluding, priorCpi, priorCore, base, ...derived])
    }
  }
  if (unused.size) throw Error('Unexpected observation ' + unused.values().next().value)
  return rows.map(row => row.join(',')).join('\n') + '\n'
}

if (require.main === module) {
  const file = process.argv[2] || join(__dirname, 'fred.csv')
  process.stdout.write(comparison(readFileSync(file, 'utf8')))
}
module.exports = comparison
