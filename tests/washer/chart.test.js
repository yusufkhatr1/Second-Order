const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const priceWindow = require('../../investigations/washer/chart')
const read = file => fs.readFileSync(path.join(__dirname, '../../investigations/washer',file),'utf8')
const raw = JSON.parse(read('monthly.js').split('const appliancePrices = ')[1])
const csv = read('prices.csv').trim().split('\n').slice(1).map(row=>row.split(','))
const jan = priceWindow(raw,'2018-01')
const dec = priceWindow(raw,'2017-12')
for(const [i,[month,a,x,b,y]] of csv.entries()){
  assert.equal(jan[i].month,month)
  assert.deepEqual(jan[i].raw,[+a,+b])
  for(const [j,expected] of [+x,+y].entries()){
    assert.ok(Math.abs(jan[i].index[j]-expected)<1e-10)
    assert.ok(Math.abs(dec[i].index[j]-100*[a,b][j]/[86.228,63.347][j])<1e-10)
  }
}
const changes = row => row.index.map(v=>(v-100).toFixed(2))
assert.deepEqual(changes(jan[12]),['0.00','0.00'])
assert.deepEqual(changes(jan[13]),['-5.07','0.54'])
assert.deepEqual(changes(jan[17]),['12.45','2.22'])
assert.deepEqual(changes(dec[17]),['18.29','2.87'])
assert.deepEqual(changes(jan[19]),['9.57','3.04'])
assert.deepEqual(priceWindow(raw.toReversed(),'2018-01'),jan)
assert.throws(()=>priceWindow([...raw,raw[0]],'2018-01'),/Duplicate/)
assert.throws(()=>priceWindow(raw,'2019-01'),/Missing comparison/)
const gap = priceWindow(raw.toSpliced(13,1),'2018-01')
assert.deepEqual(gap[13].index,[null,null])
assert.deepEqual(gap[14],jan[14])
for(const value of [null,0,-1,NaN,Infinity,'']){
  const copy = structuredClone(raw)
  copy[13][1]=value
  assert.deepEqual(priceWindow(copy,'2018-01')[13].index,[null,jan[13].index[1]])
  copy[12][2]=value
  assert.throws(()=>priceWindow(copy,'2018-01'),/Missing comparison/)
}
console.log('Washer chart passed for 80 rebased values, both bases, endpoints, duplicates, gaps and invalid data')
