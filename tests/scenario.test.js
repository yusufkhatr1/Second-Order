const assert=require('node:assert/strict')
const compare=require('../src/scenario.js')
for (const [delta,e,p] of [[-100,80,62.5],[1000,50,50],[0,100,100],[17,100,0],[1,50,50],[-5,0,100]]) {
  const [annual,once]=compare(delta,e,p)
  for(let i=0;i<5;i++) {
    assert.equal(annual[i].laborForceDifference,delta*(i+1)*e*p/10000)
    assert.equal(once[i].laborForceDifference,delta*e*p/10000)
  }
}
for(const args of [[NaN,80,62],[1.2,80,62],[1,-1,50],[1,1,101],[1,1,NaN],[Number.MAX_SAFE_INTEGER,50,50]])
  assert.throws(()=>compare(...args),RangeError)
for(const sign of [1,-1]) {
  const [annual,once]=compare(sign*25,58,100)
  assert.deepEqual(annual.map(r=>r.displayParticipants),[15,29,44,58,73].map(n=>sign*n))
  assert.deepEqual(once.map(r=>r.displayParticipants),Array(5).fill(sign*15))
  assert.equal(annual[0].laborForceDifference,sign*25*0.58)
  // Check both sides of a tie, fractional rates and scientific notation.
  for(const [people,e,p,expected] of [
    [25,57.99999999999999,100,14],[25,58.00000000000001,100,15],
    [25,100,58,15],[100,62.5,80,50],[500000000,1e-7,100,1],
    [1,49.99,100,0],[1801439850948198,100,100,1801439850948198]
  ]) {
    const [path]=compare(sign*people,e,p)
    assert.equal(path[0].displayParticipants,expected===0 ? 0 : sign*expected)
  }
}
console.log('6 paths, 6 validation cases and 16 signed rounding cases passed')
