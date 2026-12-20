// The explorer and both investigations have one equally spaced point per calendar month.
const monthlyChart = (() => {
  const monthLabel = month => new Date(month+'-01T12:00Z').toLocaleDateString('en-US',
    {month:'short',year:'numeric',timeZone:'UTC'})
  function monthKeys(plot, current, length, select) {
    plot.onkeydown = e => {
      const i = current()
      const moves = {ArrowRight:i+1,ArrowUp:i+1,ArrowLeft:i-1,ArrowDown:i-1,Home:0,End:length-1}
      if(Object.hasOwn(moves,e.key)){
        e.preventDefault()
        select(Math.max(0,Math.min(length-1,moves[e.key])))
      }
    }
  }
  function inspect(plot,left,right,data,selected,showMonth) {
    plot.onpointerdown = plot.onpointermove = e => {
      const offset = e.clientX-plot.getBoundingClientRect().left
      const i = Math.round((offset-left)/(right-left)*(data.length-1))
      if(i!==selected) showMonth(i)
    }
    monthKeys(plot,()=>selected,data.length,showMonth)
  }
  function pairLines(data,selected,x,y,start=0){
    let svg=''
    for(const j of [1,0]){
      let path='', pen=false
      data.forEach(({index},i)=>{
        if(index[start+j]==null){ pen=false; return }
        path += (pen?'L':'M') + x(i)+' '+y(index[start+j])
        pen=true
      })
      const color = j?'var(--blue)':'var(--mint)'
      svg += `<path class="priceLine" fill="none" stroke="${color}" stroke-width="2.6"
        stroke-linejoin="round" stroke-dasharray="${j?'6 4':'none'}" d="${path}"/>`
      const value = data[selected].index[start+j]
      if(value!=null) svg += `<circle cx="${x(selected)}" cy="${y(value)}" r="${j?6:4}" fill="${color}" stroke="var(--panel)" stroke-width="1.5"/>`
    }
    return svg
  }
  return {monthLabel,monthKeys,inspect,pairLines}
})()
if (typeof module !== 'undefined') module.exports = monthlyChart
