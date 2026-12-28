// Пересобирает src/qr.js. Запускать, только если изменится адрес сайта.
import qrcode from 'qrcode-generator'
import { writeFileSync } from 'node:fs'

const url = process.argv[2] || 'https://shop.atajan.org'
const qr = qrcode(2, 'M')
qr.addData(url)
qr.make()
const n = qr.getModuleCount()
const rows = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (qr.isDark(r, c) ? 1 : 0)).join(''))
writeFileSync('src/qr.js', `// ${url}\nexport const QR = ${JSON.stringify(rows, null, 2)}\n`)
console.log(n, 'x', n, 'dark', rows.join('').replaceAll('0', '').length)
