const el = id => document.getElementById(id)
const names = {
 CLF16OV:['Civilian labor force','People age 16 and older who are employed or unemployed in the civilian noninstitutional population. Changes reflect both population size and participation.'],
 CIVPART:['Participation rate','Share of the civilian noninstitutional population age 16 and older in the labor force.'],
 UNRATE:['Unemployment rate','Share of the labor force that is unemployed. People outside the labor force are excluded from the denominator.'],
 HOUST:['Housing starts','New privately owned housing units where construction has begun, expressed at an annual rate. This measures building activity. Demand also depends on household formation, prices and financing.']
}
let id='CLF16OV', months=60, rows, cursor
const fmt=(v,key=id)=>v==null?'Missing':['CIVPART','UNRATE'].includes(key)?v.toFixed(1)+'%':(v/1000).toFixed(3)+'M'
const label=d=>new Date(d+'-01T12:00Z').toLocaleDateString('en-US',{month:'short',year:'numeric',timeZone:'UTC'})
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
function menu(){
 el('list').innerHTML=''
 for(const [key,[name]] of Object.entries(names)){
  if(!(name+' '+key).toLowerCase().includes(el('search').value.trim().toLowerCase())) continue
  button('list',name+'<span class="row"><code>'+key+'</code>'+fmt(series[key].at(-1)[1],key)+'</span>',key===id,()=>{id=key;render()})
 }
 if(!el('list').children.length) el('list').textContent='No matching indicators'
}
function render(){
 const data=series[id], [date,v]=data.at(-1), prior=data.at(-13)?.[1]
 const rate=['UNRATE','CIVPART'].includes(id)
 const diff=v==null || prior==null || (!rate && prior===0) ? null :
  rate?v-prior:100*(v/prior-1)
 el('title').textContent=names[id][0]
 el('date').textContent=label(date)+' · '+id
 el('value').textContent=fmt(v)
 el('change').textContent=!Number.isFinite(diff)?'Yearly comparison unavailable':(diff>0?'+':'')+diff.toFixed(1)+(rate?' pp':'%')+' year over year'
 el('note').textContent=names[id][1]
 el('source').href='https://fred.stlouisfed.org/series/'+id
 el('source').textContent=(id==='HOUST'?'Census / HUD':'BLS')+' via FRED ↗'
 rows=data.slice(-months)
 cursor=rows.length-1
 chart()
}
function chart(){
 const plot=el('plot'), w=Math.max(260,plot.clientWidth), h=265
 const values=rows.map(r=>r[1]).filter(v=>v!=null)
 const low=Math.min(...values), span=Math.max(Math.max(...values)-low,0.1)
 const x=i=>65+i*(w-80)/(rows.length-1), y=v=>220-200*(v-low)/span
 plot.setAttribute('viewBox','0 0 '+w+' '+h)
 let html='', path='', pen=false
 for(let i=0;values.length && i<=4;i++){
  const v=low+span*i/4
  html+='<path stroke="#344146" d="M65 '+y(v)+'H'+w+'"/><text x="0" y="'+(y(v)+4)+'">'+fmt(v)+'</text>'
 }
 const ticks=w<480?2:4
 for(let t=0;t<=ticks;t++){
  const i=Math.round((rows.length-1)*t/ticks)
  html+='<text text-anchor="'+(t===ticks?'end':'middle')+'" x="'+x(i)+'" y="250">'+label(rows[i][0])+'</text>'
 }
 rows.forEach(([d,v],i)=>{
  if(v==null){pen=false;return}
  path+=(pen?'L':'M')+x(i)+' '+y(v)
  pen=true
 })
 plot.innerHTML='<g fill="#a5b9bc" font-family="monospace" font-size="11">'+html+'</g><path fill="none" stroke="#86ebc3" stroke-width="2.5" d="'+path+'"/><g id="marker"></g>'
 const inspect=i=>{
  cursor=Math.max(0,Math.min(i,rows.length-1))
  const [d,v]=rows[cursor], pos=x(cursor)
  el('marker').innerHTML='<path d="M'+pos+' 14V225" stroke="#8ba2a5" stroke-dasharray="3 4"/>'+(v==null?'':'<circle fill="#86ebc3" cx="'+pos+'" cy="'+y(v)+'" r="5"/>')
  el('read').textContent=label(d)+'  ·  '+fmt(v)
 }
 plot.onpointerdown=plot.onpointermove=e=>{
  const bounds=plot.getBoundingClientRect()
  const localX=(e.clientX-bounds.left)*w/bounds.width
  inspect(Math.round((localX-65)/(w-80)*(rows.length-1)))
 }
 plot.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();inspect(cursor+(e.key==='ArrowRight'?1:-1))}}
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
menu()
for(const n of [12,36,60,120])
 button('ranges',n/12+'Y',months===n,()=>{months=n;render()})
window.onresize=chart
render()

el('loadWarning').hidden=true
