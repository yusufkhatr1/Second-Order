// Convert a validated percentage into an exact ratio for display rounding.
// Number.toString() can use scientific notation for very small percentages.
function percentRatio(percent) {
  const [decimal, exponent='0'] = String(percent).split('e')
  const [whole, fraction=''] = decimal.split('.')
  return [BigInt(whole+fraction), 10n ** BigInt(2+fraction.length-Number(exponent))]
}

// Inputs are people and percentages. Baseline differences are zero in every year.
function comparePaths(delta, eligible, participation) {
  if (!Number.isSafeInteger(delta) || !Number.isSafeInteger(delta * 5))
    throw new RangeError('Enter a whole number of people small enough for five years.')
  if (![eligible,participation].every(x=>Number.isFinite(x) && x>=0 && x<=100))
    throw new RangeError('Both percentages must be between 0 and 100.')
  const run = typeof module !== 'undefined' ? require('./labor.js') : laborScenario
  const [e,ed]=percentRatio(eligible)
  const [p,pd]=percentRatio(participation)
  const denominator=ed*pd
  function withDisplayCount(row) {
    // Round half a person away from zero once, without a floating-point tie
    // error (25 * 0.58 is just below 14.5). Keep the model outputs unchanged.
    const numerator=BigInt(row.populationDifference)*e*p
    const half=denominator/2n
    const displayParticipants=Number((numerator+(numerator<0n ? -half : half))/denominator)
    return {...row,displayParticipants}
  }
  return [Array(5).fill(delta), [delta,0,0,0,0]].map(path=>
    run(path,eligible/100,participation/100).map(withDisplayCount))
}
if (typeof module !== 'undefined') module.exports=comparePaths
else {
  const get = id=>document.getElementById(id)
  const magnitude = Math.abs
  const format = x=>magnitude(x).toLocaleString('en-US')
  const signed = x=>magnitude(x)===0?'0':(x<0?'−':'+')+format(x)
  function describe(x) {
    if (!magnitude(x)) return 'no difference after rounding'
    return format(x)+(x<0?' fewer':' more')+(magnitude(x)===1?' participant':' participants')
  }
  function drawTiming(annual,once) {
    const chart=get('yearBars')
    const detail=get('yearDetail')
    // Use the same whole people as the table, including changes that round to zero.
    const pairs=annual.map((row,i)=>[row.displayParticipants,once[i].displayParticipants])
    const scale=Math.max(...pairs.flat().map(magnitude))
    chart.classList.toggle('zero',scale===0)
    chart.classList.toggle('positive',scale>0 && pairs.at(-1)[0]>0)
    chart.replaceChildren()
    pairs.forEach((pair,i)=>{
      const button=document.createElement('button')
      const labels=['Year '+annual[i].year,'Every year '+signed(pair[0]),'Year one only '+signed(pair[1])]
      button.setAttribute('aria-label',labels.join(', '))
      const bars=document.createElement('span')
      bars.className='bars'
      pair.forEach((value,j)=>{
        const bar=document.createElement('span')
        bar.className=j===0?'annualBar':'onceBar'
        bar.style.height=(scale ? magnitude(value)/scale*100 : 0)+'%'
        bars.append(bar)
      })
      button.append(bars,labels[0])
      chart.append(button)
      function inspect() {
        for(const option of chart.children)
          option.setAttribute('aria-pressed',option===button)
        detail.replaceChildren(...labels.map(label=>{
          const span=document.createElement('span')
          span.textContent=label
          return span
        }))
      }
      button.onclick=button.onfocus=inspect
      if(i===annual.length-1)inspect()
    })
  }
  function updateScenario() {
    const fields=['delta','eligible','participation'].map(get)
    const results=get('results')
    try {
      const values=fields.map(f=>f.valueAsNumber)
      const [annual,once]=comparePaths(...values)
      const a=annual[4].displayParticipants, b=once[4].displayParticipants
      get('headline').textContent='Year 5 vs. baseline'
      get('annualTotal').textContent=describe(a)
      get('onceTotal').textContent=describe(b)
      drawTiming(annual,once)
      const rows=get('increments')
      rows.replaceChildren()
      annual.forEach((r,i)=>{
        const tr=rows.insertRow()
        for(const value of [r.year,signed(r.populationDifference),signed(r.displayParticipants),signed(once[i].displayParticipants)])
          tr.insertCell().textContent=value
      })
      get('calculation').textContent='Year 5, repeated change • '+signed(annual[4].populationDifference)+' people × '+values[1]+'% × '+values[2]+'% ≈ '+signed(a)+(magnitude(a)===1?' participant.':' participants.')
      get('scenarioError').textContent=''
      results.hidden=false
    } catch(e) {
      results.hidden=true
      get('scenarioError').textContent=e instanceof RangeError?e.message:'Scenario unavailable. Reload the dashboard.'
    }
  }
  get('controls').oninput=updateScenario
  get('restore').onclick=()=>{
    for(const id of ['delta','eligible','participation'])get(id).value=get(id).defaultValue
    updateScenario()
  }
  updateScenario()
}
