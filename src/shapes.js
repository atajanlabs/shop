import { QR } from './qr.js'

// Вся сцена собрана из одних и тех же кубиков. Здесь описано, где стоит каждый
// из них в каждой фигуре: точка, лавка, хаос, полка, орбита, посылка, QR, поле, имя.

export const COUNT = 3000

const C = {
  bone: 0xecebe7,
  shade: 0xb9b7b0,
  orange: 0xff5b1f,
  ink: 0x0c0d0f,
  coal: 0x2a2c32,
  grey: 0x8b8d93,
  glow: 0xffb46b,
  wine: 0x9c2438,
  sand: 0xcfb9a0,
  sage: 0x8fa37f,
  rose: 0xf0a58c,
  gold: 0xd9a441,
  kraft: 0xb98a5c,
}

let seed = 7
const rnd = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const LETTERS = {
  s: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  h: ['10000', '10000', '10110', '11001', '10001', '10001', '10001'],
  o: ['00000', '00000', '01110', '10001', '10001', '10001', '01110'],
  p: ['00000', '11110', '10001', '10001', '11110', '10000', '10000'],
}

class Voxels {
  constructor() {
    this.map = new Map()
  }
  set(x, y, z, color) {
    this.map.set(`${x},${y},${z}`, [x, y, z, color])
  }
  // Заполняет только поверхность тела: внутренние кубики всё равно не видны.
  solid([x0, x1], [y0, y1], [z0, z1], inside, color) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) {
          if (!inside(x, y, z)) continue
          if (
            inside(x + 1, y, z) && inside(x - 1, y, z) && inside(x, y + 1, z) &&
            inside(x, y - 1, z) && inside(x, y, z + 1) && inside(x, y, z - 1)
          ) continue
          this.set(x, y, z, typeof color === 'function' ? color(x, y, z) : color)
        }
  }
  list(size, [cx, cy, cz] = [0, 0, 0], extra = {}) {
    return [...this.map.values()].map(([x, y, z, color]) => ({
      x: (x - cx) * size, y: (y - cy) * size, z: (z - cz) * size, color, size, ...extra,
    }))
  }
}

function dot() {
  const v = new Voxels()
  v.solid([0, 13], [0, 13], [0, 13], (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < 14 && y < 14 && z < 14, C.orange)
  return v.list(0.045, [6.5, -4, 6.5])
}

function store() {
  const v = new Voxels()
  const W = 34, F = 15
  for (let x = 0; x < W; x++) {
    for (let z = 0; z <= F; z++) {
      v.set(x, 18, z, C.shade)
      if (x === 0 || x === W - 1) for (let y = 0; y < 18; y++) v.set(x, y, z, C.bone)
    }
    for (let y = 0; y < 18; y++) {
      const door = x >= 21 && x <= 28 && y >= 1 && y <= 12
      const win = x >= 4 && x <= 17 && y >= 4 && y <= 12
      if (door) {
        const frame = x === 21 || x === 28 || y === 12 || y === 5
        v.set(x, y, F - 1, frame ? C.coal : C.glow)
        if (x === 27 && (y === 6 || y === 7)) v.set(x, y, F, C.orange)
      } else if (win) {
        v.set(x, y, F - 4, C.glow)
        if (x === 4 || x === 17) for (let z = F - 3; z < F; z++) v.set(x, y, z, C.coal)
        if (y === 4) for (let z = F - 3; z <= F; z++) v.set(x, y, z, C.coal)
      } else v.set(x, y, F, C.bone)
    }
    v.set(x, 0, F + 1, C.grey)
    if (x >= 20 && x <= 29) v.set(x, 0, F + 2, C.grey)
  }
  // платье и флакон в витрине
  const dress = ['0011100', '0011100', '0001000', '0011100', '0111110', '0111110', '1111111']
  dress.forEach((row, r) => [...row].forEach((c, i) => c === '1' && v.set(5 + i, 11 - r, F - 2, C.orange)))
  for (let y = 5; y < 8; y++) for (let x = 13; x < 16; x++) v.set(x, y, F - 2, C.rose)
  v.set(14, 8, F - 2, C.coal)
  // полосатый навес
  for (let x = -1; x <= W; x++)
    for (let k = 0; k < 7; k++) {
      const stripe = Math.floor((x + 1) / 3) % 2 === 0
      v.set(x, 17 - Math.round(k * 0.62), F + 1 + k, stripe ? C.orange : C.bone)
      if (k === 6 && (x + 1) % 3 !== 2) v.set(x, 12, F + 1 + k, stripe ? C.orange : C.bone)
    }
  // вывеска
  for (let x = 2; x <= 31; x++) for (let y = 19; y <= 29; y++) v.set(x, y, F - 1, C.coal)
  ;['s', 'h', 'o', 'p'].forEach((l, n) =>
    LETTERS[l].forEach((row, r) => [...row].forEach((c, i) => c === '1' && v.set(4 + n * 6 + i, 27 - r + (l === 'p' ? 0 : 0), F, C.bone))))
  for (const x of [28, 29]) for (const y of [21, 22]) v.set(x, y, F, C.orange)
  // куст у двери
  v.solid([31, 35], [0, 3], [19, 23], (x, y, z) => Math.abs(x - 33) < 2 && y >= 0 && y < 3 && Math.abs(z - 21) < 2, C.wine)
  v.solid([29, 37], [2, 10], [17, 25], (x, y, z) => (x - 33) ** 2 + (y - 5.6) ** 2 + (z - 21) ** 2 < 8.4, C.sage)
  return v.list(0.112, [16.5, 0, 9])
}

export const SHELF_STEP = 5.4

function shelf() {
  const items = []

  const dress = new Voxels()
  const waist = (y) => y > 17 ? 3.7 + Math.min(y - 17, 3) * 0.3 : 3.7 + ((17 - y) / 17) ** 1.25 * 6
  dress.solid([-11, 11], [0, 26], [-8, 8], (x, y, z) => {
    if (y < 0 || y > 26) return false
    if (y > 22) return Math.abs(Math.abs(x) - 2.6) < 0.8 && Math.abs(z) < 1.2
    const a = Math.atan2(z, x)
    const fold = y < 16 ? 1 + 0.09 * Math.cos(a * 9) : 1
    return (x / fold) ** 2 + (z / fold / 0.68) ** 2 < waist(y) ** 2
  }, (x, y) => (y === 17 || y === 18 ? C.bone : y < 2 ? C.wine : C.orange))
  items.push(dress.list(0.1))

  const bag = new Voxels()
  const bagIn = (x, y, z) => {
    const w = 9.4 - y * 0.12
    return y >= 0 && y <= 13 && Math.abs(x) < w && Math.abs(z) < 3.6 - (y > 11 ? 1 : 0)
  }
  bag.solid([-10, 10], [0, 13], [-4, 4], bagIn, (x, y, z) => {
    if (z > 1 && Math.abs(x) < 2 && y >= 5 && y <= 7) return C.gold
    if (z > 1 && y > 6) return C.wine
    return C.sand
  })
  bag.solid([-7, 7], [13, 21], [0, 1], (x, y) => {
    const r = Math.hypot(x, (y - 13) * 0.85)
    return y > 13 && r > 4.6 && r < 6.2
  }, C.wine)
  items.push(bag.list(0.105))

  const scent = new Voxels()
  scent.solid([-7, 7], [0, 15], [-4, 4], (x, y, z) => {
    const c = Math.min(y, 15 - y) < 1 ? 1 : 0
    return y >= 0 && y <= 15 && Math.abs(x) < 6.8 - c && Math.abs(z) < 3.6 - c
  }, (x, y, z) => (z > 2 && Math.abs(x) < 4 && y > 4 && y < 10 ? C.bone : y > 12 ? 0xf7d3c4 : C.rose))
  scent.solid([-3, 3], [16, 17], [-3, 3], (x, y, z) => y >= 16 && y <= 17 && Math.hypot(x, z) < 2.3, C.gold)
  scent.solid([-4, 4], [18, 23], [-4, 4], (x, y, z) => y >= 18 && y <= 23 && Math.hypot(x, z) < 3.5, C.coal)
  items.push(scent.list(0.105))

  const lip = new Voxels()
  const tube = (r, a, b, color) => lip.solid([-6, 6], [a, b], [-6, 6], (x, y, z) => y >= a && y <= b && Math.hypot(x, z) < r, color)
  tube(4.5, 0, 10, (x, y) => (y === 9 ? C.gold : C.coal))
  tube(3.7, 11, 14, C.gold)
  lip.solid([-4, 4], [15, 25], [-4, 4], (x, y, z) => y >= 15 && Math.hypot(x, z) < 3.1 && y < 22 + x * 0.9, 0xd12f3f)
  items.push(lip.list(0.105))

  return items.flatMap((list, n) =>
    list.filter((p) => p.z > -0.32 || Math.abs(p.x) > 0.5).map((p) => ({ ...p, x: p.x + (n - 1.5) * SHELF_STEP, pivot: (n - 1.5) * SHELF_STEP })))
}

function chaos() {
  return Array.from({ length: COUNT }, () => {
    const a = rnd() * Math.PI * 2
    const r = 1.6 + rnd() ** 0.7 * 7
    return {
      x: Math.cos(a) * r, y: 1.6 + Math.sin(a) * r * 0.62, z: 5 - rnd() * 22,
      size: 0.03 + rnd() ** 3 * 0.17,
      color: [C.orange, C.bone, C.grey, C.coal, C.coal][Math.floor(rnd() * 5)],
      turn: rnd() * 6,
    }
  })
}

// Каркасная сфера с первого экрана atajan.org, только из кубиков.
function orbit() {
  const list = []
  const R = 2.75, rings = 10
  const per = Math.floor(COUNT / (rings * 2))
  for (let k = 0; k < rings; k++)
    for (let i = 0; i < per; i++) {
      const a = (i / per) * Math.PI * 2
      const lon = (k / rings) * Math.PI
      list.push({ x: Math.cos(a) * Math.cos(lon) * R, y: Math.sin(a) * R, z: Math.cos(a) * Math.sin(lon) * R })
      const lat = ((k + 1) / (rings + 1) - 0.5) * Math.PI
      list.push({ x: Math.cos(a) * Math.cos(lat) * R, y: Math.sin(lat) * R, z: Math.sin(a) * Math.cos(lat) * R })
    }
  return list.map((p) => ({ ...p, y: p.y + 1.7, size: 0.026, color: C.orange }))
}

function parcel() {
  const v = new Voxels()
  const [w, h, d] = [23, 17, 19]
  v.solid([0, w], [0, h], [0, d], (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x <= w && y <= h && z <= d, (x, y, z) => {
    if (Math.abs(x - w / 2) < 2 && (y === h || y > h - 5)) return C.orange
    if (z === d && x > 14 && x < 22 && y > 2 && y < 8) return C.bone
    return (x + y + z) % 11 === 0 ? 0xa97c50 : C.kraft
  })
  return v.list(0.088, [w / 2, 0, d / 2])
}

export const QR_CELL = 0.125
export const QR_SIZE = QR.length

function code() {
  const list = []
  const n = QR.length, sub = 3, s = QR_CELL / sub
  QR.forEach((row, r) => [...row].forEach((c, i) => {
    if (c !== '1') return
    for (let a = 0; a < sub; a++) for (let b = 0; b < sub; b++)
      list.push({
        x: (i - n / 2) * QR_CELL + (a + 0.5) * s,
        y: 1.7 + (n / 2 - r) * QR_CELL - (b + 0.5) * s,
        z: 0, size: s * 1.04, color: C.ink,
      })
  }))
  return list
}

function field() {
  const nx = 74, nz = 39
  return Array.from({ length: nx * nz }, (_, i) => ({
    x: ((i % nx) - nx / 2) * 0.34, y: 0, z: 3 - Math.floor(i / nx) * 0.42, size: 0.1, color: C.coal,
  }))
}

// Имя рисуем настоящим шрифтом сайта и читаем пиксели.
function name(text = 'atajan') {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  for (let h = 40; h > 10; h--) {
    ctx.font = `700 ${h}px Manrope, sans-serif`
    const w = Math.ceil(ctx.measureText(text).width)
    canvas.width = w + 2
    canvas.height = h * 2
    ctx.font = `700 ${h}px Manrope, sans-serif`
    ctx.fillText(text, 1, h * 1.2)
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
    const on = (x, y) => x >= 0 && y >= 0 && x < canvas.width && y < canvas.height && data[(y * canvas.width + x) * 4 + 3] > 120
    const v = new Voxels()
    const base = Math.round(h * 1.2)
    const D = Math.max(3, Math.round(h * 0.17))
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
      if (!on(x, y)) continue
      v.set(x, base - y, D, C.bone)
      if (!on(x + 1, y) || !on(x - 1, y) || !on(x, y - 1) || !on(x, y + 1)) for (let z = 0; z < D; z++) v.set(x, base - y, z, C.shade)
    }
    const q = Math.max(3, Math.round(h * 0.17))
    for (let x = 0; x < q; x++) for (let y = 1; y <= q; y++) for (let z = 0; z <= D; z++)
      if (x === 0 || y === 1 || z === D || x === q - 1 || y === q) v.set(w + 2 + x, y, z, C.orange)
    if (v.map.size <= COUNT) return v.list(5.6 / (w + q), [(w + q) / 2 + 1, 0.5, -D * 0.5])
  }
  return []
}

// Приводим фигуру к общему числу кубиков. Лишние прячем внутри видимых.
function pack(list, { flat = 1, mix = true } = {}) {
  const order = list.map((_, i) => i)
  if (mix) for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  const pos = new Float32Array(COUNT * 3), col = new Float32Array(COUNT * 3)
  const size = new Float32Array(COUNT), pivot = new Float32Array(COUNT), turn = new Float32Array(COUNT)
  for (let i = 0; i < COUNT; i++) {
    const p = list[order[i % order.length]]
    pos.set([p.x, p.y, p.z], i * 3)
    // sRGB -> linear
    ;[16, 8, 0].forEach((s, k) => { col[i * 3 + k] = (((p.color >> s) & 255) / 255) ** 2.2 })
    size[i] = i < order.length ? p.size : 0
    pivot[i] = p.pivot || 0
    turn[i] = p.turn || 0
  }
  return { pos, col, size, pivot, turn, flat, total: list.length }
}

export const buildShapes = () => ({
  dot: pack(dot()),
  store: pack(store()),
  chaos: pack(chaos()),
  shelf: pack(shelf()),
  orbit: pack(orbit()),
  parcel: pack(parcel()),
  code: pack(code(), { flat: 0.35 }),
  field: pack(field()),
  name: pack(name()),
})
