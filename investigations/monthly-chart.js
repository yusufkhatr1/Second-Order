// Both investigations have one equally spaced point per calendar month.
const monthlyChart = (() => {
  const monthLabel = month => new Date(month+'-01T12:00Z').toLocaleDateString('en-US',
    {month:'short',year:'numeric',timeZone:'UTC'})
  function inspect(plot,left,right,data,selected,showMonth) {
    plot.onpointerdown = plot.onpointermove = e => {
      const offset = e.clientX-plot.getBoundingClientRect().left
      const i = Math.round((offset-left)/(right-left)*(data.length-1))
      if(i!==selected) showMonth(i)
    }
    plot.onkeydown = e => {
      const moves = {ArrowRight:selected+1,ArrowUp:selected+1,ArrowLeft:selected-1,ArrowDown:selected-1,Home:0,End:data.length-1}
      if(Object.hasOwn(moves,e.key)){
        e.preventDefault()
        showMonth(moves[e.key])
      }
    }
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
  return {monthLabel,inspect,pairLines}
})()
if (typeof module !== 'undefined') module.exports = monthlyChart
