import Lenis from 'lenis'
import { createScene } from './scene.js'
import './style.css'

const root = document.documentElement
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const panels = [...document.querySelectorAll('.panel')]
const texts = panels.map((s) => s.querySelector('.panel-in'))
const steps = [...document.querySelectorAll('.steps li')]
const data = JSON.parse(document.getElementById('scene-data').textContent)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

let marks = []
function measure() {
  const h = innerHeight
  marks = panels.map((s) => {
    const top = s.offsetTop
    return [top, Math.max(top + 1, top + s.offsetHeight - h)]
  })
}

// Положение прокрутки -> шкала сцены: целые отрезки чередуют экран и переход.
function progress(y) {
  for (let i = 0; i < marks.length; i++) {
    const [a, b] = marks[i]
    if (y < a) return i === 0 ? 0 : i * 2 - clamp((a - y) / (a - marks[i - 1][1]))
    if (y <= b) return i * 2 + (y - a) / (b - a)
  }
  return marks.length * 2 - 1
}

function paintText(u) {
  texts.forEach((el, i) => {
    const d = u < i * 2 ? i * 2 - u : u > i * 2 + 1 ? u - i * 2 - 1 : 0
    const o = i === texts.length - 1 && u > i * 2 ? 1 : clamp(1 - d * 2.1)
    el.style.opacity = o
    el.style.visibility = o < 0.01 ? 'hidden' : 'visible'
  })
  const p = clamp(u - 6)
  const now = p < 0.25 ? 0 : p < 0.75 ? 1 : 2
  steps.forEach((li, n) => li.classList.toggle('on', n === now))
}

const bar = document.querySelector('.topbar')
const onScroll = () => bar.classList.toggle('is-scrolled', scrollY > 40)
addEventListener('scroll', onScroll, { passive: true })

let lenis = null
if (!reduced) {
  lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.9, anchors: { duration: 2.2 } })
}

function start(scene) {
  const DEV = import.meta.env.DEV
  let u = progress(scrollY), intro = scrollY > 50 || reduced ? 1 : 0
  let before = performance.now(), slow = 0, frames = 0, clock = 0
  const frame = (now) => {
    const dt = Math.min((now - before) / 1000, 0.05)
    const raw = now - before
    before = now
    clock += dt
    lenis?.raf(now)
    const target = progress(scrollY)
    u += (target - u) * (1 - Math.exp(-dt * 9))
    if (Math.abs(target - u) < 0.0004) u = target
    if (clock > 0.35 && intro < 1) intro = Math.min(1, intro + dt / 2.6)
    paintText(u)
    scene.render(u, clock, intro, dt)
    // слабому телефону уменьшаем чёткость, а не плавность
    if (clock > 3 && raw < 200) {
      frames++
      if (raw > 24) slow++
      if (frames === 60) { if (slow > 30) scene.slower(); frames = slow = 0 }
    }
    if (!DEV || !window.__stop) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  root.classList.add('ready')
  if (DEV) window.__shop = { scene, progress, paintText, marks: () => marks }
  let width = innerWidth
  addEventListener('resize', () => {
    // На телефоне высота меняется, когда прячется адресная строка: сцену из-за этого не дёргаем.
    if (innerWidth === width && matchMedia('(pointer: coarse)').matches) return measure()
    width = innerWidth
    measure()
    scene.resize()
  })
  if (matchMedia('(hover: hover)').matches && !reduced) {
    addEventListener('pointermove', (e) => scene.point(e.clientX, e.clientY, true), { passive: true })
    document.addEventListener('pointerleave', () => scene.leave())
  }
}

async function boot() {
  onScroll()
  await Promise.race([document.fonts.load('700 40px Manrope', 'Atajan'), new Promise((r) => setTimeout(r, 2500))])
  try {
    root.classList.add('gl')
    measure()
    const scene = createScene({
      canvas: document.querySelector('.stage'),
      tags: [...document.querySelectorAll('.tag')],
      bubbles: data.bubbles,
      screens: data.screens,
      reduced,
    })
    start(scene)
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView()
    addEventListener('load', measure)
  } catch (error) {
    // Без WebGL остаётся обычная страница с текстом и картинкой.
    console.warn(error)
    root.classList.remove('gl')
    root.classList.add('no-gl', 'ready')
    if (lenis) { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf) }; requestAnimationFrame(raf) }
  }
}
boot()
