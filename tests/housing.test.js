const assert = require('node:assert/strict')
const fs = require('node:fs')
const compare = require('../investigations/housing/comparison')
const read = name => fs.readFileSync(__dirname+'/../investigations/housing/'+name+'.csv','utf8')
const migration = read('migration')
const housing = read('housing')
const panel = compare(migration,housing)
assert.equal(Object.keys(panel).length,10)
const [header,...lines] = housing.trim().split('\n')
assert.deepEqual(compare(migration,[header,...lines.reverse()].join('\n')),panel)

// Independent reference rates per 1,000 at three decimals, then ACS estimate and margin.
const expected = {
  '06073-2021':[0.823,-12.335,-11.512,8.167,33.9,0.7],
  '06073-2022':[4.082,-5.148,-1.066,7.541,34.1,0.8],
  '06073-2023':[5.473,-8.965,-3.492,9.172,34.4,0.6],
  '06073-2024':[5.386,-6.778,-1.392,9.173,33.9,0.5],
  '06073-2025':[1.865,-7.263,-5.397,9.191,35.1,0.9],
  '04013-2021':[1.241,9.802,11.043,23.150,31.2,0.6],
  '04013-2022':[4.252,7.188,11.440,21.910,32.1,0.7],
  '04013-2023':[6.189,0.479,6.668,20.339,32.7,0.7],
  '04013-2024':[9.297,-0.445,8.852,18.955,32.1,0.7],
  '04013-2025':[4.755,0.202,4.958,16.160,32.7,0.8]
}
for(const [key,reference] of Object.entries(expected)){
  const c = panel[key]
  const rates = [c.internationalRate,c.domesticRate,c.netRate,c.permitRate]
  assert.deepEqual([...rates.map(x=>+x.toFixed(3)),c.burden,c.margin],reference,key)
}
// Guard the direction of each comparison used in the page text.
for(let year=2021;year<=2025;year++){
  const sd = panel['06073-'+year], az = panel['04013-'+year]
  assert.ok(sd.international>0 && sd.net<0 && az.net>0)
  assert.ok(sd.single/sd.units < az.single/az.units)
  for(const units of [c=>c.single,c=>c.units-c.single])
    assert.ok(units(sd)/sd.stock < units(az)/az.stock)
  assert.ok(sd.burden>az.burden && sd.permitRate<az.permitRate)
}
for(const csv of [migration,housing]){
  const verify = input => csv===migration ? compare(input,housing) : compare(migration,input)
  for(const line of csv.trim().split('\n').slice(1)){
    assert.throws(()=>verify(csv.replace(line+'\n','')),/Incomplete/)
    assert.throws(()=>verify(csv.trim()+'\n'+line),/duplicate/)
  }
  assert.throws(()=>verify(csv.replace('06073','6073')),/Invalid/)
  assert.throws(()=>verify(csv.replace('2021','2020')),/Invalid/)
}
for(const bad of ['0','-1','','NaN','1.1'])
  assert.throws(()=>compare(migration.replace('3301110',bad),housing))
assert.throws(()=>compare(migration.replace('-38001','-38000'),housing))
for(const [value,bad] of [['1230332','0'],['0.7','-0.7'],['33.9',''],['10048','-1']])
  assert.throws(()=>compare(migration,housing.replace(value,bad)))
console.log('Housing passed 10 county joins, rates, ACS estimates, margins and invalid inputs')

const elements = {}
const document = {getElementById: id => elements[id] ??= {querySelector:()=>({value:2022})}}
require('node:vm').runInNewContext(fs.readFileSync(__dirname+'/../investigations/housing/view.js','utf8'), {document,countyPanel:panel})
assert.ok(elements.countyRows.innerHTML.includes('21.91'))
assert.equal(decodeURIComponent(elements.countyCsv.href.split(',')[1]),housing)
