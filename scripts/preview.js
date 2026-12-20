// README figure from the same monthly series and scaling as the dashboard.
const {oilWindow} = require('../investigations/oil/chart')
module.exports = function preview(csv) {
  const rows = oilWindow(csv,'2022-01')
  const x = i => 80 + 80*i
  const y = index => +(302 - 3.8*(index-100)).toFixed(2)
  const text = (a,b,s,size=18,color='#b3bfce',anchor='start') =>
    `<text x="${a}" y="${b}" font-size="${size}" fill="${color}" text-anchor="${anchor}">${s}</text>`
  const parts = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1030 420" font-family="Arial, sans-serif">',
    '<title>2022 monthly Brent and US regular gasoline prices relative to January</title>',
    '<rect width="1030" height="420" rx="16" fill="#101824"/>',
    text(34,43,'Oil and gasoline prices in 2022',29,'#f2f6fc'),
    text(34,75,'Percent change since January'),
    '<path d="M480 107V340" stroke="#8090a4" stroke-dasharray="4 5"/>'
  ]
  for(const pct of [0,10,20,30,40,50]){
    const h = y(100+pct)
    parts.push(text(65,h+6,pct+'%',17,'#b3bfce','end'),
      `<path d="M80 ${h}H960" stroke="${pct?'#303a4a':'#748499'}"/>`)
  }
  'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').forEach((m,i)=>
    parts.push(text(x(i),366,m,17,'#b3bfce','middle')))
  for(const [j,name,color,left] of [[0,'Brent crude','#91e1cc',564],[1,'US regular gasoline','#abbcf9',755]]){
    const line = rows.map((row,i)=>x(i)+','+y(row.index[j])).join(' ')
    const june = rows[5].index[j]
    parts.push(`<g stroke="${color}" stroke-width="4" fill="none"${j?' stroke-dasharray="9 5"':''}><polyline points="${line}"/><path d="M${left} 37h36"/></g>`,
      `<circle cx="480" cy="${y(june)}" r="6" fill="${color}"/>`,
      text(left+46,44,name,19,color),text(left+46,75,'June  +'+(june-100).toFixed(2)+'%',18,color))
  }
  parts.push(text(34,401,'Source  ·  US Energy Information Administration via FRED  ·  Monthly, unadjusted',16),'</svg>')
  return parts.join('\n')+'\n'
}
