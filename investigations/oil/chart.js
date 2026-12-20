function oilWindow(csv, base) {
  return csv.trim().split('\n').slice(1).map(line=>line.split(','))
    .filter(fields=>fields[9]===base)
    .map(fields=>({
      month:fields[0], prices:fields.slice(1,3),
      index:fields.slice(10).map(v=>v && Number.isFinite(+v) ? +v : null)
    }))
}

function oilReading(row,j) {
  const v = row.index[j]
  if(v==null) return 'Missing'
  if(j===2 || j===3) return v.toFixed(2)+'%' // CPI is already a year-over-year rate.
  const change = (v-100).toFixed(2)
  const signed = +change===0 ? '0.00' : +change>0 ? '+'+change : change
  const price = j<2 && row.prices[j] ? ' $'+row.prices[j]+(j ? '/gal' : '/bbl') : ''
  return v.toFixed(2)+' ('+signed+'%)'+price
}

if (typeof module !== 'undefined') module.exports = {oilWindow,oilReading}
else {
  const get = id=>document.getElementById(id)
  const {monthLabel} = monthlyChart
  const panels = [
    ['Energy prices','Brent','US regular gas'],
    ['CPI inflation','Headline','Core'],
    ['Real US spending','Total','Excluding food and energy']
  ]
  let data, selected
  function unitsFor(k) {
    return k===1 ? 'Year over year (%)' : 'Index and % change since '+monthLabel(data[0].month)+' (= 100)'
  }

  function showMonth(i) {
    selected = Math.max(0,Math.min(data.length-1,i))
    const row = data[selected]
    get('oilDate').textContent = monthLabel(row.month)
    get('oilPrev').disabled = selected===0
    get('oilNext').disabled = selected===data.length-1
    plots.forEach((plot,k)=>{
      const units=unitsFor(k)
      plot.parentElement.querySelector('small').textContent=monthLabel(row.month)+' · '+units
      const labels = panels[k].slice(1).map((name,j)=>{
        const reading = oilReading(row,2*k+j)
        get('reading'+(2*k+j)).textContent = reading
        return name+' '+reading
      })
      plot.setAttribute('aria-valuenow',selected)
      plot.setAttribute('aria-valuetext',monthLabel(row.month)+', '+units+', '+labels.join(', '))
      draw(plot,k)
    })
  }

  function draw(plot,k) {
    const w = plot.clientWidth, h = plot.clientHeight
    if(!w) return
    const left=40, right=w-9, bottom=h-26
    const x=i=>left+i*(right-left)/(data.length-1)
    const values=data.flatMap(row=>row.index.slice(2*k,2*k+2)).filter(Number.isFinite)
    const reference=k===1 ? 0 : 100
    const step=[20,2,1][k]
    const low=Math.floor(Math.min(reference,...values)/step)*step
    const high=Math.max(low+step,Math.ceil(Math.max(reference,...values)/step)*step)
    const y=v=>bottom-(bottom-10)*(v-low)/(high-low)
    plot.setAttribute('viewBox','0 0 '+w+' '+h)
    let svg=''
    for(let v=low;v<=high;v+=step){
      svg+='<path stroke="'+(v===reference?'#738399':'#303a4a')+'" d="M'+left+' '+y(v)+'H'+right+'"/>'+
        '<text y="'+(y(v)+4)+'">'+v+(k===1?'%':'')+'</text>'
    }
    for(const i of [0,Math.floor(data.length/2),data.length-1]){
      const anchor=i===0?'start':i===data.length-1?'end':'middle'
      svg+='<text text-anchor="'+anchor+'" x="'+x(i)+'" y="'+(h-5)+'">'+monthLabel(data[i].month)+'</text>'
    }
    svg+='<path stroke="#a8b5c5" d="M'+x(selected)+' 10V'+bottom+'"/>'
    plot.innerHTML=svg+monthlyChart.pairLines(data,selected,x,y,2*k)
    monthlyChart.inspect(plot,left,right,data,selected,showMonth)
  }

  const plots=panels.map(([title,a,b],k)=>{
    const panel=document.createElement('article')
    panel.innerHTML='<h2>'+title+'</h2><small></small><div class="priceKeys">'+
      '<span>'+a+'<b id="reading'+2*k+'"></b></span><span>'+b+'<b id="reading'+(2*k+1)+'"></b></span></div>'+
      '<svg tabindex="0" role="slider" aria-label="'+title+'" aria-valuemin="0" aria-describedby="oilHint"></svg>'+
      '<details><summary>Monthly values · '+title+'</summary><table><caption></caption><thead><tr><th>Month</th><th>'+a+'</th><th>'+b+'</th></tr></thead><tbody></tbody></table></details>'
    get('oilPanels').append(panel)
    const plot=panel.querySelector('svg')
    new ResizeObserver(()=>draw(plot,k)).observe(plot)
    return plot
  })

  const buttons=document.querySelectorAll('#oil [data-base]')
  function choose(base){
    data=oilWindow(oilCSV,base)
    for(const button of buttons) button.setAttribute('aria-pressed',button.dataset.base===base)
    plots.forEach((plot,k)=>{
      plot.setAttribute('aria-valuemax',data.length-1)
      const panel=plot.parentElement
      panel.querySelector('caption').textContent=unitsFor(k)
      panel.querySelector('tbody').innerHTML=data.map(row=>'<tr><th scope="row">'+monthLabel(row.month)+
        '</th><td>'+oilReading(row,2*k)+'</td><td>'+oilReading(row,2*k+1)+'</td></tr>').join('')
    })
    showMonth(data.findIndex(row=>row.month===(base==='2014-06'?'2015-01':'2022-06')))
  }
  for(const button of buttons) button.onclick=()=>choose(button.dataset.base)
  get('oilPrev').onclick=()=>showMonth(selected-1)
  get('oilNext').onclick=()=>showMonth(selected+1)
  get('oilDownload').href='data:text/csv;charset=utf-8,'+encodeURIComponent(oilCSV)
  choose('2014-06')
}
