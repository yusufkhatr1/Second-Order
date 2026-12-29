;(() => {
  const get = id => document.getElementById(id)
  const count = n => n.toLocaleString('en-US').replace('-','−')
  const signed = n => (n > 0 ? '+' : '') + n.toFixed(2).replace('-','−')
  const measures = [
    ['International','internationalRate'], ['Domestic','domesticRate'], ['Combined','netRate']
  ]
  // One symmetric scale for both counties and every year.
  const limit = Math.ceil(Math.max(...Object.values(countyPanel).flatMap(row =>
    measures.map(([,key]) => Math.abs(row[key])))))

  function flow(rate) {
    return signed(rate) + '<span class="flow" aria-hidden="true"><i class="' +
      (rate < 0 ? 'loss' : '') + '" style="width:' + 50*Math.abs(rate)/limit + '%"></i></span>'
  }

  function render() {
    const year = Number(get('countyYears').querySelector(':checked').value)
    const sd = countyPanel['06073-'+year]
    const az = countyPanel['04013-'+year]
    const row = (label,format) =>
      '<tr><th scope="row">'+label+'</th><td>'+format(sd)+'</td><td>'+format(az)+'</td></tr>'
    const group = text => '<tr><th colspan="3">'+text+'</th></tr>'
    get('countyYear').textContent = year
    get('countyRows').innerHTML =
      group('Net migration per 1,000 residents · Year ending July 1, '+year) +
      measures.map(([label,key]) => row(label, c => flow(c[key]))).join('') +
      group('Rent and housing permits · Calendar year '+year) +
      row('Median rent burden', c => c.burden.toFixed(1)+'%<span>± '+c.margin.toFixed(1)+' pp</span>') +
      row('Units authorized per 1,000 homes', c => c.permitRate.toFixed(2)) +
      row('Single-family per 1,000', c => (1000*c.single/c.stock).toFixed(2)) +
      row('Multifamily per 1,000', c => (1000*(c.units-c.single)/c.stock).toFixed(2)) +
      row('Multifamily share of units', c => (100*(c.units-c.single)/c.units).toFixed(1)+'%')
    get('countySummary').textContent = 'In '+year+', San Diego’s median rent burden was '+
      (sd.burden-az.burden).toFixed(1)+' percentage points higher. Maricopa authorized more units per 1,000 existing homes.'
    get('countyMath').innerHTML = [sd,az].map((c,i) =>
      '<p><b>'+(i ? 'Maricopa' : 'San Diego')+' County · '+year+'</b><br>'+
      'International ('+count(c.international)+') + domestic ('+count(c.domestic)+') = '+count(c.net)+' people<br>'+
      'Combined rate = '+count(c.net)+' × 1,000 ÷ '+count(c.population)+' residents = '+signed(c.netRate)+'<br>'+
      'Permit rate = '+count(c.units)+' × 1,000 ÷ '+count(c.stock)+' housing units = '+c.permitRate.toFixed(2)+'</p>'
    ).join('')
  }
  const rows = Object.entries(countyPanel).sort(([a],[b]) => a.slice(-4) - b.slice(-4)).map(([key,c]) =>
    [...key.split('-'),c.burden,c.margin,c.stock,c.units,c.single,c.two,c.small,c.large].join(','))
  get('countyCsv').href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(
    ['fips,year,burden_pct,burden_moe_pp,prior_july_stock,authorized_units,single,two,three_four,five_plus',...rows].join('\n')+'\n')
  get('countyYears').onchange = render
  render()
})()
