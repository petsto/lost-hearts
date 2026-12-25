// Checks that every mini-game can be left with a normal press of X, with Escape, and with a controller's menu button. Needs the dev server on port 5178.
import { chromium } from 'playwright-core'
import { exe, gpuArgs } from './browser.mjs'
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...gpuArgs, '--mute-audio'] })
const worlds = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'heart', 'banana', 'cherry']
const bad = []
let ok = 0
const run = async () => {
  for (let w; (w = worlds.shift()); ) {
    const page = await browser.newPage({ viewport: { width: 1024, height: 640 } })
    page.on('pageerror', (e) => bad.push(`${w}: ${e.message}`))
    await page.addInitScript(() => {
      window.__pad = { index: 0, id: 'pretend', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) }
      navigator.getGamepads = () => [window.__pad]
    })
    await page.goto(`http://localhost:5178/?fresh&skip&world=${w}`)
    await page.waitForFunction(() => window.game?.world && !window.game.busy)
    for (const id of await page.evaluate(() => window.game.world.def.activities.map((a) => a.id))) for (const how of ['press', 'escape', 'pad']) {
      await page.evaluate((x) => void window.game.play(x, true), id)
      await page.waitForFunction(() => window.game.runner && !window.game.input.locked)
      await page.waitForTimeout(500)
      if (how === 'press') {
        const b = await page.locator('.gamebar button').boundingBox()
        await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2)
        await page.mouse.down()
        await page.waitForTimeout(120)
        await page.mouse.up()
      } else if (how === 'pad') {
        const set = (v) => page.evaluate((v) => (window.__pad.buttons[9].pressed = v), v)
        await set(true)
        await page.waitForTimeout(80)
        await set(false)
      } else await page.keyboard.press('Escape', { delay: 60 })
      const left = await page.waitForFunction(() => !window.game.runner && !window.game.busy, null, { timeout: 5000 }).then(() => true, () => false)
      left ? ok++ : bad.push(`${w}/${id} ${how}`)
      if (!left) break
    }
    await page.close()
  }
}
await Promise.all([run(), run(), run(), run()])
console.log(`${ok} of 72 quits worked`, bad.length ? bad : '')
await browser.close()
