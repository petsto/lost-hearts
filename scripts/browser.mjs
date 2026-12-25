// Finds a Chromium browser on this computer. Set CHROME_PATH to choose one yourself.
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const { platform, env } = process
const candidates = {
  darwin: ['Brave Browser', 'Google Chrome', 'Chromium', 'Microsoft Edge'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`),
  win32: [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA]
    .filter(Boolean)
    .flatMap((d) => ['Google/Chrome/Application/chrome.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe', 'Microsoft/Edge/Application/msedge.exe'].map((p) => join(d, p))),
  linux: ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'brave-browser', 'microsoft-edge'].map((n) => `/usr/bin/${n}`),
}

export const exe = env.CHROME_PATH ?? (candidates[platform] ?? candidates.linux).find(existsSync)
if (!exe) {
  console.error('No Chrome, Brave, Edge or Chromium found. Set CHROME_PATH to the browser program.')
  process.exit(1)
}
export const gpuArgs = [...(platform === 'darwin' ? ['--use-angle=metal'] : []), '--enable-gpu']
