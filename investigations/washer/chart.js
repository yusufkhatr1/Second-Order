// Input columns are month, laundry CPI, other appliances CPI. Keep raw and
// rebased values unrounded. A missing month must never shift later months.
function priceWindow(input, base) {
  const byMonth = new Map()
  for (const [month, ...values] of input) {
    if (byMonth.has(month)) throw Error('Duplicate month ' + month)
    byMonth.set(month, values)
  }
  const positive = v => Number.isFinite(v) && v > 0
  const reference = byMonth.get(base)
  if (![0,1].every(i => positive(reference?.[i]))) throw Error('Missing comparison month')
  return Array.from({length:20}, (_,i) => {
    const month = new Date(Date.UTC(2017,i,1)).toISOString().slice(0,7)
    const raw = [0,1].map(j => byMonth.get(month)?.[j]).map(v => positive(v) ? v : null)
    const index = raw.map((value,j) => value==null ? null : value / reference[j] * 100)
    return {month, raw, index}
  })
}

if (typeof module !== 'undefined') module.exports = priceWindow
else {
  const get = id => document.getElementById(id)
  const plot = get('pricesPlot')
  const base = get('pricesBase')
  const monthLabel = month => new Date(month+'-01T12:00Z').toLocaleDateString('en-US',
    {month:'short',year:'numeric',timeZone:'UTC'})
  const change = v => v==null ? 'Missing' : (v>100?'+':v<100?'−':'') + Math.abs(v-100).toFixed(2)+'%'
  let data, selected = 17 // June 2018

  function showMonth(i) {
    selected = Math.max(0,Math.min(data.length-1,i))
    const {month,index} = data[selected]
    const date = monthLabel(month)
    get('priceMonth').textContent = date
    get('laundryChange').textContent = change(index[0])
    get('otherChange').textContent = change(index[1])
    get('prevPrice').disabled = selected===0
    get('nextPrice').disabled = selected===data.length-1
    plot.setAttribute('aria-valuenow',selected)
    plot.setAttribute('aria-valuetext',date+', laundry equipment '+change(index[0])+
      ', other appliances '+change(index[1])+' relative to '+monthLabel(base.value))
    draw()
  }

  function draw() {
    const w = plot.clientWidth, h = plot.clientHeight
    if (!w || !data) return
    const left = 35, right = w-12, top = 46, bottom = h-32
    const x = i => left + i*(right-left)/(data.length-1)
    const values = data.flatMap(row=>row.index).filter(v=>v!=null)
    const low = Math.min(95,Math.floor(Math.min(...values)/5)*5)
    const high = Math.max(105,Math.ceil(Math.max(...values)/5)*5)
    const y = value => bottom-(value-low)*(bottom-top)/(high-low)
    plot.setAttribute('viewBox','0 0 '+w+' '+h)
    let svg = ''
    for(let v=low;v<=high;v+=5) {
      svg += `<path stroke="${v===100?'#738399':'#303a4a'}" d="M${left} ${y(v)}H${right}"/>
        <text x="0" y="${y(v)+4}">${v}</text>`
    }
    for(const i of (w<540?[0,9,19]:[0,4,8,12,16,19])){
      const anchor = i===0?'start':i===19?'end':'middle'
      svg += `<text text-anchor="${anchor}" x="${x(i)}" y="${h-7}">${monthLabel(data[i].month)}</text>`
    }
    // Mark the corresponding months. The monthly CPI has no daily readings.
    for(const [i,day,event] of [[12,'Jan 23','Signed'],[13,'Feb 7','In force']]){
      const anchor = i===12?'end':'start'
      svg += `<g fill="var(--gold)"><text text-anchor="${anchor}" x="${x(i)}" y="13">${day}</text>
        <text text-anchor="${anchor}" x="${x(i)}" y="29">${event}</text>
        <path stroke="currentColor" color="var(--gold)" opacity=".65" stroke-dasharray="3 4" d="M${x(i)} 36V${bottom}"/></g>`
    }
    svg += `<path stroke="#a8b5c5" opacity=".7" d="M${x(selected)} ${top}V${bottom}"/>`
    for(const j of [1,0]){
      let path='', pen=false
      data.forEach(({index},i)=>{
        if(index[j]==null){ pen=false; return }
        path += (pen?'L':'M') + x(i)+' '+y(index[j])
        pen=true
      })
      const color = j?'var(--blue)':'var(--mint)'
      svg += `<path class="priceLine" fill="none" stroke="${color}" stroke-width="2.6"
        stroke-linejoin="round" stroke-dasharray="${j?'6 4':'none'}" d="${path}"/>`
      const value = data[selected].index[j]
      if(value!=null) svg += `<circle cx="${x(selected)}" cy="${y(value)}" r="${j?6:4}" fill="${color}" stroke="var(--panel)" stroke-width="1.5"/>`
    }
    plot.innerHTML = svg
    plot.onpointerdown = plot.onpointermove = e => {
      const offset = e.clientX-plot.getBoundingClientRect().left
      const i = Math.round((offset-left)/(right-left)*(data.length-1))
      if(i!==selected) showMonth(i)
    }
  }

  function updatePrices(){
    try {
      data = priceWindow(appliancePrices,base.value)
    } catch {
      data = null
    }
    get('priceCSV').disabled = !data
    get('priceWarning').hidden = !!data
    get('priceBody').hidden = !data
    if(data) showMonth(selected)
  }
  get('prevPrice').onclick = () => showMonth(selected-1)
  get('nextPrice').onclick = () => showMonth(selected+1)
  plot.onkeydown = e => {
    const moves = {ArrowRight:selected+1,ArrowUp:selected+1,ArrowLeft:selected-1,ArrowDown:selected-1,Home:0,End:data.length-1}
    if(Object.hasOwn(moves,e.key)){
      e.preventDefault()
      showMonth(moves[e.key])
    }
  }
  get('priceCSV').onclick = () => {
    const heading = 'month,laundry_raw,other_appliances_raw,laundry_index,other_appliances_index,base_month'
    const csv = [heading,...data.map(row=>[row.month,...row.raw,...row.index,base.value].join(','))]
    const link = document.createElement('a')
    link.href = 'data:text/csv;charset=utf-8,'+encodeURIComponent(csv.join('\n'))
    link.download = 'appliance-prices-base-'+base.value+'.csv'
    link.click()
  }
  base.onchange = updatePrices
  new ResizeObserver(draw).observe(plot)
  updatePrices()
}
