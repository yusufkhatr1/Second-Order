// Minimum coverage of the saved explorer data. Releases can advance independently.
const through = {CLF16OV:'2026-11', CIVPART:'2026-11', UNRATE:'2026-11', HOUST:'2026-10'}

module.exports = function validateSnapshot(source) {
  // Read the refresh.rb format as data without executing the script.
  const prefix = 'const series = '
  if (!source.startsWith(prefix)) throw Error('Unexpected data.js declaration')
  const series = JSON.parse(source.slice(prefix.length))
  for (const [id, minimum] of Object.entries(through)) {
    const rows = series?.[id]
    if (!Array.isArray(rows) || !rows.length) throw Error('Missing series ' + id)
    const rate = id === 'CIVPART' || id === 'UNRATE'
    // The chart spaces rows equally. Keep a row even for a missing observation.
    for (const [i, row] of rows.entries()) {
      const month = new Date(Date.UTC(2015, i, 1)).toISOString().slice(0, 7)
      if (!Array.isArray(row) || row.length !== 2 || row[0] !== month)
        throw Error(id + ' expected [month, value] for ' + month)
      const value = row[1]
      if (value !== null && (!Number.isFinite(value) || value < 0 || (rate && value > 100)))
        throw Error(id + ' invalid value for ' + month)
    }
    const [last, value] = rows.at(-1)
    if (last < minimum) throw Error(id + ' ends before ' + minimum)
    if (value === null) throw Error(id + ' missing latest value for ' + last)
  }
}

// The optional Ruby refresh sends the proposed data.js on standard input.
if (require.main === module) {
  try {
    module.exports(require('node:fs').readFileSync(0, 'utf8'))
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
