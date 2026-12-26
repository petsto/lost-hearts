/** Older iPads only know the names that start with "webkit". */
type Doc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => void }
type Root = HTMLElement & { webkitRequestFullscreen?: () => void }
const doc = document as Doc, root = document.documentElement as Root

const able = !!(root.requestFullscreen ?? root.webkitRequestFullscreen)
/** Only Apple's touch browsers have this; true when the game was opened from the home screen. */
const { standalone } = navigator as Navigator & { standalone?: boolean }

/**
 * 'toggle' = the page can fill the screen itself. 'tip' = iPhones, where only a game
 * opened from the home screen can. 'none' = nothing to offer.
 */
export const fullscreenKind: 'toggle' | 'tip' | 'none' = standalone ? 'none' : able ? 'toggle' : standalone === false ? 'tip' : 'none'

export const isFullscreen = () => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement)

/** Must run inside a click or tap, or the browser says no. */
export async function toggleFullscreen() {
  try {
    if (isFullscreen()) await (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.())
    else await (root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' }) : root.webkitRequestFullscreen?.())
  } catch { /* the browser said no: the game carries on as it was */ }
}

/** Also fires when the player leaves with Esc or a swipe. */
export function onFullscreenChange(fn: () => void) {
  for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, fn)
}
