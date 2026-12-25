# Saturn: the Hula-Hoop Dandy

## 1. Pitch
Saturn is the most elegant planet in the solar system and the proud owner of the biggest hula-hoops anywhere, but without a heart his hips won't swing and his hoops have gone grey. She skates along his ring and tosses hoops onto his silly neighbours until he can dance again.

**Personality:** posh, vain in a sweet way, calls everything "darling", counts his rings. **Speaker:** color `#b8862b`, `face: { lashes: true }`, `voice: 260`.

## 2. Look
**Palette:** butter `#f2d675`, honey `#e8b456`, cream `#fbeeb8`, orange `#f3a043`, coral `#e9806e`, lilac `#b99be0`, magenta `#c92fa0`, sky blue `#3f94d6`, ink `#3a2f3a`.
**Sky:** `{ paper: '#fbf6ee', scribble: '#c6b2e8', amount: 0.45 }`. **Radius:** 18, plain ball.

**Paint** (in this order):
- `fill('#f2d675')`
- `band` 46..58 `#e8b456`; 28..36 `#fbeeb8`; 12..18 `#f3a043`; -10..-2 `#e9806e`; -30..-18 `#fbeeb8`; -54..-40 `#e8b456` (wobble 0.3)
- North pole hexagon (a real Saturn thing), lilac: `custom('#b99be0', (d, lat, lon) => lat > 90 - 15.6 / Math.cos(((((lon % 60) + 60) % 60) - 30) * Math.PI / 180))`
- Swirl spots: `blob` `#fbeeb8` at [40,-60] r 7 squash 1.6; `#e9806e` at [-42,110] r 9; `#b99be0` at [-84,0] r 14

**Face:** at [22, 0], width 56. Big eyes, lashes, cheeks `#f59ab0`, `extra`: one curly ink moustache under the smile.

**Scenery** (keep it chunky):
1. **Hoop trees** (scatter 14, solid 0.3): a brown `cyl` stick 1.6 high with a `ring` (R 0.8, tube 0.16) on top; colours cycle magenta / blue / lilac; each slowly spins.
2. **Hat tower** at [40,170]: three stacked top hats (`cyl` brim + `cyl` crown), each smaller, ink-purple `#6b4a8a` with magenta ribbons; about 4.5 high, solid 1.4.
3. **Fancy mirror** at [-5,150]: flat `ring` scaled tall (honey) around a pale blue disc, two little `cone` feet. `interact` → toast "Magnificent!".
4. **Icy pebbles:** `scatter(30)` small `rock`s, white and pale blue `#cfe8f5`.
5. **Ribbon tufts:** `scatter(24)` short curly `tube`s in coral and lilac.

**spaceExtras (the star of the show):** one group tilted `rotation.x = 0.42, rotation.z = 0.18`, holding five fat torus rings, each `scale.z = 0.3` then laid flat (rotate the mesh `x = PI/2`): (R, tube, colour) = (1.34r, 0.075r, magenta), (1.50r, 0.085r, `#f3a043`), (1.68r, 0.09r, cream), (1.86r, 0.075r, sky blue), (2.0r, 0.05r, lilac). On them sit 14 chunky white ice cubes and 6 small hearts, plus one tiny rubber duck. `update`: rings group spins 0.08 rad/s on its own axis (spin an inner group so the tilt stays). The whole thing sways ±0.05 like a hula-hoop.

## 3. Map [lat, lon]
| Thing | Position |
|---|---|
| Landing spot | [-20, 0] |
| Planet face | [22, 0] |
| Game 1 `ringskate` (a big hoop arch) | [8, 95] |
| Game 2 `hoopla` (a stand with stacked hoops) | [5, -95] |
| Titan the butler | [-34, 42] |
| Captain Quack in his bathtub | [-38, -48] |
| Gem 0 (easy) | [50, 55] |
| Gem 1 (hidden, from the duck) | [-52, -66] |
| Gem 2 (boots) | [88, 0], h 3.6, over the hexagon |
| Hat tower / mirror | [40, 170] / [-5, 150] |

## 4. Games

### Game 1: `ringskate`, stage
She skates on a wide striped ring road that runs away into the distance and curves down (`y = -0.004 * z * z`). The stripes are box segments in the ring colours, moving towards the camera. Saturn's huge face smiles low in the background. Camera (0, 5.5, 11) looking at (0, 1, -4).
- **Controls** `['move', 'jump']`: left/right changes lane (one step per press; lanes x = -2.4, 0, 2.4, glide 0.15 s). `pressed('go')` or axis up = jump, 0.7 s in the air, 1.8 high.
- **Time** 45 s. **Speed** 9 units/s rising steadily to 13.
- **Donuts** (the treat): one every 0.85 s, in lines of 4 in one lane, sometimes high over an obstacle. Score = donuts.
- **Obstacles** every 1.8 s, easing to 1.2 s after 25 s. At least one lane is always free. Types: ice cube (jump or dodge), sleeping baby moon with a nightcap (jump), giant teapot (too tall, dodge).
- **Stars:** 3 = 34+ donuts, 2 = 18+, otherwise 1.
- **Success:** `fruit` with rising pitch, small gold puff. Every 10 donuts: `sparkle` and she cheers.
- **Mistake:** `boing`, then `bonk`; she spins once, loses 3 donuts which fly off, 1.2 s of blinking safety. The baby moon mumbles "five more minutes…" (toast).
- **Surprise:** at 22 s Captain Quack zooms past on a bar of soap, quacking (`quack`), trailing bubbles. Harmless.
- **End:** she shoots through a giant hoop, `fanfare`.

### Game 2: `hoopla`, surface
Saturn's neighbours want to wear a hoop. Six targets stand in a half-circle 5 to 11 units from the stand, each a silly thing with a tall bit to catch the hoop: (1) a pink boot, (2) a teapot (spout), (3) a snowman (carrot nose), (4) a cactus in a tie, (5) a snail on roller skates, sliding side to side at 1.5 u/s, (6) a golden duck that hops to a new spot every 4 s. Targets 5 and 6 appear only when the first four are ringed: the gentle difficulty step.
- **Controls** `['move', 'go']`: walk and turn to aim. Hold `go` to charge (power goes 0→1→0 every 1.8 s), release to throw. Set `a.player.jump = 0`.
- A scribbled **landing dot** on the ground shows where the hoop will fall: distance = 3 + 9 × power. Arc flight 0.7 s. Cooldown 0.4 s. Unlimited hoops.
- **Hit:** within 1.4 units of a target; also nudge the hoop's landing toward a target within 2.2 (kind aim help).
- **Time** 60 s. Score "n / 6". **Stars:** 3 = all 6, 2 = 3+, otherwise 1.
- **Success:** `star`, confetti, the hoop spins down the target, which wiggles with joy.
- **Miss:** `squish`/`thud`, the hoop rolls, wobbles and flops flat with a puff.
- **Joke:** if a hoop lands on her own spot (power near 0, within 3.2), toast "Very fashionable!".

## 5. Collectibles
- **Treat:** ring donut. A `ring` (R 0.26, tube 0.13) butter colour, a slightly smaller-tube magenta ring on top as icing, 6 tiny sprinkles. `always: true`.
- **Gem:** Violet Sequin, `#9b6fd6`, default gem shape, with halo.
- **Gem 0:** sits at the foot of a lone hoop tree, visible.
- **Gem 1:** talk to Captain Quack; he quacks, splashes (`splash`), and it pops out of the foam at [-52,-66] (`reveal()`).
- **Gem 2:** floats high above the lilac hexagon at the north pole. Rocket boots.

## 6. Characters
- **Titan, the butler** (a real Saturn moon): round orange ball `#e8963f`, dot eyes, big black bow tie (two cones), white gloves, holds a tray with a tiny hoop. Counts hoops very seriously. Voice 140.
- **Captain Quack:** yellow duck (two balls, orange cone beak, sailor hat) in a white bathtub on four feet, bubbles rising. Is waiting to float the whole planet. Voice 560.

## 7. Text (EN / BG)
| Key | EN | BG |
|---|---|---|
| speaker Saturn | Saturn | Сатурн |
| speaker Titan | Titan the butler | Икономът Титан |
| speaker duck | Captain Quack | Капитан Квак |
| treat | donut | поничка |
| gem | Violet Sequin | Виолетова пайета |
| arrival 1 (Saturn, sad) | Darling, don't look! I'm grey. My heart is gone and my hips simply will not swing. | Миличка, не гледай! Целият съм сив. Сърчицето ми го няма и кръстът ми не ще да се върти. |
| arrival 2 (Girl) | You still have very nice rings. | Пръстените ти пак са много хубави. |
| arrival 3 (Saturn) | Nice? NICE? They are MAGNIFICENT. Help me, and you may skate on them. | Хубави ли? ХУБАВИ?! Великолепни са! Помогни ми и ще ти дам да караш по тях. |
| restored 1 (Saturn, joy) | My heart! My hips! Round and round and round! Watch me, darling! | Сърцето ми! Кръстчето ми! Въртя се, въртя се, въртя се! Гледай ме, миличка! |
| restored 2 (Saturn, wink) | {name}, you are now Official Best Hooper. Second best. After me. | {name}, вече си Най-добрата въртячка на обръчи. Е, втората. След мен. |
| before 1 | One cannot hula without a heart. One has tried. | Без сърце обръч не се върти. Пробвах. Три пъти. |
| before 2 | Grey is NOT my colour. | Сивото изобщо не ми отива! |
| before 3 | My rings are drooping. Don't tell Jupiter. | Пръстените ми провиснаха. Само не казвай на Юпитер. |
| after 1 | Put me in a big enough bath and I float. True! | Ако ме сложиш в много голяма вана, ще плувам. Честна дума! |
| after 2 | Admire me from the left. Now from the right. | Възхити ми се отляво. Сега и отдясно. |
| after 3 | Jupiter only has a belt. A BELT! | Юпитер има само колан. КОЛАН! |
| Titan 1 | Good day, miss. Master owns thousands of rings. I polish each one. I am on number six. | Добър ден, госпожице. Господарят има хиляди пръстени. Лъскам ги един по един. Стигнал съм до шестия. |
| Titan 2 | A donut is just a ring you can eat. Do not tell Master. | Поничката е пръстен, който се яде. Не казвайте на господаря. |
| Titan after | Master is spinning again. I am dizzy just looking. | Господарят пак се върти. Само го гледам и ми се завива свят. |
| duck 1 | Quack! I brought my bath. Planet goes in, planet floats. I just need more water. | Квак! Нося си ваната. Слагам планетата вътре и тя плува. Само още малко вода ми трябва. |
| duck 2 (reveals gem) | SPLASH! Oh. Something shiny jumped out. Over that way! | ПЛЯС! Опа! Нещо лъскаво изхвръкна. Ей натам! |
| duck after | Quack! I tried the bath. Only his left toe fit. | Квак! Пробвах с ваната. Побра се само левият му палец. |
| hint gem 0 | A sequin is resting under a lonely hoop tree up north. | Една пайета си почива под самотно обръчово дърво на север. |
| hint gem 1 | Somebody in a bathtub splashes very hard… | Някой във ваната пляска много силно… |
| hint gem 2 | At the very top, on the purple six-sided hat. Fly! | Най-горе, над лилавата шапка с шест ъгъла. Литни! |
| mirror | Mirror says: magnificent! | Огледалото казва: великолепна! |
| game1 title | Ring Skating | С кънки по пръстена |
| game1 how | Skate along the ring! Switch lanes, jump over things and grab the donuts. | Карай кънки по пръстена! Сменяй пистата, прескачай и събирай понички. |
| game1 praise 1 | You stayed on the ring! Saturn claps. | Задържа се на пръстена! Сатурн ръкопляска. |
| game1 praise 2 | What style! What donuts! | Какъв стил! Какви понички! |
| game1 praise 3 | Champion of the Ring! Even Titan smiled. | Шампионка на пръстена! Дори Титан се усмихна. |
| game1 bump toast | Baby moon: “Five more minutes…” | Луничката: „Още пет минутки…“ |
| game2 title | Hoop-la! | Хоп, обръч! |
| game2 how | Throw hoops on Saturn's neighbours. Hold the button, then let go! | Мятай обръчи върху съседите на Сатурн. Задръж бутона и после пусни! |
| game2 praise 1 | The neighbours feel a bit fancier. | Съседите вече са малко по-нагиздени. |
| game2 praise 2 | Super throw! The teapot is delighted. | Страхотно мятане! Чайникът е във възторг. |
| game2 praise 3 | Hoop Queen! Even the duck got one. | Кралица на обръчите! Дори патокът си получи. |
| game2 self-hoop | Very fashionable! | Много ти отива! |
| prompts | Skate / Throw hoops | Карай кънки / Мятай обръчи |

## 8. Music
A tipsy little ballroom waltz-swing: `bpm: 100`, `root: 62`, `scale: 'lydian'`, `lead: 'bell'`, `drums: 'soft'`,
`melody: '0 . 2 4 7 - 4 . 6 . 4 3 4 - . . 5 . 4 2 4 - 1 . 2 3 2 1 0 - . .'`, `bass: '0 1 3 4'`. Mood: elegant, floaty, round and round.
