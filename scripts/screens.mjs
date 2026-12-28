// Рисует экраны телефона для сцены: public/screens/<язык>-<номер>.webp
// Запуск: node scripts/screens.mjs (нужны Playwright и sharp).
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'
const { chromium } = createRequire(import.meta.url)('playwright')

const uri = (p, t) => `data:${t};base64,${readFileSync(p).toString('base64')}`
const pic = [0, 1, 2, 3].map((n) => uri(`scripts/screens/p${n}.jpg`, 'image/jpeg'))
const T = {
  ru: {
    cart: 'Корзина', dress: 'Платье с поясом', lip: 'Помада, оттенок 02', left: 'осталось 3', size: 'Размер', color: 'Цвет', colors: ['оранжевый', 'чёрный'], add: 'В корзину', dl: ['доставка', '20 TMT по Ашхабаду'], pl: ['оплата', 'При получении'],
    checkout: 'Оформление', how: 'Как получить', delivery: 'Доставка', pickup: 'Самовывоз', name: ['Имя', 'Айна'], phone: ['Телефон', '+993 6X XX XX XX'], pay: 'Чем оплатите', cash: 'Наличными', term: 'Картой через терминал', total: 'Итого', order: 'Заказать',
    num: 'Заказ 1008', wait: 'Магазин собирает заказ', save: 'Сохраните эту страницу: здесь видно, что с заказом', ship: 'Доставка', payl: 'Оплата', cashl: 'При получении: наличными', call: 'Позвонить в магазин', back: 'В магазин',
    orders: 'Заказы', new: 'Новый заказ № 1008', see: 'Посмотреть', st: 'ждёт ответа', kv: [['покупатель', 'Айна'], ['телефон', '+993 6X XX XX XX'], ['адрес', 'Ашхабад, мкр Мир 7'], ['оплата', 'Наличные']], accept: 'Принять', ring: 'Позвонить', tabs: ['Заказы', 'Товары', 'Магазин'], qty: 'M, оранжевый',
  },
  tk: {
    cart: 'Sebet', dress: 'Guşakly köýnek', lip: 'Pomada, öwüşgini 02', left: '3 sany galdy', size: 'Ölçegi', color: 'Reňki', colors: ['narynç', 'gara'], add: 'Sebede goş', dl: ['eltip bermek', 'Aşgabatda 20 TMT'], pl: ['töleg', 'Alanyňyzda'],
    checkout: 'Sargyt etmek', how: 'Nädip alarsyňyz', delivery: 'Eltip bermek', pickup: 'Özüňiz alyp gidersiňiz', name: ['Adyňyz', 'Aýna'], phone: ['Telefon', '+993 6X XX XX XX'], pay: 'Nädip tölärsiňiz', cash: 'Nagt', term: 'Terminal arkaly kart bilen', total: 'Jemi', order: 'Sargyt et',
    num: 'Sargyt 1008', wait: 'Dükan sargydy taýýarlaýar', save: 'Bu sahypany ýatda saklaň: sargydyň ýagdaýy şu ýerde görünýär', ship: 'Eltip bermek', payl: 'Töleg', cashl: 'Alanyňyzda: nagt', call: 'Dükana jaň et', back: 'Dükana',
    orders: 'Sargytlar', new: 'Täze sargyt № 1008', see: 'Gör', st: 'jogaba garaşýar', kv: [['alyjy', 'Aýna'], ['telefon', '+993 6X XX XX XX'], ['salgy', 'Aşgabat, Mir 7'], ['töleg', 'Nagt']], accept: 'Kabul et', ring: 'Jaň et', tabs: ['Sargytlar', 'Harytlar', 'Dükan'], qty: 'M, narynç',
  },
}
const css = `@font-face{font-family:Manrope;src:url(${uri('public/fonts/manrope.woff2', 'font/woff2')});font-weight:200 800}
*{box-sizing:border-box;margin:0}body{width:400px;height:850px;overflow:hidden;background:#101114;color:#ecebe7;font:500 18px/1.4 Manrope;position:relative;padding:0 24px}
.st{display:flex;justify-content:space-between;font-size:15px;font-weight:700;padding:18px 12px 12px}.st i{width:96px;height:26px;border-radius:20px;background:#000;margin-top:-4px}
.top{display:flex;justify-content:space-between;align-items:center;padding:10px 0 16px;font-size:17px}.top b{font-size:26px;letter-spacing:-.04em}.o{color:#ff5b1f}
.m{font-family:'JetBrains Mono',monospace}.mu{color:#9a9ca2}h1{font-size:40px;letter-spacing:-.045em;line-height:1.05}
.ph{margin:0 -24px;height:372px;background-size:cover;background-position:center 60%;border-bottom:3px solid #ff5b1f}
.b{display:flex;align-items:center;justify-content:center;height:60px;border-radius:40px;font-weight:700;font-size:19px;border:1.5px solid #4a4c53}.p{background:#ff5b1f;color:#0c0d0f;border-color:#ff5b1f}
.r{display:flex;gap:10px}.c{padding:9px 18px;border-radius:14px;border:1.5px solid #3a3c42;font-weight:600}.c.on{background:#ecebe7;color:#0c0d0f}
.l{height:3px;background:#ff5b1f;margin:18px 0}.kv{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #2b2d33}
.f{border:1.5px solid #4a4c53;border-radius:16px;padding:13px 16px;background:#17181c}.lab{font-weight:700;margin:16px 0 8px;font-size:17px}
.ra{display:flex;gap:12px;align-items:center;padding:7px 0}.ra i{width:22px;height:22px;border-radius:50%;background:#3a3c42}.ra.on i{background:#ff5b1f;border:5px solid #101114;box-shadow:0 0 0 2px #ff5b1f}
.n{background:#3a1b10;border-radius:18px;padding:16px 18px;display:flex;justify-content:space-between;align-items:center;font-weight:700}
.it{display:flex;gap:14px;align-items:center;padding:10px 0}.it img{width:62px;height:62px;border-radius:14px;object-fit:cover}.it div{flex:1;line-height:1.3}
.tab{position:absolute;left:0;right:0;bottom:0;display:flex;border-top:1px solid #2b2d33;background:#101114}.tab span{flex:1;text-align:center;padding:18px 0 30px;font-size:16px;color:#9a9ca2}.tab .on{color:#ecebe7;font-weight:700;box-shadow:inset 0 3px #ff5b1f}`
const st = '<div class="st"><span>12:40</span><i></i><span>87%</span></div>'
const top = (t, n) => `<div class="top"><b>Aýna Moda<span class="o">.</span></b><span>${t.cart}${n ? ` <span class="o m">(${n})</span>` : ''}</span></div>`
const kv = (a, b, x = '') => `<div class="kv ${x}"><span class="mu">${a}</span><span>${b}</span></div>`
const item = (n, a, b, c) => `<div class="it"><img src="${pic[n]}"><div><b>${a}</b><br><span class="mu m" style="font-size:15px">${b}</span></div><span class="m">${c}</span></div>`
const screens = [
  (t) => `${st}${top(t)}<div class="ph" style="background-image:url(${pic[0]})"></div>
    <h1 style="margin-top:18px;font-size:35px">${t.dress}</h1><p class="m" style="font-size:21px;margin-top:4px">480 TMT <span class="mu" style="font-size:16px">${t.left}</span></p>
    <div class="lab">${t.size}</div><div class="r"><span class="c">S</span><span class="c on">M</span><span class="c">L</span></div>
    <div class="b p" style="margin-top:24px">${t.add}</div>`,
  (t) => `${st}${top(t, 2)}<h1>${t.checkout}</h1><div class="l"></div><div class="lab" style="margin-top:0">${t.how}</div>
    <div class="ra on"><i></i>${t.delivery}<span class="mu m" style="margin-left:auto">20 TMT</span></div><div class="ra"><i></i>${t.pickup}</div>
    <div class="lab">${t.name[0]}</div><div class="f">${t.name[1]}</div><div class="lab">${t.phone[0]}</div><div class="f m">${t.phone[1]}</div>
    <div class="lab">${t.pay}</div><div class="ra on"><i></i>${t.cash}</div><div class="ra"><i></i>${t.term}</div>
    <div style="display:flex;justify-content:space-between;font-size:24px;font-weight:700;margin:16px 0 14px"><span>${t.total}</span><span class="m">585 TMT</span></div><div class="b p">${t.order}</div>`,
  (t) => `${st}${top(t)}<h1>${t.num}</h1><div class="n" style="margin:18px 0 14px;color:#ff7a45">${t.wait}</div><p class="mu" style="font-size:16px">${t.save}</p><div class="l"></div>
    ${item(0, t.dress, 'M', '480')}${item(3, t.lip, '×1', '85')}<div style="height:8px"></div>${kv(t.ship, '<span class="m">20 TMT</span>')}${kv(t.payl, t.cashl)}
    <div style="display:flex;justify-content:space-between;font-size:26px;font-weight:700;margin:16px 0 22px"><span>${t.total}</span><span class="m">585 TMT</span></div><div class="b">${t.call}</div>`,
  (t) => `${st}<div class="n" style="margin:6px 0 22px">${t.new}<span class="b" style="height:42px;padding:0 16px;font-size:15px">${t.see}</span></div><h1>№ 1008</h1><p class="o m" style="margin-top:4px;font-size:16px">${t.st}</p><div class="l"></div>
    ${item(0, t.dress, t.qty, '480')}${item(3, t.lip, '×1', '85')}${t.kv.map(([a, b]) => kv(`<span class="m" style="font-size:15px">${a}</span>`, b)).join('')}
    <div style="display:flex;justify-content:space-between;font-size:26px;font-weight:700;margin:14px 0 16px"><span>${t.total}</span><span class="m">585 TMT</span></div>
    <div class="r"><div class="b p" style="flex:1.2">${t.accept}</div><div class="b" style="flex:1">${t.ring}</div></div><div class="tab"><span class="on">${t.tabs[0]} <b class="o m">(1)</b></span><span>${t.tabs[1]}</span><span>${t.tabs[2]}</span></div>`,
]
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 400, height: 850 }, deviceScaleFactor: 2 })
for (const [lang, t] of Object.entries(T)) for (const [n, draw] of screens.entries()) {
  await page.setContent(`<html lang="${lang}"><style>${css}</style><body>${draw(t)}</body></html>`)
  await page.evaluate(() => document.fonts.ready)
  await sharp(await page.screenshot()).webp({ quality: 82 }).toFile(`public/screens/${lang}-${n}.webp`)
}
await browser.close()
