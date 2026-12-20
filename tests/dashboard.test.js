const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {monthKeys} = require('../investigations/monthly-chart')
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8')
const html = read('index.html')
assert.match(html, /src="investigations\/monthly-chart.js"[\s\S]*src="src\/app.js"/)
for (const length of [12,19,36,60,120]) {
  const plot = {}
  let cursor = length - 1
  monthKeys(plot, () => cursor, length, i => {cursor = i})
  for (const [key, expected] of [['ArrowRight',length-1], ['Home',0], ['ArrowLeft',0],
    ['ArrowUp',1], ['ArrowRight',2], ['ArrowDown',1], ['Tab',1], ['End',length-1]]) {
    let prevented = false
    plot.onkeydown({key, preventDefault(){prevented = true}})
    assert.equal(prevented, key !== 'Tab')
    assert.equal(cursor, expected)
  }
}

// Check the narrative against the raw prices and spending levels, before rebasing.
const rows = read('investigations/oil/comparison.csv').trim().split('\n').map(line => line.split(','))
const summary = html.split('id="oilTitle"')[1].split('</p>')[0]
const changes = []
for (const [from,to] of [['2014-06','2015-01'],['2022-01','2022-06']]) {
  const first = rows.find(row => row[0] === from)
  const last = rows.find(row => row[0] === to)
  for (const col of [1,5]) {
    const pct = 100 * (last[col] / first[col] - 1)
    changes.push((pct < 0 ? 'fell ' : 'rose ') + Math.abs(pct).toFixed(2) + '%')
  }
}
assert.deepEqual(summary.match(/(?:fell|rose) [\d.]+%/g),changes)
