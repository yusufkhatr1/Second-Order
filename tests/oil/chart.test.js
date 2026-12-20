const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {oilWindow, oilReading} = require('../../investigations/oil/chart')
const {pairLines} = require('../../investigations/monthly-chart')
const read = file=>fs.readFileSync(path.join(__dirname, '../../investigations/oil',file),'utf8')
const csv = read('comparison.csv')
assert.equal(JSON.parse(read('monthly.js').split('const oilCSV = ')[1]),csv)
for(const [base,end,n] of [['2014-06','2015-12',19],['2022-01','2022-12',12]]){
  const rows = oilWindow(csv,base)
  assert.equal(rows.length,n)
  assert.equal(rows[0].month,base)
  assert.equal(rows.at(-1).month,end)
  const source = csv.trim().split('\n').map(line=>line.split(',')).filter(row=>row[9]===base)
  for(const [i,row] of rows.entries()){
    assert.deepEqual(row.prices,source[i].slice(1,3))
    for(const [j,col] of [1,2,5,6].entries()){
      const expected = source[i][col]*100/source[0][col]
      const series = [0,1,4,5][j]
      assert.ok(Math.abs(row.index[series]-expected)<1e-10)
      const pct = (source[i][col]/source[0][col]-1)*100
      const label = expected.toFixed(2)+' ('+(pct>0?'+':'')+pct.toFixed(2)+'%)'
      const price = col===1 ? ' $'+source[i][1]+'/bbl' : col===2 ? ' $'+source[i][2]+'/gal' : ''
      assert.equal(oilReading(row,series),label+price)
    }
    for(const j of [2,3]) assert.equal(oilReading(row,j),row.index[j].toFixed(2)+'%')
  }
  for(const start of [0,2,4]){
    const fields=source[1].slice()
    fields[10+start]=''
    const gap=oilWindow(csv.replace(source[1].join(','),fields.join(',')),base)
    assert.equal(gap[1].index[start],null)
    assert.equal(oilReading(gap[1],start),'Missing')
    assert.deepEqual(gap[2],rows[2])
    const svg=pairLines(gap,1,i=>i,v=>v,start)
    assert.equal(svg.match(/M\d/g).length,3)
    assert.equal(svg.match(/<circle/g).length,1)
    assert.doesNotMatch(svg,/NaN|null|undefined/)
  }
}
console.log('Oil chart passed CSV parity, 124 changes, 62 CPI rates and gaps in every panel')
