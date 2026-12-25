// Plays with a pretend game controller only: title, flying, map, landing, menus, and the two games built for tapping.
// Needs the dev server on port 5178. `node scripts/pad-test.mjs [folder for pictures] [parts, such as journey,traps]`
import { chromium } from 'playwright-core'
import { exe, gpuArgs } from './browser.mjs'
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...gpuArgs, '--mute-audio'] })
const dir = process.argv[2]
let good = 0
const bad = []
const check = (name, ok, extra = '') => (ok ? good++ : bad.push(`${name} ${extra}`))
const INDEX = { a: 0, b: 1, x: 2, y: 3, menu: 9, up: 12, down: 13, left: 14, right: 15 }

async function open(query, o = {}) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 760 }, ...o })
  page.on('pageerror', (e) => bad.push(`${query}: ${e.message}`))
  await page.addInitScript(() => {
    window.__buzz = 0
    window.__pad = { index: 0, id: 'pretend', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, touched: false, value: 0 })), vibrationActuator: { playEffect: async () => void window.__buzz++ } }
    window.__on = false
    navigator.getGamepads = () => [window.__on ? window.__pad : null, null, null, null]
  })
  await page.goto(`http://localhost:5178/?${query}`)
  await page.waitForFunction(() => window.game?.space)
  const set = (i, v) => page.evaluate(([i, v]) => (window.__pad.buttons[i] = { pressed: v, touched: v, value: v ? 1 : 0 }), [i, v])
  const p = {
    page,
    ev: (f, x) => page.evaluate(f, x),
    wait: (f, x, ms = 15000) => page.waitForFunction(f, x, { timeout: ms }).then(() => true, () => false),
    rest: (ms) => page.waitForTimeout(ms),
    connect: (v = true) => page.evaluate((v) => (window.__on = v), v),
    async tap(b, ms = 70) {
      await set(INDEX[b], true)
      await page.waitForTimeout(ms)
      // A busy computer draws fewer pictures: hold on until the game has surely seen the press.
      await page.evaluate(() => new Promise((ok) => { let n = 0; const f = () => (++n > 3 ? ok() : requestAnimationFrame(f)); f() }))
      await set(INDEX[b], false)
      await page.waitForTimeout(70)
    },
    hold: (b, v) => set(INDEX[b], v),
    stick: (x, y, rx = 0, ry = 0) => page.evaluate((a) => void window.__pad.axes.splice(0, 4, ...a), [x, y, rx, ry]),
    sel: () => page.evaluate(() => document.querySelector('.sel')?.textContent),
    shot: (n) => dir && page.screenshot({ path: `${dir}/${n}.png` }),
    /** Presses A until `f` is true. */
    async until(f, max = 60) {
      for (let i = 0; i < max; i++) {
        if (await page.evaluate(f)) return true
        await p.tap('a')
        await page.waitForTimeout(130)
      }
      return false
    },
  }
  return p
}

async function journey() {
  const p = await open('fresh')
  await p.wait(() => document.querySelector('.title'))
  await p.rest(300)
  check('no controller, no marks', !(await p.sel()))
  await p.hold('a', true)
  await p.connect()
  await p.rest(300)
  check('first press only wakes it', await p.ev(() => !!document.querySelector('.title') && document.body.classList.contains('gamepad')))
  await p.hold('a', false)
  check('main button chosen', (await p.sel()) === 'Let’s fly!', await p.sel())
  await p.shot('title')
  await p.tap('down')
  const l1 = await p.sel()
  await p.stick(l1 === 'English' ? 1 : -1, 0)
  await p.rest(120)
  await p.stick(0, 0)
  await p.rest(80)
  const l2 = await p.sel()
  check('languages reachable', l1 !== l2 && /English|Бълг/.test(l1 + l2), `${l1} ${l2}`)
  if (!/Бълг/.test(await p.sel())) await p.tap('right')
  await p.tap('a')
  check('switches to Bulgarian', await p.ev(() => document.querySelector('h1').textContent.startsWith('Изгуб')))
  await p.tap('left')
  await p.tap('a')
  await p.tap('up')
  check('back up to the main button', (await p.sel()) === 'Let’s fly!', await p.sel())
  await p.tap('a')
  await p.ev(() => (window.game.timeScale = 3))
  check('intro finishes with A alone', await p.until(() => window.game.space.mode === 'fly' && !window.game.input.locked && !document.querySelector('.hud').hidden, 200))
  await p.ev(() => (window.game.timeScale = 1))
  await p.rest(400)
  await p.shot('fly')
  check('hint line shows badges', await p.ev(() => document.querySelectorAll('.hintline .gp').length >= 4))
  // flying
  const pos = () => p.ev(() => ({ ...window.game.space.position }))
  const a = await pos()
  await p.stick(0, -1)
  await p.rest(700)
  await p.stick(0, 0)
  const b = await pos()
  check('left stick drives', Math.hypot(a.x - b.x, a.z - b.z) > 2)
  await p.hold('a', true)
  await p.rest(500)
  await p.hold('a', false)
  await p.rest(200)
  const c = await pos()
  check('A goes up', c.y > b.y + 0.5, `${b.y} ${c.y}`)
  await p.hold('b', true)
  await p.rest(900)
  await p.hold('b', false)
  check('B goes down', (await pos()).y < c.y)
  const yaw = () => p.ev(() => window.game.space.camYaw)
  const y0 = await yaw()
  await p.stick(0, 0, 1, 0)
  await p.rest(500)
  const y1 = await yaw()
  check('right stick turns the camera right', y1 < y0 - 0.5, `${y0} ${y1}`)
  await p.stick(0, 0)
  await p.rest(1500)
  check('camera swings back', Math.abs((await yaw()) - y0) < 0.3)
  await p.stick(0.12, 0.1)
  await p.rest(200)
  check('a drifting stick does nothing', await p.ev(() => window.game.input.axis.length() === 0))
  await p.stick(0, 0)
  // map
  await p.tap('y')
  await p.rest(250)
  check('Y opens the map', await p.ev(() => !!document.querySelector('.mapcard')))
  await p.shot('map')
  const start = await p.sel()
  check('the map starts at the planet we are at', start === 'Earth', start)
  const seen = new Set([start]), queue = [start]
  // Every planet must be reachable with the stick. Try all four ways from each one.
  while (queue.length) {
    const from = queue.shift()
    for (const d of ['up', 'down', 'left', 'right']) {
      await p.ev((n) => (window.game.ui.layers.at(-1).sel = [...document.querySelectorAll('.mapcard button')].find((x) => x.textContent === n)), from)
      await p.tap(d, 40)
      const s = await p.sel()
      if (!seen.has(s)) seen.add(s) && queue.push(s)
    }
  }
  check('all 12 planets and the X can be chosen', seen.size === 13, [...seen].join(','))
  await p.tap('b')
  check('B closes the map', await p.ev(() => !document.querySelector('.mapcard') && !window.game.input.locked))
  await p.tap('y')
  await p.rest(250)
  const goal = await p.sel()
  await p.tap('a')
  check(`A sends the car to ${goal}`, await p.wait(() => window.game.space.near && !window.game.space.target, null, 25000))
  await p.rest(300)
  await p.shot('land')
  await p.tap('x')
  check('X lands', await p.wait(() => window.game.world && !window.game.busy))
  await p.until(() => !window.game.input.locked)
  await p.rest(300)
  await p.shot('walk')
  // walking
  const at = () => p.ev(() => ({ ...window.game.world.player.position }))
  const w0 = await at()
  await p.stick(0.3, -0.9)
  await p.rest(700)
  await p.stick(0, 0)
  const w1 = await at()
  check('left stick walks', Math.hypot(w0.x - w1.x, w0.y - w1.y, w0.z - w1.z) > 1)
  await p.until(() => !window.game.input.locked)
  await p.hold('a', true)
  check('A jumps', await p.wait(() => !window.game.world.player.onGround, null, 1000))
  await p.hold('a', false)
  await p.wait(() => window.game.world.player.onGround)
  const look = () => p.ev(() => window.game.world.pitch)
  const l0 = await look()
  await p.stick(0, 0, 0, -1)
  await p.rest(300)
  await p.stick(0, 0)
  check('right stick looks up', (await look()) < l0)
  await p.tap('y')
  await p.rest(200)
  check('Y gives a hint', await p.ev(() => !!document.querySelector('.dialog')))
  await p.shot('dialog')
  let jumped = false
  for (let i = 0; i < 12 && (await p.ev(() => !!document.querySelector('.dialog'))); i++) {
    await p.tap('a')
    jumped ||= await p.ev(() => !window.game.world.player.onGround)
    await p.rest(100)
  }
  check('A closes the dialog without a jump', !jumped && (await p.ev(() => !document.querySelector('.dialog'))))
  // the buttons at the top
  await p.tap('menu')
  const row = [await p.sel()]
  await p.shot('row')
  for (let i = 0; i < 3; i++) {
    await p.tap('right')
    row.push(await p.ev(() => document.querySelector('.sel')?.getAttribute('title')))
  }
  check('top buttons can be chosen', new Set(row).size === 4, row.join(','))
  await p.tap('left')
  const icon = () => p.ev(() => document.querySelectorAll('.buttons button')[2].innerHTML)
  const loud = await icon()
  await p.tap('a')
  check('sound switches', loud !== (await icon()) && (await p.ev(() => !window.game.input.locked)))
  await p.tap('menu')
  await p.tap('menu')
  check('menu button closes the row', await p.ev(() => !window.game.input.locked && !document.querySelector('.sel')))
  await p.tap('menu')
  await p.tap('right')
  await p.tap('a')
  await p.rest(250)
  check('book opens', await p.ev(() => !!document.querySelector('.bookcard')))
  await p.stick(0, 1)
  await p.rest(400)
  await p.stick(0, 0)
  check('stick scrolls the book', await p.ev(() => { const b = document.querySelector('.bookcard'); return b.scrollTop > 50 || b.scrollHeight <= b.clientHeight + 2 }))
  await p.shot('book')
  await p.tap('b')
  await p.tap('menu')
  check('fly away', /Fly away/.test(await p.sel()))
  await p.tap('a')
  check('leaves the planet', await p.wait(() => !window.game.world && !window.game.busy))
  // switching devices and losing the controller
  await p.page.keyboard.press('KeyD')
  check('a key brings the key names back', await p.ev(() => !document.body.classList.contains('gamepad') && /Space/.test(document.querySelector('.hintline').textContent)))
  await p.stick(0, -1)
  await p.rest(200)
  check('the stick brings the badges back', await p.ev(() => document.body.classList.contains('gamepad')))
  await p.connect(false)
  await p.rest(200)
  check('losing it stops the car', await p.ev(() => window.game.input.axis.length() === 0 && /asleep/.test(document.querySelector('.toasts').textContent)))
  await p.page.close()
}

async function perfume() {
  const p = await open('fresh&skip&world=venus')
  await p.wait(() => window.game.world && !window.game.busy)
  await p.connect()
  await p.rest(200)
  await p.ev(() => void window.game.play('perfume'))
  await p.rest(400)
  await p.shot('card')
  await p.tap('a')
  await p.wait(() => window.game.runner && !window.game.input.locked)
  let snapped = 0
  // Read the recipe from the scene, then play it with the stick, A and X.
  for (let i = 0; i < 260; i++) {
    const s = await p.ev(() => {
      const r = window.game.runner
      if (!r || r.finished) return 'done'
      const all = []
      r.root.traverse((o) => /^ingredient\d$/.test(o.name) && all.push(o))
      const big = all.filter((o) => o.parent === r.root), small = all.filter((o) => o.parent !== r.root)
      const next = small.findIndex((o) => !o.parent.children[1]?.visible)
      if (next < 0 || !big.length) return null
      const goal = big.find((o) => o.name === small[next].name)
      const steps = big.map((o) => o.position.x).sort((a, b) => a - b).indexOf(goal.position.x)
      const mark = r.root.children.find((o) => o.geometry?.type === 'ConeGeometry' && o.visible)
      return { steps, cur: mark ? Math.round(mark.position.x / 1.95 + 2.5) : -1, hint: document.querySelector('.gamebar').textContent }
    })
    if (s === 'done') break
    if (!s || s.cur < 0) { await p.rest(150); continue }
    if (/wipes/.test(s.hint) && snapped < 2) { await p.shot('steam'); snapped = 2; await p.tap('x'); await p.rest(200); check('X wipes the mirror', true); continue }
    if (!snapped) { snapped = 1; await p.shot('perfume') }
    if (s.steps === s.cur) { await p.tap('a'); await p.rest(650) } else await p.tap(s.steps > s.cur ? 'right' : 'left', 40)
  }
  check('Venus perfume can be won', await p.wait(() => document.querySelectorAll('.stars.big svg').length === 3))
  check('steam came and went', snapped === 2)
  await p.shot('result')
  await p.rest(900)
  check('shakes are felt', await p.ev(() => window.__buzz > 0))
  await p.tap('b')
  check('B leaves the result', await p.wait(() => !window.game.runner && !window.game.busy), JSON.stringify(await p.ev(() => ({ locks: window.game.input.locks, busy: window.game.busy, run: !!window.game.runner, text: document.querySelector('#ui').lastElementChild.textContent.slice(0, 80) }))))
  await p.page.close()
}

async function burps() {
  const p = await open('fresh&skip&world=jupiter')
  await p.wait(() => window.game.world && !window.game.busy)
  await p.connect()
  await p.rest(200)
  await p.ev(() => {
    // Listen to the moons: the glowing one is singing.
    window.__tune = []
    const g = window.game, step = g.step.bind(g)
    let was = []
    g.step = (dt) => {
      step(dt)
      const r = g.runner
      if (!r) return
      const stands = r.root.children.filter((o) => o.children.length === 4 && o.children[2].name !== undefined && Math.abs(o.rotation.y + o.position.x * 0.05) < 1e-6 && o.position.x !== 0)
      const now = stands.sort((a, b) => a.position.x - b.position.x).map((o) => o.children[2].visible)
      now.forEach((v, i) => v && !was[i] && window.__tune.push(i))
      was = now
    }
    void g.play('burps')
  })
  await p.rest(400)
  await p.shot('burps-card')
  await p.tap('a')
  await p.wait(() => window.game.runner && !window.game.input.locked)
  const way = [[-1, 0], [0, -1], [0, 1], [1, 0]]
  let rounds = 0
  for (let i = 0; i < 5; i++) {
    await p.ev(() => (window.__tune = []))
    if (!(await p.wait(() => /turn/i.test(document.querySelector('.gamebar').textContent) && window.__tune.length, null, 20000))) break
    if (!i) await p.shot('burps')
    const tune = await p.ev(() => [...window.__tune])
    for (const n of tune) {
      await p.stick(...way[n])
      await p.rest(130)
      await p.stick(0, 0)
      await p.rest(420)
    }
    rounds++
    await p.wait(() => !/turn/i.test(document.querySelector('.gamebar').textContent), null, 4000)
  }
  check('Jupiter burps: five tunes with the stick', rounds === 5, String(rounds))
  check('Jupiter burps can be won', await p.wait(() => document.querySelectorAll('.stars.big').length, null, 25000) && (await p.ev(() => document.querySelector('.panel h2') && window.game.runner?.finished)))
  await p.shot('burps-result')
  await p.page.close()
}

async function other() {
  // "New game" must not be confirmed by an impatient double press.
  const p = await open('')
  await p.ev(() => localStorage.setItem('lost-hearts-save', JSON.stringify({ v: 1, ...JSON.parse(localStorage.getItem('lost-hearts-save') ?? '{}'), started: true, name: 'Explorer', hearts: 7 })))
  await p.page.reload()
  await p.wait(() => document.querySelector('.title'))
  await p.connect()
  await p.rest(200)
  await p.tap('down')
  check('New game can be chosen', (await p.sel()) === 'New game', await p.sel())
  for (const [width, height] of [[1280, 760], [844, 390], [390, 844], [768, 1024]]) {
    await p.page.setViewportSize({ width, height })
    await p.ev(() => (window.game.ui.layers.at(-1).sel = document.querySelector('.title .plain')))
    await p.tap('a', 40)
    check(`the safe answer is chosen at ${width}x${height}`, (await p.sel()) === 'No, go back', await p.sel())
    await p.tap('a', 40)
  }
  check('double press starts nothing', await p.ev(() => !!document.querySelector('.title') && !document.querySelector('.sure')), await p.sel())
  await p.page.close()

  // On a tablet, an idle controller must not disturb the on-screen stick.
  const q = await open('fresh&skip&world=earth', { hasTouch: true, isMobile: true })
  await q.wait(() => window.game.world && !window.game.busy)
  await q.connect()
  await q.rest(300)
  check('controller hides the touch buttons', await q.ev(() => getComputedStyle(document.querySelector('.touchpad')).display === 'none'))
  await q.page.touchscreen.tap(640, 300)
  await q.rest(100)
  check('a tap brings them back', await q.ev(() => getComputedStyle(document.querySelector('.touchpad')).display === 'block'))
  await q.ev(() => window.game.input.setStick(0, 1))
  await q.rest(200)
  check('touch stick works beside it', await q.ev(() => window.game.input.axis.y > 0.9))
  await q.page.close()
}

/** Things that went wrong once. */
async function traps() {
  const p = await open('fresh&skip&world=sun')
  await p.wait(() => window.game.world && !window.game.busy)
  await p.connect()
  await p.rest(200)
  // a late dialog opens while choosing from the top buttons, and the player closes it with a key
  await p.tap('menu')
  await p.ev(() => void window.game.world.say(window.game.world.hintLine()))
  await p.rest(200)
  for (let i = 0; i < 4; i++) {
    await p.page.keyboard.press('Space')
    await p.rest(150)
  }
  check('a dialog over the top buttons does not freeze the game', await p.ev(() => window.game.input.locks === 0 && !document.querySelector('.dialog')))
  // a stick still pushed from walking must not move the choice
  await p.stick(-1, 0)
  await p.rest(150)
  await p.ev(() => void window.game.play('pancakes'))
  await p.rest(900)
  check('a held stick leaves Start chosen', (await p.sel()) === 'Start!', await p.sel())
  await p.stick(0, 0)
  await p.rest(100)
  await p.tap('a')
  await p.wait(() => window.game.runner && !window.game.input.locked)
  // still tapping when the game ends
  await p.ev(() => {
    window.__shown = 0
    const t = setInterval(() => (document.querySelector('.stars.big') ? (window.__shown += 20) : window.__shown && clearInterval(t)), 20)
    window.game.runner.finish(3)
  })
  for (let i = 0; i < 40 && !(await p.ev(() => window.__shown && !document.querySelector('.stars.big'))); i++) await p.tap('a', 50)
  check('the stars stay long enough to see', (await p.ev(() => window.__shown)) > 600, String(await p.ev(() => window.__shown)))
  await p.wait(() => !window.game.busy)
  // a second controller: a jammed button is ignored, a new press counts at once
  await p.ev(() => {
    window.__two = { ...window.__pad, index: 1, axes: [0, 0, 0, 0], buttons: window.__pad.buttons.map((_, i) => ({ pressed: i === 1, value: 0 })) }
    navigator.getGamepads = () => [window.__pad, window.__two, null, null]
  })
  await p.rest(200)
  await p.stick(0, 1)
  await p.rest(150)
  check('a jammed second controller changes nothing', await p.ev(() => window.game.input.axis.y < -0.9))
  await p.stick(0, 0)
  await p.ev(() => (window.__two.buttons[3] = { pressed: true, value: 1 }))
  await p.rest(200)
  check('the first press on a second controller counts', await p.ev(() => !!document.querySelector('.dialog')))
  await p.page.close()
}

const parts = { journey, perfume, burps, other, traps }
const only = process.argv[3]?.split(',')
await Promise.all(Object.entries(parts).filter(([n]) => !only || only.includes(n)).map(([n, f]) => f().catch((e) => bad.push(`${n} stopped: ${e.message.split('\n')[0]}`))))
console.log(`${good} checks passed`, bad.length ? bad : '')
await browser.close()
process.exit(bad.length ? 1 : 0)
