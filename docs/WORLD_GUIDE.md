# Building a world

Read in this order: `docs/GAME_BIBLE.md`, your concept in `docs/concepts/<id>.md`, `src/game/api.ts` (the whole contract, commented),
`docs/example-world.ts` (a small complete world), then `src/art/kit.ts` for the shapes.

## Rules
- You own **only** `src/worlds/<id>/`. `index.ts` default-exports a `WorldDef`. Split into more files there if it helps (e.g. `game1.ts`). Never edit
  anything else, never install packages. If the core has a bug that blocks you, work around it and report it at the end.
- Use only `kit` shapes / `crayon()` / `decal()` materials. Other Three.js materials break the ink lines. Import art from `../../art/...`.
- Every player-facing string is `{ en, bg }`.
- Things listen to `a.time`/`dt`, never `setTimeout`, `Date` or `requestAnimationFrame`.
- Budget: at most ~350 draw calls in view. Repeat small things with `kit.many(...)`. One `kit` call = 1 draw call. Do not create objects every frame.
- Must work with keyboard, and with touch (a stick = `input.axis`, a jump button, a use button; pointer games by touch). `input.pressed('go')` = Space, E or
  either touch button.

## Good to know
- Units: she is 1.8 tall, walks 7 units/s, jumps about 1.9 high, about 4 with hovering. Planet radius 16-20 suits most worlds.
- `lat 90` = north pole, `lon 0` = where +Z faces, `lon 90` = +X. `heading 0` = north, `90` = east. A degree is `radius * 0.0175` units, so on radius 18
  ten degrees = 3 units. **Longitudes shrink towards the poles.**
- Characters face **+Z**. Shapes made with `cyl`/`cone`/`tree`/`flower` stand on y = 0; `ball`/`box`/`capsule`/`cutout` are centred.
- Faces: `kit.face(width, mood, style, bend)`. On a ball of radius r use `bend = r * 1.02`, put the face at the ball's centre. On flat things `bend = 0`.
  Pass the face to `w.npc({ face })` so it blinks and talks. Outside of npc call `face.update(dt)` yourself.
- Outside a circle around her the world is grey pencil; it colours in as she plays. That is intended. Use `{ always: true }` only for characters, things to
  collect, and game objects that must stand out.
- `glow` tints the rim. `kit.halo()` = scribbled rays: put it on everything she can collect.
- An ink line appears where two materials meet. Give parts the same `id` (`freshId()` from `art/crayon`) to merge them into one shape.
- Keep the area around `land`, both `activities[].at` spots and the face free. `w.scatter` already avoids them. Keep the two game spots at least 35 degrees apart
  and away from the landing spot, and spread the gems over the whole planet: one easy, one from a funny event or character (hidden + `reveal()`), one needing
  the rocket boots or exploring.
- Surface games: everything goes in `a.root`; place with `a.surface.place(obj, lat, lon, ...)` (it keeps an existing parent, so `a.root.add(obj)` first).
  `a.player.teleport`, `launch`, `shove`, `speed`, `jump`, `carry` are yours; they reset by themselves afterwards.
- Stage games: build the scene in `a.root`, frame it with `a.camera`. It is always in full colour. Leave the top 90 px free for the score bar.
- Tell her what is going on: `a.score`, `a.countdown`, `a.hint`, a sound and a `puff` for every success and every mistake.
- `finish(stars)` once. Always make sure the game can end (countdown).

## Testing (headless, does not touch anyone else)
`node scripts/shot.mjs "<query>" "<steps>" --out <id>` saves screenshots in `.shots/<id>/`, prints errors and draw calls. **Read the images.**
Query: `?world=<id>` loads only your world (nothing is saved). `&skip` skips the arrival dialog, `&act=<activityId>` starts a game, `&lang=bg`, `&restored=<id>`.
Steps, separated by `;`:
`run 2` simulates 2 s instantly | `key ArrowUp 1.5` holds a key for 1.5 simulated s (`ArrowUp+Space` for two) | `tap KeyE` | `tp <lat> <lon> [heading]` |
`act <id>` starts a game | `shot <name>` | `dialog` clicks through speech bubbles | `click x y` | `drag x1 y1 x2 y2` | `move x y` | `wait <ms>` real time |
`eval <js>` prints a value (`game.world`, `game.runner`, `game.world.player`, `game.ui`)
Example: `node scripts/shot.mjs "?world=mars&skip" "act dig; run 2; shot dig1; key ArrowLeft 1; shot dig2; run 60; wait 300; shot result" --out mars`
Join pictures to view several at once: `node scripts/sheet.mjs .shots/mars/sheet.png .shots/mars/a.png .shots/mars/b.png`
Run independent `shot.mjs` commands in parallel (at most 2 at a time). A run should take under a minute.
Types: `npx tsc --noEmit | grep worlds/<id>`. From space: `?world=<id>&skip` then `eval void game.leave()`, `wait 2500`, `shot space`.
