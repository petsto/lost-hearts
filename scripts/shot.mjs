#!/usr/bin/env node
// Plays the game in a private headless browser and takes screenshots.
//   node scripts/shot.mjs "<query>" "<step>; <step>; ..." [--out dir] [--size 1280x720] [--touch]
// See docs/WORLD_GUIDE.md for the steps.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'
import { exe, gpuArgs } from './browser.mjs'
import { createServer } from 'vite'

const args = process.argv.slice(2)
const opt = (n, d) => {
  const i = args.indexOf(`--${n}`)
  return i < 0 ? d : args.splice(i, 2)[1]
}
const out = resolve('.shots', opt('out', 'misc')), [W, H] = opt('size', '1280x720').split('x').map(Number)
const touch = args.includes('--touch')
const [query = '', script = 'wait 800; shot view'] = args.filter((a) => !a.startsWith('--'))
mkdirSync(out, { recursive: true })

// Several runs can share this computer: wait for one of a few free slots.
const slots = Math.max(2, Math.min(5, Math.floor(availableParallelism() / 2)))
mkdirSync('.shots', { recursive: true })
const alive = (pid) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
let slot = ''
while (!slot) {
  for (let i = 0; i < slots && !slot; i++) {
    const f = resolve('.shots', `.slot${i}`)
    try {
      writeFileSync(f, String(process.pid), { flag: 'wx' })
      slot = f
    } catch {
      // Taken. Free it if its owner is gone.
      try {
        const pid = Number(readFileSync(f, 'utf8'))
        if (pid && !alive(pid)) rmSync(f, { force: true })
      } catch {}
    }
  }
  if (!slot) await new Promise((r) => setTimeout(r, 300 + Math.random() * 300))
}
process.on('exit', () => rmSync(slot, { force: true }))

const cacheDir = resolve('node_modules', `.vite-shot-${process.pid}`)
const server = await createServer({ logLevel: 'error', cacheDir, server: { port: 0, host: '127.0.0.1', hmr: false, watch: null, strictPort: false } })
await server.listen(20000 + (process.pid % 30000))
const base = `http://127.0.0.1:${server.httpServer.address().port}/`
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...gpuArgs, '--ignore-gpu-blocklist', '--mute-audio'] })
let failed = false
const kill = setTimeout(() => {
  console.log('TIMEOUT after 170 s')
  process.exit(2)
}, 170000)
try {
  const page = await (await browser.newContext({ viewport: { width: W, height: H }, hasTouch: touch, isMobile: touch, deviceScaleFactor: 1 })).newPage()
  const seen = new Map()
  const log = (m) => {
    seen.set(m, (seen.get(m) ?? 0) + 1)
    if (seen.get(m) === 1) console.log(m)
  }
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|Automatic fallback|GL Driver Message/.test(m.text()) && log(`[${m.type()}] ${m.text().slice(0, 900)}`))
  page.on('pageerror', (e) => {
    failed = true
    log(`[PAGE ERROR] ${(e.stack ?? e).toString().slice(0, 900)}`)
  })
  await page.goto(base + (query.startsWith('?') || !query ? query : `?${query}`))
  await page.waitForFunction(() => window.game?.space, null, { timeout: 40000 })
  const calm = () => page.waitForFunction(() => !window.game.ink.wipe && !window.game.anims.size, null, { timeout: 15000 }).catch(() => {})
  if (/world=/.test(query)) {
    await page.waitForFunction(() => window.game.world, null, { timeout: 30000 })
    await calm()
  }
  const sim = (sec) => page.evaluate((s) => {
    for (let i = 0; i < s * 60; i++) window.game.step(1 / 60)
  }, Number(sec))
  for (const step of script.split(/;(?:\s+|$)/).map((s) => s.trim()).filter(Boolean)) {
    const [cmd, ...a] = step.split(/\s+/)
    if (cmd === 'wait') await page.waitForTimeout(Number(a[0]))
    else if (cmd === 'run') await sim(a[0])
    else if (cmd === 'key') {
      for (const k of a[0].split('+')) await page.keyboard.down(k)
      await sim(a[1] ?? 0.1)
      for (const k of a[0].split('+')) await page.keyboard.up(k)
    } else if (cmd === 'tap') {
      await page.keyboard.down(a[0])
      await page.waitForTimeout(60)
      await page.keyboard.up(a[0])
      await page.waitForTimeout(140)
    } else if (cmd === 'move') await page.mouse.move(+a[0], +a[1])
    else if (cmd === 'click') {
      await page.mouse.move(+a[0], +a[1])
      await page.mouse.down()
      await page.waitForTimeout(70)
      await page.mouse.up()
    } else if (cmd === 'drag') {
      await page.mouse.move(+a[0], +a[1])
      await page.mouse.down()
      await page.waitForTimeout(50)
      await page.mouse.move(+a[2], +a[3], { steps: 14 })
      await page.waitForTimeout(50)
      await page.mouse.up()
    } else if (cmd === 'tp') await page.evaluate(([la, lo, h]) => window.game.world.player.teleport(+la, +lo, +(h ?? 0)), a)
    else if (cmd === 'act') {
      const ids = await page.evaluate(() => window.game.world?.def.activities.map((a) => a.id) ?? [])
      if (!ids.includes(a[0])) throw new Error(`no activity "${a[0]}" here, only: ${ids.join(', ') || 'none (not on a planet)'}`)
      await page.evaluate((id) => void window.game.play(id, true), a[0])
      await page.waitForFunction(() => window.game.runner, null, { timeout: 15000 })
      await calm()
    } else if (cmd === 'dialog') {
      for (let i = 0; i < 60 && (await page.evaluate(() => window.game.ui.modal > 0)); i++) {
        await page.keyboard.press('Space')
        await page.waitForTimeout(170)
      }
    } else if (cmd === 'calm') await calm()
    else if (cmd === 'eval') console.log('=>', JSON.stringify(await page.evaluate(step.slice(5))))
    else if (cmd === 'shot') {
      await page.waitForTimeout(120)
      await page.screenshot({ path: `${out}/${a[0]}.png` })
      console.log(`saved ${out}/${a[0]}.png`)
    } else console.log(`unknown step: ${step}`)
  }
  const perf = await page.evaluate(() => {
    const g = window.game
    g.renderer.info.autoReset = false
    g.renderer.info.reset()
    const a = performance.now()
    for (let i = 0; i < 30; i++) g.step(1 / 60)
    const cpu = (performance.now() - a) / 30
    g.draw()
    const { calls, triangles } = g.renderer.info.render
    g.renderer.info.autoReset = true
    return `update ${cpu.toFixed(2)} ms/frame, ${calls} draw calls, ${Math.round(triangles / 1000)}k triangles`
  })
  console.log(perf)
  for (const [m, n] of seen) if (n > 1) console.log(`(x${n}) ${m.slice(0, 120)}`)
} catch (e) {
  failed = true
  console.log(`[SCRIPT ERROR] ${e.message}`)
} finally {
  clearTimeout(kill)
  await browser.close()
  await server.close()
  rmSync(cacheDir, { recursive: true, force: true })
}
process.exit(failed ? 1 : 0)
