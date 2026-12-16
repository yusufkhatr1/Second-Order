// Run in JavaScriptCore with jsc labor.js labor.test.js
const scenario = typeof require === "function" ? require("./labor.js") : laborScenario
function check(changes, expected) {
  const actual = scenario(changes, .8, .625)
  actual.forEach((r,i)=>{
    if (r.laborForceDifference !== expected[i]) throw Error('Unexpected result in year '+r.year)
  })
}
check([0,0,0,0,0],[0,0,0,0,0])
check([-100,-100,-100,-100,-100],[-50,-100,-150,-200,-250])
check([100,0,0,0,0],[50,50,50,50,50])
check([100,0,-100,0,0],[50,50,0,0,0])
for (const args of [[[1],.8,.6], [[1,2,3,4,5],80,.6], [[1,2,3,4,5],.8,-1]]) {
  let rejected=false
  try {scenario(...args)} catch(e) {rejected=true}
  if(!rejected) throw Error('Invalid input accepted')
}
;(typeof print === 'function' ? print : console.log)('7 checks passed')
