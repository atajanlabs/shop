import {
  AmbientLight, BoxGeometry, BufferAttribute, CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, Fog, Group,
  HemisphereLight, InstancedBufferAttribute, InstancedMesh, LinearFilter, Matrix4, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, NeutralToneMapping, PerspectiveCamera, PlaneGeometry, PointLight, Quaternion, Raycaster,
  SRGBColorSpace, Scene, ShaderMaterial, Shape, ShapeGeometry, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js'
import { COUNT, QR_CELL, QR_SIZE, SHELF_STEP, buildShapes } from './shapes.js'

const BG = 0x0c0d0f, BONE = 0xecebe7, ORANGE = 0xff5b1f
const ORDER = ['store', 'chaos', 'shelf', 'orbit', 'parcel', 'code', 'field', 'name']

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a + (b - a) * t
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
// Движение с остановками: задерживается на каждом из n шагов.
const stepped = (p, n) => {
  const x = clamp(p) * (n - 1), k = Math.min(Math.floor(x), n - 2)
  return n < 2 ? 0 : k + smooth(0.28, 0.72, x - k)
}

function roundRect(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y).absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r).absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h).absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r).absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}

function cubeGeometry() {
  const a = 0.5, b = 0.43, points = []
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1])
    points.push(new Vector3(x * a, y * b, z * b), new Vector3(x * b, y * a, z * b), new Vector3(x * b, y * b, z * a))
  return new ConvexGeometry(points)
}

function bubble(text, own) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const font = '600 44px Manrope, sans-serif'
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + 76, h = 104
  canvas.width = w
  canvas.height = h + 14
  ctx.font = font
  ctx.fillStyle = own ? '#ff5b1f' : '#2a2c32'
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, 38)
  ctx.fill()
  ctx.beginPath()
  if (own) { ctx.moveTo(w - 54, h - 8); ctx.lineTo(w - 14, h + 14); ctx.lineTo(w - 18, h - 34) }
  else { ctx.moveTo(54, h - 8); ctx.lineTo(14, h + 14); ctx.lineTo(18, h - 34) }
  ctx.fill()
  ctx.fillStyle = own ? '#0c0d0f' : '#ecebe7'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 38, h / 2 + 2)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const mesh = new Mesh(
    new PlaneGeometry(w / 190, (h + 14) / 190),
    new MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false }),
  )
  return mesh
}

export function createScene({ canvas, bubbles, screens, tags, reduced }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(BG)
  renderer.toneMapping = NeutralToneMapping
  renderer.shadowMap.enabled = true
  const scene = new Scene()
  scene.fog = new Fog(BG, 12, 26)
  const camera = new PerspectiveCamera(30, 1, 0.1, 60)

  const key = new DirectionalLight(0xfffaf2, 2.35)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 5, bottom: -4, near: 1, far: 24 })
  key.shadow.radius = 5
  key.shadow.normalBias = 0.03
  const rim = new DirectionalLight(ORANGE, 1.7)
  const hemi = new HemisphereLight(0xffffff, 0x2a2420, 1.0)
  const lamp = new PointLight(0xff9a4d, 0, 7, 1.6)
  lamp.position.set(-0.5, 0.9, 1.9)
  scene.add(key, key.target, rim, rim.target, hemi, lamp, new AmbientLight(0xffffff, 0.12))

  // Кубики
  const shapes = buildShapes()
  const cubes = new InstancedMesh(cubeGeometry(), new MeshStandardMaterial({ roughness: 0.52, metalness: 0.04 }), COUNT)
  cubes.instanceColor = new InstancedBufferAttribute(new Float32Array(COUNT * 3), 3)
  cubes.castShadow = cubes.receiveShadow = true
  cubes.frustumCulled = false
  scene.add(cubes)
  const seeds = Array.from({ length: COUNT }, () => {
    const axis = new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()
    const a = Math.random() * Math.PI * 2, r = 0.5 + Math.random() * 1.7
    return { delay: Math.random() * 0.42, axis, spin: 3 + Math.random() * 5, ox: Math.cos(a) * r, oy: Math.sin(a) * r * 0.8, oz: (Math.random() - 0.3) * 2.4 }
  })

  // Полка: тёмная доска и оранжевая линия, фирменный приём платформы
  const board = new Group()
  const slab = new Mesh(new BoxGeometry(80, 0.34, 5.2), new MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.75 }))
  slab.position.set(0, -0.17, 0)
  slab.receiveShadow = true
  const line = new Mesh(new BoxGeometry(80, 0.045, 0.045), new MeshBasicMaterial({ color: ORANGE, toneMapped: false }))
  line.position.set(0, -0.01, 2.61)
  board.add(slab, line)
  scene.add(board)

  // Переписка
  const chat = new Group()
  bubbles.forEach(([text, x, y, z, own]) => {
    const m = bubble(text, own)
    m.userData = { x, y, z, phase: x * 3 + z }
    chat.add(m)
  })
  scene.add(chat)

  // Телефон
  const phone = new Group()
  const PW = 1.74, PH = 3.62
  const body = new Mesh(
    new ExtrudeGeometry(roundRect(PW, PH, 0.27), { depth: 0.1, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4, curveSegments: 20 }),
    new MeshStandardMaterial({ color: 0x26282e, roughness: 0.32, metalness: 0.55 }),
  )
  body.position.z = -0.05
  body.castShadow = true
  const glassGeo = new ShapeGeometry(roundRect(PW - 0.07, PH - 0.07, 0.24), 20)
  const at = glassGeo.attributes.position, uv = new Float32Array(at.count * 2)
  for (let i = 0; i < at.count; i++) { uv[i * 2] = at.getX(i) / (PW - 0.07) + 0.5; uv[i * 2 + 1] = at.getY(i) / (PH - 0.07) + 0.5 }
  glassGeo.setAttribute('uv', new BufferAttribute(uv, 2))
  const loader = new TextureLoader()
  const maps = screens.map((src) => {
    const t = loader.load(src)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    t.minFilter = LinearFilter
    t.generateMipmaps = false
    return t
  })
  const glass = new Mesh(glassGeo, new ShaderMaterial({
    uniforms: { a: { value: maps[0] }, b: { value: maps[1] }, t: { value: 0 } },
    vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D a, b; uniform float t; varying vec2 v;
      void main(){
        float edge = 1. - t;
        vec4 c = v.x < edge ? texture2D(a, vec2(v.x + t * .3, v.y)) * (1. - t * .6) : texture2D(b, vec2(v.x - edge, v.y));
        gl_FragColor = vec4(c.rgb, 1.);
        #include <colorspace_fragment>
      }`,
  }))
  glass.position.z = 0.088
  const mark = new Mesh(new BoxGeometry(0.34, 0.34, 0.03), new MeshBasicMaterial({ color: ORANGE, toneMapped: false }))
  mark.position.z = -0.09
  phone.add(body, glass, mark)
  scene.add(phone)

  // Светлая плита под QR
  const side = (QR_SIZE + 8) * QR_CELL
  const plate = new Mesh(
    new ExtrudeGeometry(roundRect(side, side, 0.2), { depth: 0.12, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 12 }),
    new MeshStandardMaterial({ color: BONE, roughness: 0.8, emissive: BONE, emissiveIntensity: 0.18 }),
  )
  plate.castShadow = true
  scene.add(plate)

  // --- камера -------------------------------------------------------------
  let W = 1, H = 1, portrait = false, ratio = 1
  const TAN = Math.tan((camera.fov * Math.PI) / 360)
  const fit = (w, h) => Math.max(h / (2 * TAN * (portrait ? (H < 720 ? 0.37 : 0.5) : 0.8)), w / (2 * TAN * camera.aspect * (portrait ? (H < 720 ? 0.7 : 0.86) : 0.5)))
  const around = (tx, ty, tz, az, el, w, h, sx, sy = 0) => {
    const d = fit(w, h)
    return [tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, tz + Math.cos(az) * Math.cos(el) * d, tx, ty, tz, portrait ? 0 : sx, portrait ? (H < 720 ? 0.25 : 0.21) : sy]
  }
  const poses = [
    (p) => around(0, 1.72, 0, -0.46 + p * 0.32, 0.12 + p * 0.1, 5.5, 4.3, 0.215),
    (p) => [0, 1.7, 12.5 - p * 11.5, 0, 1.7, -30, portrait ? 0 : 0.12, portrait ? 0.12 : 0],
    (p) => around((stepped(p, 4) - 1.5) * SHELF_STEP, 0.85, 0, 0.12, 0.12, 2.9, portrait ? 5 : 4.5, 0.21),
    (p) => around(0, 1.74, 0, 0.1 - p * 0.2, 0.05, portrait ? 3.6 : 5.9, portrait ? 5.9 : 5.1, 0.215),
    () => around(0.12, 1.55, 0, 0.1, 0.12, 5, 4.9, -0.225),
    () => around(0, 1.7, 0, 0, 0, portrait ? 4.3 : 4.5, portrait ? 5.4 : 5.1, 0.23),
    (p) => [0, 3.3 - p * 0.5, 7.5, 0, 0.9, -5, 0, portrait ? -0.24 : -0.16],
    (p) => around(0.05, 0.4, 2.9, 0.3 - p * 0.3, 0.1, portrait ? 6.3 : 4.4, portrait ? 2.7 : H < 720 ? 4.7 : 3.6, 0, H < 720 ? 0.255 : 0.225),
  ]

  // --- состояние -----------------------------------------------------------
  const pointer = new Vector2(9, 9), soft = new Vector2(0, 0), ray = new Raycaster()
  let repel = 0, pointerOn = false
  const m = new Matrix4(), q = new Quaternion(), turnQ = new Quaternion(), UP = new Vector3(0, 1, 0)
  const pos = new Vector3(), scl = new Vector3(), pa = [0, 0, 0, 0], pb = [0, 0, 0, 0]
  const tmp = new Color(), v3 = new Vector3()

  // Собственное движение фигуры. out: x, y, z, поворот вокруг оси Y.
  function place(name, s, i, time, p, out) {
    let x = s.pos[i * 3], y = s.pos[i * 3 + 1], z = s.pos[i * 3 + 2], yaw = 0
    if (name === 'store' || name === 'dot') {
      yaw = reduced ? 0 : Math.sin(time * 0.35) * 0.16
      const c = Math.cos(yaw), n = Math.sin(yaw)
      ;[x, z] = [x * c + z * n, z * c - x * n]
    } else if (name === 'shelf') {
      const px = s.pivot[i], near = clamp(1 - Math.abs(px - (stepped(p, 4) - 1.5) * SHELF_STEP) / SHELF_STEP)
      yaw = -0.45 + near * 0.75 + (reduced ? 0 : Math.sin(time * 0.6 + px) * 0.12)
      const c = Math.cos(yaw), n = Math.sin(yaw), dx = x - px
      x = px + dx * c + z * n
      z = z * c - dx * n
    } else if (name === 'orbit') {
      yaw = (reduced ? 0 : time * 0.12) + p * 1.6
      const tilt = 0.42, cy = y - 1.7
      const c = Math.cos(yaw), n = Math.sin(yaw)
      const rx = x * c + z * n
      z = z * c - x * n
      x = rx * Math.cos(tilt) - cy * Math.sin(tilt)
      y = 1.7 + rx * Math.sin(tilt) + cy * Math.cos(tilt)
      // точки, которые закрыли бы экран телефона, уходят за него
      if (z > 0 && Math.abs(x) < 1.22 && Math.abs(y - 1.8) < 2.4) z = -z
    } else if (name === 'chaos') {
      yaw = s.turn[i] + (reduced ? 0 : time * 0.25)
      if (!reduced) { x += Math.sin(time * 0.4 + s.turn[i] * 5) * 0.12; y += Math.cos(time * 0.33 + s.turn[i] * 7) * 0.12 }
    } else if (name === 'parcel') {
      yaw = -0.5
      const c = Math.cos(yaw), n = Math.sin(yaw)
      ;[x, z] = [x * c + z * n + 1.15, z * c - x * n - 0.35]
    } else if (name === 'name') {
      // буквы стоят перед самой полкой, хвост «j» свисает за край
      z += 2.68
    } else if (name === 'field') {
      const tt = reduced ? 0 : time * 0.7
      y = Math.sin(x * 0.55 + tt) * 0.28 + Math.sin(z * 0.62 - tt * 0.8 + x * 0.2) * 0.3
    }
    out[0] = x; out[1] = y; out[2] = z; out[3] = yaw
  }

  function drawCubes(nameA, nameB, t, time, pA, pB) {
    const A = shapes[nameA], B = shapes[nameB]
    const arr = cubes.instanceColor.array
    const o = ray.ray.origin, d = ray.ray.direction, reach = 0.6
    const wave = nameA === 'field' || nameB === 'field'
    for (let i = 0; i < COUNT; i++) {
      const k = seeds[i], l = clamp((t - k.delay) / 0.58), e = ease(l), arc = Math.sin(l * Math.PI)
      if (e < 1) place(nameA, A, i, time, pA, pa)
      if (e > 0) place(nameB, B, i, time, pB, pb)
      const f = e === 0 ? pa : pb
      if (e > 0 && e < 1) {
        pos.set(mix(pa[0], pb[0], e) + k.ox * arc, mix(pa[1], pb[1], e) + k.oy * arc, mix(pa[2], pb[2], e) + k.oz * arc)
      } else pos.set(f[0], f[1], f[2])
      const size = mix(A.size[i], B.size[i], e)
      if (repel > 0.01) {
        const rx = pos.x - o.x, ry = pos.y - o.y, rz = pos.z - o.z
        const along = rx * d.x + ry * d.y + rz * d.z
        const nx = rx - d.x * along, ny = ry - d.y * along, nz = rz - d.z * along
        const dist = Math.hypot(nx, ny, nz)
        if (dist < reach) {
          const push = ((1 - dist / reach) ** 2 * 0.42 * repel) / (dist + 0.05)
          pos.x += nx * push - d.x * push * 0.25
          pos.y += ny * push
          pos.z += nz * push - d.z * push * 0.25
        }
      }
      q.setFromAxisAngle(UP, mix(e < 1 ? pa[3] : pb[3], e > 0 ? pb[3] : pa[3], e))
      if (arc > 0.001) q.multiply(turnQ.setFromAxisAngle(k.axis, arc * k.spin))
      scl.set(size, size, size * mix(A.flat, B.flat, e))
      cubes.setMatrixAt(i, m.compose(pos, q, scl))
      let r = mix(A.col[i * 3], B.col[i * 3], e), g = mix(A.col[i * 3 + 1], B.col[i * 3 + 1], e), b = mix(A.col[i * 3 + 2], B.col[i * 3 + 2], e)
      if (wave) { // гребни волн загораются оранжевым
        const w = smooth(0.32, 0.57, pos.y) * (nameA === 'field' ? 1 - e : e)
        r = mix(r, 1, w); g = mix(g, 0.105, w); b = mix(b, 0.014, w)
      }
      arr[i * 3] = r; arr[i * 3 + 1] = g; arr[i * 3 + 2] = b
    }
    cubes.instanceMatrix.needsUpdate = true
    cubes.instanceColor.needsUpdate = true
  }

  function resize() {
    W = canvas.clientWidth || innerWidth
    H = canvas.clientHeight || innerHeight
    portrait = W / H < 0.9
    camera.aspect = W / H
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, portrait ? 1.75 : 2) * ratio)
    renderer.setSize(W, H, false)
  }

  // u: 0..1 экран 0, 1..2 переход к экрану 1, 2..3 экран 1 и так далее
  function render(u, time, intro, dt) {
    const last = (ORDER.length - 1) * 2 + 1
    u = clamp(u, 0, last)
    let i = Math.min(Math.floor(u / 2), ORDER.length - 1)
    const r = u - i * 2
    let p = Math.min(r, 1), t = clamp(r - 1)
    if (reduced) t = t < 0.5 ? 0 : 1
    if (t === 1 && i < ORDER.length - 1) { i++; t = 0; p = 0 }
    const j = Math.min(i + 1, ORDER.length - 1)
    const e = ease(t)
    // вес каждой сцены
    const weight = (n) => (n === i ? 1 - t : 0) + (n === j && j !== i ? t : 0)

    // камера
    const A = poses[i](p), B = poses[j](0), c = A.map((v, n) => mix(v, B[n], e))
    soft.x += ((pointerOn ? pointer.x : 0) - soft.x) * Math.min(1, dt * 3)
    soft.y += ((pointerOn ? pointer.y : 0) - soft.y) * Math.min(1, dt * 3)
    const calm = 1 - weight(5)
    camera.position.set(c[0] + soft.x * 0.5 * calm, c[1] + soft.y * 0.25 * calm, c[2])
    camera.lookAt(c[3], c[4], c[5])
    camera.setViewOffset(W, H, -c[6] * W, c[7] * H, W, H)
    camera.updateMatrixWorld()
    const far = camera.position.distanceTo(v3.set(c[3], c[4], Math.max(c[5], -4)))
    scene.fog.near = far + 2.5
    scene.fog.far = far + 15

    key.position.set(c[3] + 3.2, 7.5, 6.5)
    key.target.position.set(c[3], 0.8, 0)
    rim.position.set(c[3] - 6, 3.5, -6)
    rim.target.position.set(c[3], 1, 0)

    repel += ((pointerOn ? calm : 0) - repel) * Math.min(1, dt * 5)
    ray.setFromCamera(pointer, camera)

    if (intro < 1) drawCubes('dot', 'store', intro, time, 0, 0)
    else drawCubes(ORDER[i], ORDER[j], t, time, p, 0)

    lamp.intensity = (i === 0 ? (1 - smooth(0, 0.4, t)) : 0) * smooth(0.7, 1, intro) * 4

    // полка
    const onBoard = (n) => [1, 0, 1, 0, 1, 0, 0, 1][n]
    const bw = mix(onBoard(i), onBoard(j), ease(clamp(t * 1.15)))
    board.position.y = -(1 - bw) * 7
    board.visible = bw > 0.02
    board.scale.x = mix(0.001, 1, ease(clamp(intro * 1.3)))

    // переписка
    const cw = weight(1)
    chat.visible = cw > 0.01
    if (chat.visible) chat.children.forEach((b) => {
      const g = b.userData
      const pull = i === 1 ? ease(t) : 0
      b.position.set(
        mix(portrait ? (g.x - 1.1) * 0.55 : g.x, 0, pull),
        mix(1.7 + g.y * (portrait ? 1.15 : 1) + (reduced ? 0 : Math.sin(time * 0.7 + g.phase) * 0.07), 0.3, pull),
        g.z - (i === 0 ? (1 - e) * 6 : 0),
      )
      const near = camera.position.z - b.position.z
      b.material.opacity = smooth(2.2, 4.6, near) * smooth(17, 9, near) * smooth(0.25, 0.9, cw)
      b.visible = near > 0.4
      b.rotation.set(0, clamp(-g.x * 0.08, -0.3, 0.3), Math.sin(g.phase) * 0.06)
      b.scale.setScalar((1 - pull * 0.8) * (portrait ? 0.62 : 1))
    })

    // телефон
    const here = i === 2 ? ease(t) : i === 3 ? 1 : i === 4 ? 1 - ease(clamp(t * 1.4)) : 0
    phone.visible = here > 0.005
    if (phone.visible) {
      const toSeller = i === 3 ? ease(t) : i > 3 ? 1 : 0
      const spin = i === 3 ? toSeller * Math.PI * 2 : 0
      const step = i === 3 ? stepped(p, 3) : i < 3 ? 0 : 2
      phone.position.set(-toSeller * 0.95, (i === 4 ? (1 - here) * 7 : -(1 - here) * 5) + 1.86 - toSeller * 0.14, toSeller * 0.7)
      phone.scale.setScalar(mix(1.24, 0.92, toSeller))
      phone.rotation.set(reduced ? 0 : Math.sin(time * 0.5) * 0.025, spin + mix(-0.42 + (i === 3 ? p * 0.55 : 0), 0.3, toSeller) + (i === 2 ? (1 - here) * 2 : 0) + (reduced ? 0 : Math.sin(time * 0.4) * 0.05), 0.02)
      const uni = glass.material.uniforms
      if (toSeller > 0.5) { uni.a.value = uni.b.value = maps[3]; uni.t.value = 0 }
      else {
        const k = Math.min(Math.floor(step), 1)
        uni.a.value = maps[k]; uni.b.value = maps[k + 1]; uni.t.value = step - k
      }
    }

    // плита
    const pw = i === 4 ? smooth(0.35, 1, t) : i === 5 ? 1 - smooth(0, 0.6, t) : 0
    plate.visible = pw > 0.005
    plate.scale.setScalar(Math.max(pw, 0.001))
    plate.position.set(0, 1.7, -0.17)
    plate.rotation.x = (1 - pw) * -1.2

    // подписи товаров
    tags.forEach((el, n) => {
      const x = (n - 1.5) * SHELF_STEP
      const show = clamp(1 - Math.abs(x - (stepped(p, 4) - 1.5) * SHELF_STEP) / (SHELF_STEP * 0.6))
      const o = i === 2 ? show * (1 - smooth(0, 0.25, t)) : i === 1 && n === 0 ? smooth(0.85, 1, t) : 0
      el.style.opacity = o
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden'
      if (o > 0.01) {
        v3.set(x, -0.1, 2.6).project(camera)
        el.style.transform = `translate3d(${((v3.x + 1) / 2) * W}px, ${((1 - v3.y) / 2) * H}px, 0) translateX(-50%)`
      }
    })

    renderer.render(scene, camera)
  }

  resize()
  tmp.set(BG)
  return {
    render, resize,
    point(x, y, on) { pointer.set((x / W) * 2 - 1, 1 - (y / H) * 2); pointerOn = on },
    leave() { pointerOn = false },
    slower() { if (ratio > 0.5) { ratio *= 0.8; resize() } },
    compile: () => renderer.compile(scene, camera),
    debug: { scene, camera, shapes, cubes, phone, board, renderer, place },
  }
}
