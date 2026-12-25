#!/usr/bin/env node
// Joins screenshots into one contact sheet: node scripts/sheet.mjs out.png a.png b.png ... [--cols 2]
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { exe } from './browser.mjs'
const args = process.argv.slice(2), i = args.indexOf('--cols'), cols = i < 0 ? 2 : Number(args.splice(i, 2)[1])
const [out, ...files] = args
const b = await chromium.launch({ executablePath: exe, headless: true })
const p = await b.newPage({ viewport: { width: 1600, height: 900 } })
await p.setContent(`<body style="margin:0;display:grid;gap:6px;background:#333;grid-template-columns:repeat(${cols},1fr)">${files.map((f) => `<img style="width:100%;display:block" src="data:image/png;base64,${readFileSync(f).toString('base64')}">`).join('')}</body>`)
await p.waitForTimeout(200)
await p.screenshot({ path: out, fullPage: true })
await b.close()
