// Measures the sound that reaches the speakers, from the title screen on, with ordinary clicks. Needs the dev server on port 5178.
import { chromium } from 'playwright-core'
import { exe, gpuArgs } from './browser.mjs'
const executablePath = exe
{
  const browser = await chromium.launch({ executablePath, headless: true, args: [...gpuArgs, '--mute-audio', '--autoplay-policy=user-gesture-required'] })
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } }), log = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && log.push(m.text().slice(0, 160)))
  page.on('pageerror', (e) => log.push(e.message))
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (to, ...r) {
      if (to instanceof AudioDestinationNode && !window.tap) {
        window.tap = this.context.createAnalyser()
        window.tap.fftSize = 32768
        connect.call(this, window.tap)
      }
      return connect.call(this, to, ...r)
    }
  })
  await page.goto('http://localhost:5178/')
  const measure = async (name) => {
    await page.waitForTimeout(1500)
    log.push(name + ': ' + (await page.evaluate(() => {
      const ac = window.game.audio.ac
      if (!ac || !window.tap) return 'no sound engine yet'
      const d = new Float32Array(32768)
      window.tap.getFloatTimeDomainData(d)
      const peak = d.reduce((m, x) => Math.max(m, Math.abs(x)), 0), rms = Math.sqrt(d.reduce((s, x) => s + x * x, 0) / d.length)
      return `${ac.state}, peak ${(20 * Math.log10(peak || 1e-9)).toFixed(0)} dB, average ${(20 * Math.log10(rms || 1e-9)).toFixed(0)} dB, muted ${window.game.audio.muted}`
    })))
  }
  await measure('title, untouched')
  await page.mouse.click(30, 400, { delay: 80 })
  await measure('title, after a click')
  await page.fill('.title input', 'Mimi')
  await page.click('.title .main.huge', { delay: 80 })
  await measure('intro')
  await measure('intro later')
  for (const n of ['collect', 'pop', 'thud', 'sneeze', 'fanfare', 'splash', 'win']) {
    await page.evaluate((x) => window.game.audio.play(x), n)
    await measure(n)
  }
  console.log(executablePath, '\n  ' + log.join('\n  '))
  await browser.close()
}
