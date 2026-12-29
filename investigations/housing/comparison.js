// Both extracts are numeric CSVs. Preserve leading zeros in county identifiers.
function extract(csv, header) {
  const [columns,...lines] = csv.trim().split(/\r?\n/)
  if (columns !== header) throw Error('Unexpected county columns')
  const rows = new Map()
  for (const line of lines) {
    const [fips,year,...values] = line.split(',')
    const key = fips + '-' + year
    if (!/^(06073|04013)-202[1-5]$/.test(key) || rows.has(key))
      throw Error('Invalid or duplicate county year ' + key)
    if (values.length !== header.split(',').length - 2 || !values.every(v => /^-?\d+(\.\d+)?$/.test(v) && Number.isFinite(+v)))
      throw Error('Missing or invalid county input ' + key)
    rows.set(key,values.map(Number))
  }
  if (rows.size !== 10) throw Error('Incomplete county panel')
  return rows
}

module.exports = function compare(migrationCSV,housingCSV) {
  const migration = extract(migrationCSV,'fips,end_year,prior_july_population,net_international_migration,net_domestic_migration,net_migration')
  const housing = extract(housingCSV,'fips,year,burden_pct,burden_moe_pp,prior_july_stock,authorized_units,single,two,three_four,five_plus')
  const panel = {}
  for (const [key,[population,international,domestic,net]] of migration) {
    const [burden,margin,stock,units,single,two,small,large] = housing.get(key)
    if (![population,international,domestic,net,stock,units].every(Number.isSafeInteger) ||
        population <= 0 || stock <= 0 || units <= 0 || ![single,two,small,large].every(n => Number.isSafeInteger(n) && n >= 0) ||
        single + two + small + large !== units || international + domestic !== net ||
        burden < 0 || burden > 100 || margin < 0 || margin > 100)
      throw Error('Inconsistent county inputs ' + key)
    const perThousand = people => 1000 * people / population
    panel[key] = {population,international,domestic,net,burden,margin,stock,units,single,two,small,large,
      internationalRate:perThousand(international), domesticRate:perThousand(domestic),
      netRate:perThousand(net), permitRate:1000 * units / stock}
  }
  return panel
}
