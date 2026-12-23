const el = id => document.getElementById(id)
const names = {
 CLF16OV:['Civilian labor force','People age 16 and older who are employed or unemployed in the civilian noninstitutional population. Changes reflect both population size and participation.'],
 CIVPART:['Participation rate','Share of the civilian noninstitutional population age 16 and older in the labor force.'],
 UNRATE:['Unemployment rate','Share of the labor force that is unemployed. People outside the labor force are excluded from the denominator.'],
 HOUST:['Housing starts','New privately owned housing units where construction has begun, expressed at an annual rate. This measures building activity. Demand also depends on household formation, prices and financing.']
}
let id='CLF16OV', months=60, rows, cursor
const isRate=key=>key==='CIVPART'||key==='UNRATE'
const fmt=(v,key=id)=>v==null?'Missing':isRate(key)?v.toFixed(1)+'%':(v/1000).toFixed(3)+'M'
const label=(d,month='short')=>new Date(d+'-01T12:00Z').toLocaleDateString('en-US',{month,year:'numeric',timeZone:'UTC'})

// Match calendar months even when the series have different release dates.
const yearAgo=date=>(Number(date.slice(0,4))-1)+date.slice(4)
const weightUpdate='2026-01'
function endpoints(key,date){
 const get=month=>series[key].find(row=>row[0]===month)?.[1]
 return [get(yearAgo(date)),get(date)]
}
function comparison(key,date){
 const [prior,v]=endpoints(key,date), rate=isRate(key)
 if(v==null || prior==null || (!rate && prior===0)) return 'YoY unavailable'
 const diff=rate?v-prior:100*(v/prior-1)
 return (diff<0?'−':diff>0?'+':'')+Math.abs(diff).toFixed(rate?1:2)+(rate?' pp':'%')+' YoY'
}
function overview(){
 const date=series.CLF16OV.at(-1)[0]
 const [prior,v]=endpoints('CLF16OV',date)
 el('period').textContent=label(date,'long')
 const previous=yearAgo(date)
 el('annualChange').hidden=v==null || prior==null
 el('weights').hidden=el('annualChange').hidden || !(previous<weightUpdate && date>=weightUpdate)
 let headline='US labor force data unavailable'
 if(v!=null){
  headline='The US labor force estimate stood at '+fmt(v,'CLF16OV')+' people'
  if(prior!=null){
   const change=Math.abs(v-prior)
   const amount=change<1000?(change*1000).toLocaleString('en-US')+' people':(change/1000).toFixed(3)+' million'
   const sign=v<prior?'−':v>prior?'+':''
   const level=(month,value)=>label(month)+' '+fmt(value,'CLF16OV')
   el('priorLevel').textContent=level(previous,prior)
   el('latestLevel').textContent=level(date,v)
   el('difference').textContent=sign+fmt(change,'CLF16OV')+' ('+comparison('CLF16OV',date)+')'
   headline='US labor force estimate '+(change===0?'unchanged':(v>prior?'up ':'down ')+amount)+' in a year'
  }
 }
 el('lead').textContent=headline
 function movement(key,name){
  const [a,b]=endpoints(key,date)
  if(a==null || b==null) return name+' lacks a yearly comparison'
  if(a===b) return name+' was unchanged at '+fmt(b,key)
  return name+(b>a?' rose':' fell')+' from '+fmt(a,key)+' to '+fmt(b,key)
 }
 el('context').textContent=movement('CIVPART','Participation')+', while '+movement('UNRATE','the unemployment rate')+'.'
}
function button(parent,html,selected,action){
 const b=document.createElement('button')
 b.innerHTML=html
 b.setAttribute('aria-pressed',selected)
 b.onclick=()=>{
  for(const option of el(parent).children)
   option.setAttribute('aria-pressed',option===b)
  action()
 }
 el(parent).appendChild(b)
}
// Separate subpaths keep gaps visible in both the large chart and sparklines.
function geometry(data,left,right,top,bottom){
 const values=data.map(r=>r[1]).filter(v=>v!=null)
 const low=values.length?Math.min(...values):0
 const span=values.length?Math.max(...values)-low:0
 const x=i=>left+i*(right-left)/Math.max(1,data.length-1)
 const y=v=>bottom-(bottom-top)*(span?(v-low)/span:0.5)
 let path='', pen=false
 data.forEach(([,v],i)=>{
  if(v==null){pen=false;return}
  path+=(pen?'L':'M')+x(i)+' '+y(v).toFixed(2)
  pen=true
 })
 return {x,y,path,low,span}
}
function sparkline(data){
 const {path,y}=geometry(data.slice(-24),2,116,3,37)
 const last=data.at(-1)[1]
 const dot=last==null?'':'<circle fill="currentColor" cx="116" cy="'+y(last)+'" r="2.5"/>'
 return '<svg viewBox="0 0 120 40" aria-hidden="true"><path stroke="currentColor" stroke-width="1.7" fill="none" d="'+path+'"/>'+dot+'</svg>'
}
function menu(){
 el('list').replaceChildren()
 for(const [key,[name]] of Object.entries(names)){
  if(!(name+' '+key).toLowerCase().includes(el('search').value.trim().toLowerCase())) continue
  const data=series[key], [date,v]=data.at(-1)
  const meta='<span class="row meta"><span>'+comparison(key,date)+'</span>'+label(date)+'</span>'
  button('list',name+'<b>'+fmt(v,key)+'</b>'+sparkline(data)+meta,key===id,()=>{id=key;render()})
 }
 el('empty').hidden=el('list').childElementCount>0
}
function render(){
 const units={CLF16OV:'Millions of people',HOUST:'Millions of units at an annual rate'}
 el('title').textContent=names[id][0]
 el('units').textContent=(units[id]||'Percent')+' / Monthly, seasonally adjusted'
 el('definition').textContent=names[id][0]+'.'
 el('note').textContent=names[id][1]
 el('source').href='https://fred.stlouisfed.org/series/'+id
 el('source').textContent=(id==='HOUST'?'Census / HUD':'BLS')+' via FRED ↗'
 el('seriesId').textContent=id
 // Include the starting observation for the twelve-month difference and its CSV.
 rows=series[id].slice(months===12?-13:-months)
 const crosses=id!=='HOUST' && rows[0][0]<weightUpdate && rows.at(-1)[0]>=weightUpdate
 el('weightBreak').hidden=!crosses
 el('plot').setAttribute('aria-describedby',crosses?'units weightBreak':'units')
 const gaps=rows.filter(r=>r[1]==null)
 el('gap').textContent=gaps.length?'Missing · '+gaps.map(r=>label(r[0])).join(', '):''
 cursor=rows.length-1
 chart()
}
function chart(){
 if(el('dashboard').hidden) return
 const plot=el('plot'), w=plot.clientWidth, h=plot.clientHeight
 const left=54, right=w-10, bottom=h-33
 const {x,y,path,low,span}=geometry(rows,left,right,15,bottom)
 plot.setAttribute('viewBox','0 0 '+w+' '+h)
 let html=''
 const steps=span?4:0
 for(let i=0;path && i<=steps;i++){
  const v=low+span*i/4
  const tick=isRate(id)?v.toFixed(2):(v/1000).toFixed(id==='HOUST'?3:2)
  html+='<path stroke="#303a4a" d="M'+left+' '+y(v)+'H'+right+'"/><text x="0" y="'+(y(v)+4)+'">'+tick+'</text>'
 }
 const ticks=w<560?2:5
 for(let t=0;t<=ticks;t++){
  const i=Math.round((rows.length-1)*t/ticks)
  html+='<text text-anchor="'+(t===ticks?'end':'middle')+'" x="'+x(i)+'" y="'+(h-6)+'">'+label(rows[i][0])+'</text>'
 }
 if(!el('weightBreak').hidden){
  const pos=x(rows.findIndex(([date])=>date===weightUpdate))
  html+='<path id="weightLine" stroke="var(--gold)" stroke-dasharray="5 3" d="M'+pos+' 10V'+bottom+'"/>'
 }
 if(months===12){
  for(const i of [0,rows.length-1]){
   const value=rows[i][1]
   if(value!=null) html+='<circle cx="'+x(i)+'" cy="'+y(value)+'" r="7" fill="none" stroke="var(--mint)" stroke-width="2"/>'
  }
 }
 plot.innerHTML='<g fill="#b3bfce" font-family="monospace" font-size="11">'+html+'</g><path fill="none" stroke="#91e1cc" stroke-width="2.5" stroke-linejoin="round" d="'+path+'"/><g id="marker"></g>'
 const inspect=i=>{
  cursor=Math.max(0,Math.min(i,rows.length-1))
  const [d,v]=rows[cursor], pos=x(cursor)
  const guide='<path d="M'+pos+' 10V'+bottom+'" stroke="#8ba2a5" stroke-dasharray="3 4"/>'
  el('marker').innerHTML=guide+(v==null?'':'<circle fill="#91e1cc" cx="'+pos+'" cy="'+y(v)+'" r="5"/>')
  const updated=d===weightUpdate && !el('weightBreak').hidden
  el('read').textContent=label(d)+' · '+fmt(v)
  plot.setAttribute('aria-valuenow',cursor)
  plot.setAttribute('aria-valuetext',el('read').textContent+(updated?' · New population weights':''))
 }
 plot.onpointerdown=plot.onpointermove=e=>{
  const bounds=plot.getBoundingClientRect()
  const localX=(e.clientX-bounds.left)*w/bounds.width
  inspect(Math.round((localX-left)/(right-left)*(rows.length-1)))
 }
 plot.setAttribute('aria-valuemax',rows.length-1)
 monthlyChart.monthKeys(plot,()=>cursor,rows.length,inspect)
 inspect(cursor)
}
el('search').oninput=menu
el('download').onclick=()=>{
 const a=document.createElement('a')
 const unit={CLF16OV:'thousands_of_people',HOUST:'thousands_of_units_annual_rate'}[id]||'percent'
 a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('month,'+id+'_'+unit+'\n'+rows.map(r=>r.join(',')).join('\n'))
 a.download=id+'-'+months+'m.csv'
 a.click()
}
for(const link of document.querySelectorAll('#methodLink,a[href="#washerMethods"]')){
 link.onclick=event=>{
  // Reopen and focus a collapsed section even when the hash hasn't changed.
  if(link.hash===location.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey){
   event.preventDefault()
   navigate()
  }
 }
}
overview()
menu()
for(const n of [12,36,60,120])
 button('ranges',n/12+'Y',months===n,()=>{months=n;render()})
render()
new ResizeObserver(chart).observe(el('plot'))

el('loadWarning').hidden=true

// Keep dashboard controls and chart selection intact across view changes.
function navigate() {
 const hash=location.hash
 const views=['oil','washer','housing']
 const brief=views.find(id=>hash==='#'+id || hash==='#'+id+'Methods')
 const switching=el(brief || 'dashboard').hidden
 el('dashboard').hidden=!!brief
 for(const id of views) el(id).hidden=id!==brief
 const nav=document.querySelector('nav')
 const current=brief && !hash.endsWith('Methods')?'#investigations':hash || '#overview'
 const simulator=hash==='#scenario' || hash==='#scenarioMethods'
 el('methodLink').href=brief?'#'+brief+'Methods':simulator?'#scenarioMethods':'#methodology'
 for(const link of nav.querySelectorAll('a')){
  if(link.hash===current) link.setAttribute('aria-current',current==='#overview'?'page':'location')
  else link.removeAttribute('aria-current')
 }
 const credits={washer:'Consumer Price Index · US Bureau of Labor Statistics',housing:'US Census Bureau · PEP, ACS and Building Permits Survey'}
 const titles={washer:'2018 washer tariffs',oil:'Oil and US consumption',housing:'Migration and rent burden'}
 el('credit').textContent=credits[brief] || 'Monthly indicators via FRED, Federal Reserve Bank of St. Louis'
 document.title=brief?titles[brief]+' | Second Order':'Second Order | US indicators'
 const target=el(hash.slice(1))
 const details=target?.closest('details')
 if(details){
  details.open=true
  details.querySelector('summary').focus({preventScroll:true})
  details.scrollIntoView()
 } else if(switching){
  if(brief) el(brief+'Title').focus({preventScroll:true})
  else if(hash==='#investigations') target.focus({preventScroll:true})
  if(brief || !target) window.scrollTo(0,0)
  else target.scrollIntoView()
 }
}
window.addEventListener('hashchange',navigate)
navigate()
