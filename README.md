<p align="center">
  <img src="docs/media/banner.jpg" alt="The Lost Hearts: a crayon Sun, Saturn, Jupiter and their friends, all smiling" width="100%">
</p>

<p align="center">
  <b>A crayon adventure across the solar system, made from a real drawing.</b><br>
  Plays in the browser, on a computer, tablet or phone, in English and Bulgarian.
</p>

<p align="center">
  <a href="https://github.com/petsto/lost-hearts/actions/workflows/build.yml"><img alt="Build" src="https://github.com/petsto/lost-hearts/actions/workflows/build.yml/badge.svg"></a>
  <a href="LICENSE"><img alt="Code license: MIT" src="https://img.shields.io/badge/code-MIT-c92fa0"></a>
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Three.js" src="https://img.shields.io/badge/Three.js-r187-000000?logo=threedotjs&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
</p>

<p align="center">
  <a href="https://lost-hearts.vercel.app/"><img alt="Play in your browser" src="https://img.shields.io/badge/%E2%96%B6%20PLAY%20IN%20YOUR%20BROWSER-lost--hearts.vercel.app-c92fa0?style=for-the-badge&labelColor=23202a"></a>
</p>

## It started with a drawing

<img src="src/assets/drawing.jpg" alt="A child's drawing of the Sun, Earth, Jupiter, a heart, a banana and a cherry, all with faces, and a girl with braids and rocket boots" width="300" align="right">

A child drew a solar system where everything has a face and a little heart. There was a Banana Planet, a girl with rocket boots, and a pink spotted something that nobody could identify.

The game brings that page to life. The Sun sneezed and blew every planet's heart away, and the colours with them. You fly a brick car from world to world with Whatsit (the pink something), win back the hearts and colour the solar system in again.

- **12 worlds**, from Mercury to the Banana Planet
- **24 mini games**: flip pancakes on the Sun, conduct Jupiter's burp orchestra, skate on Saturn's rings
- **Nobody can lose.** Mistakes are funny, and every game ends with at least one star
- **Three hidden treasures** on every world for curious explorers
- **No accounts or tracking.** The game saves its progress only in your browser

<br clear="both">

## Screenshots

| | |
|---|---|
| ![Flying the brick car towards Earth](docs/media/fly.jpg) | ![Walking on a coloured-in Earth](docs/media/earth.jpg) |
| ![Flipping pancakes in front of the Sun](docs/media/pancakes.jpg) | ![Skating along Saturn's striped rings](docs/media/saturn.jpg) |
| ![Fishing from a cloud on Neptune](docs/media/fishing.jpg) | ![Jupiter's burp orchestra](docs/media/burps.jpg) |

<p align="center">
  <img src="docs/media/phone-space.jpg" alt="Flying on a phone with touch controls, in Bulgarian" width="30%">
  &nbsp;&nbsp;
  <img src="docs/media/phone-perfume.jpg" alt="Mixing perfume on Venus on a phone" width="30%">
</p>

## Quick start

You need [Node.js](https://nodejs.org/) 22.12 or newer.

```sh
git clone https://github.com/petsto/lost-hearts.git
cd lost-hearts
npm install
npm run dev
```

Then open <http://localhost:5178>.

## Controls

| Keyboard | Controller | In space | On a planet |
|---|---|---|---|
| Arrows / `WASD` | Left stick, d-pad | Steer and drive | Walk |
| `Space` | A | Up | Jump, hold to hover |
| `Shift` | B | Down | |
| `E` | X | Land | Talk, play, use |
| `M` / `H` | Y | Map | Hint |
| Drag the mouse | Right stick | Look around | Look around |
| `Esc` | Menu ≡ | | Stop a mini game |

Touch screens get a stick and buttons. The corners button, on the title screen and at the top right, fills the whole screen; on an iPhone it shows how to add the game to the home screen instead. For an Xbox controller, connect it by Bluetooth or USB and press any button. In menus, the stick chooses, A is OK and B goes back.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the game for development |
| `npm run build` | Check the types and build into `dist/` |
| `npm run preview` | Serve the finished build |
| `npm run check` | Check the types only |
| `npm run test:quit` | Leave all 24 mini games in three ways |
| `npm run test:pad` | Play with a pretend controller |
| `npm run shot` | Take screenshots, see the [world guide](docs/WORLD_GUIDE.md#testing-headless-does-not-touch-anyone-else) |

The two tests need `npm run dev` running in another terminal. They and `shot` use your installed Chrome, Brave, Edge or Chromium; set `CHROME_PATH` if yours isn't found.

Handy additions to the address: `?fresh` plays without touching the saved game, `?world=mars` opens one planet and `?lang=bg` switches to Bulgarian.

## Put your own copy online

The build is a folder of static files, so any web host works. On [Vercel](https://vercel.com/new), import your fork and deploy; no settings are needed. On other hosts, set `SITE_URL` to your address when you build, so that link previews show the picture.

## How it is made

There are no 3D model files, textures or sound files. Shapes, crayon strokes, ink lines and sounds are all made in code; the only picture is the drawing itself.

```
src/art/      crayon look, ink lines, faces and shapes
src/core/     input, controller, sound, saving, languages
src/game/     space flight, walking on planets, menus, mini game engine
src/worlds/   one folder per planet, loaded separately
docs/         story, world guide and the design of every planet
scripts/      screenshots and tests in a real browser
```

To build a planet, read the [game bible](docs/GAME_BIBLE.md), then the [world guide](docs/WORLD_GUIDE.md). The [concepts](docs/concepts/) show how each world was designed.

Built with [Claude Code](https://claude.com/claude-code), [Three.js](https://threejs.org/), [Vite](https://vite.dev/) and the [Shantell Sans](https://shantellsans.com/) typeface (SIL Open Font License).

## На български

**Изгубените сърца** е рисувано с пастели приключение из Слънчевата система, родено от истинска детска рисунка. Слънцето кихна и отвя сърцата на всички планети. Качи се в колата, намери ги и върни цветовете! Играта е изцяло и на български: избери „Български“ на началния екран.

## License

The code is [MIT](LICENSE) © 2026 Petar Stoyanov. The drawing belongs to the child who made it and [may not be reused](LICENSE-ARTWORK.md).
