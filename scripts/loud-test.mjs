// Peak and average level of every planet's music plus loud effects, and the mute button. Needs the dev server on port 5178.
import { chromium } from 'playwright-core'
import { exe, gpuArgs } from './browser.mjs'
const browser = await chromium.launch({ executablePath: exe, headless: true, args: [...gpuArgs, '--mute-audio', '--autoplay-policy=user-gesture-required'] })
const worlds = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'heart', 'banana', 'cherry']
const run = async () => {
  for (let w; (w = worlds.shift()); ) {
    const page = await browser.newPage({ viewport: { width: 640, height: 400 } })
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
    await page.goto(`http://localhost:5178/?fresh&skip&world=${w}`)
    await page.waitForFunction(() => window.game?.world && !window.game.busy)
    await page.mouse.click(320, 300, { delay: 60 })
    const level = (sec, fx) => page.evaluate(async ([sec, fx]) => {
      const d = new Float32Array(32768)
      let peak = 0, sum = 0, n = 0
      for (let t = 0; t < sec; t += 0.6) {
        if (fx) for (const x of ['thud', 'win', 'drum']) window.game.audio.play(x)
        await new Promise((r) => setTimeout(r, 600))
        window.tap.getFloatTimeDomainData(d)
        for (const x of d) (peak = Math.max(peak, Math.abs(x))), (sum += x * x), n++
      }
      const db = (x) => (20 * Math.log10(x || 1e-9)).toFixed(1)
      return `peak ${db(peak)}, average ${db(Math.sqrt(sum / n))}`
    }, [sec, fx])
    const line = `${w}: music ${await level(5)} | with loud effects ${await level(3, true)}`
    let mute = ''
    if (w === 'sun') {
      await page.evaluate(() => window.game.audio.setMuted(true))
      await page.waitForTimeout(1000)
      mute = ` | muted ${await level(1)}`
    }
    console.log(line + mute)
    await page.close()
  }
}
await Promise.all([run(), run(), run(), run()])
await browser.close()
