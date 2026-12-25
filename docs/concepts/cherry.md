# Cherry world (`cherry`): Cheri and Rosi

## 1. Pitch
Two twin sisters, Cheri and Rosi, share one round cherry and have never finished a sentence alone. The sneeze blew away their heart, so now one starts a sentence and the other can't remember how it ends.

- **Personality:** giggly, bossy in stereo, proud of their stem, fiercely argue about who is "the left one".
- **Voices:** Cheri pitch 520, Rosi pitch 640. Planet speaker: "Cherry" `{ name: Cheri & Rosi, color: #c92fa0, face: { lashes: true }, voice: 580 }`. Every planet line is written as "Cheri half… — …Rosi half!" in one bubble.

## 2. Look
**Palette:** magenta `#c92fa0` (skin), deep cherry `#96207a` (shade), pink `#f06ac4` (light), blush `#ffc4e6`, leaf `#7fb93e`, dark leaf `#4f8a2a`, stem brown `#a4622f`, yellow `#ffd21f`, white `#fff6fb`, pip tan `#f3d9a4`.
**Sky:** paper `#fff4fa`, scribble `#f7b5dd`, amount 0.45.

**Planet:** radius 17, `ballShape(17, dimple)`. Dimple: relief = `-0.14 * smoothstep` where the angle from the north pole is below 28° (full depth at the pole, 0 at 28°). Nothing else bumpy.

**Paint** (`fill #c92fa0`, then):
- Big shine: blob white-pink `#ffc4e6`, lat 42 lon -50, r 14, squash 1.4.
- Little shine: blob `#fff6fb`, lat 30 lon -68, r 5.
- Deep belly: blob `#96207a`, lat -55 lon 100, r 38, wobble 0.4.
- Deep patch: `#96207a`, lat 5 lon 160, r 22.
- Pink freckle patches `#f06ac4`: (20,75) r 12; (-15,-105) r 16; (-35,20) r 11; (55,135) r 9.
- Dimple: blob `#96207a`, lat 90 lon 0, r 18; ring look by a smaller `#7b1763` blob r 8 on top.

**Face:** `at: [8, 0]`, width 48, `{ eyes: 'dot', cheeks: '#ff8fc8', lashes: true }` (small dot eyes, like the drawing). Just below it, at lat -18 lon 8, the tiny heart: paint it as a polygon heart, about 10° wide, `#ff8fc8` (it stays; it is where the big heart goes back).

**Scenery (chunky):**
1. **Giant stem** at the north pole: `kit.tube` from the dimple up 14 units, bending toward +X, radius 0.7, `#a4622f`, solid radius 1.4. One **leaf** near the top: a flattened lumpy ball (scale 3.2, 0.3, 1.5), `#7fb93e`, with a darker tube midrib.
2. **Cherry bushes** (about 10): 3 lumpy leaf balls with 3 magenta balls r 0.25 stuck on. Solid 0.6.
3. **Jam jars** (4): cylinder r 0.9 h 1.6 pink, white lid disc, a yellow checked cap (flat box), tiny dot face on one.
4. **Pip mushrooms** (about 25, `kit.many`): tan stretched balls.
5. **Double swing**: two seats hanging from one bent stem arch, side by side (the twins' spot).

**From space (`spaceExtras`):** the long stem (length about r*1.3, thin, `#96207a` to brown) with one leaf, curving right, plus a **ring of 16 tiny cherries** (ball r*0.07, each with a short stem tube) in an oval around the planet at distance r*1.55, in the plane facing the viewer (XY plane, like the drawing). They bob: `y += sin(t*2 + i) * r*0.03`; the ring turns slowly (0.1 rad/s).

## 3. Map (lat, lon)
| Thing | lat | lon |
|---|---|---|
| Landing | 32 | -35 |
| Planet face | 8 | 0 |
| Game 1 "pips" (stage) spot: a little wooden stall with a target | 30 | 55 |
| Game 2 "roll" (surface) start: the giant cherry | -5 | -70 |
| Cheri (and swing) | 38 | 18 |
| Rosi | 38 | 30 |
| Grandpa Pip | -30 | 140 |
| Jam jars | (48,-100) (-20,45) (10,115) (-50,-30) | |
| Double swing | 40 | 24 |
| Gem 0 (easy) | 15 | -140 |
| Gem 1 (Grandpa, hidden) | -38 | 150 |
| Gem 2 (boots) | 72 | 180 (h 3.2) |

## 4. Games

### Game 1: `pips`, "Pip Pop" (stage, one button + aim)
**Scene:** pink sky, a grass-green hill. Left, the girl holds a cherry; Cheri and Rosi (two cherry balls r 0.7) cheer beside her. Targets stand 6 to 11 units to the right on the x axis. Camera `(0, 4, 15)` looking at `(0, 3, 0)`.

**Controls:** a dotted arrow (5 small white balls, `kit.many`) from her mouth at (-6, 2.2, 0) swings up and down between 10° and 70° by itself. Press `go` to spit. Fixed speed 13 u/s, gravity 9. One input only.

**Targets** (flat round cutouts, hit radius 0.9), always 3 on screen; a hit one is replaced after 0.6 s at a random spot in x 0..6.5, y 1..6:
- **Jam lid** (yellow): +1 point.
- **Sleeping pillow** (white with face, snores): +1, it says "mmh" and yawns.
- **Golden bell** (small, radius 0.6, appears every 6th): +3, rings (`audio.play('fruit', 1.6)`).

**Numbers:** 40 s, unlimited pips, 0.55 s reload. Stars: 3 at 14+ points, 2 at 7+, else 1. Arrow swing: 1.6 s per sweep up to 15 s, then 1.3 s; after 25 s targets drift up and down ±1 unit at 1.5 rad/s.

**Success:** `pop` sound, magenta confetti, the twins jump. **Miss:** pip falls, `oops` sound at low volume/pitch, a little puff; where it lands a tiny sprout pops up (keep up to 12, so the hill slowly becomes a garden).
**Surprise:** at second 20 Grandpa Pip walks across the middle. Hit him: "Ouch! My only hat!" and his hat flies up (+2). Once per game.

### Game 2: `roll`, "The Big Roll" (surface, push)
**Goal:** push the Giant Cherry (ball r 1.6, magenta, dot face, stem) into the **Jam Basket** (lathe, r 2.6, brown with pink cloth). Three baskets in turn.

**Controls:** walk into it. When her distance to the ball centre (horizontal) is below 2.4, add velocity away from her: `vel = pushDir * 6.5`. Friction: `vel *= 0.35^dt`. Keep it on the ground with `a.surface.shape.project(p, 1.6)`; spin the mesh by distance / 1.6. It bounces softly off the stem. Jumping onto it (height > 2 above) launches her with `a.player.launch(14)`, "boing".

**Path (ball start → baskets):** start (-5,-70). Basket 1 (-5,-45). Basket 2 (-25,-25). Basket 3 (-35,10). Each basket appears after the previous one, with a tall halo and a flag. A ball within 2.4 of the basket centre drops in; a new ball pops up where it was (on the basket side, beside it).

**Numbers:** 60 s. Score "1 / 3". Stars: 1 for 0 or 1 basket, 2 for 2, 3 for all 3 with the timer still running. **Harder:** basket 2 has 3 jam puddles (flat discs, r 1.2) on the way where the ball slows (`vel *= 0.1^dt`); in leg 3 a wind puff every 6 s nudges the ball sideways by 3 u/s, shown with white puffs.

**Success:** `fruit` sound, big confetti, ball squashes, the twins shout. **Mistake:** ball in jam: "splat" puff; ball rolls more than 25° of arc from the path's basket: toast "Come back!" and it politely slows.
**Joke:** every 10 s of pushing, the ball speaks via toast: "Wheee! Faster!" / "I'm dizzy!".

## 5. Collectibles
- **Treat:** "twin cherries": two balls r 0.22 with stems joined in a V and one tiny leaf, about 0.7 tall.
- **Gem:** "Jam Ruby", `#e0245e`.
- **Gem 0:** lies in the open beside a jam jar.
- **Gem 1:** talk to Grandpa Pip; he sneezes out the gem (`reveal()`, `puff`, `pop`).
- **Gem 2:** floats beside the stem's top above the dimple; needs rocket boots.

## 6. Characters
- **Cheri:** ball r 0.8, magenta, dot eyes, lashes, short stem with a leaf, stubby feet; a yellow bow.
- **Rosi:** same, mirrored, a blue bow (`#3f94d6`). They hop in turns.
- **Grandpa Pip:** a tan cherry pip (ball scaled 0.8, 1.2, 0.8), huge white moustache (two tubes), tiny brown bowler hat. Sleeps a lot, proud of being very small.

## 7. Text (EN / BG)
"/" separates the two twins' halves inside one bubble; write it as " … " joined with a dash in code.

| key | EN | BG |
|---|---|---|
| world name | Cherry | Черешка |
| speaker | Cheri & Rosi | Чери и Роси |
| treat | twin cherries | черешки-близначки |
| gem | Jam Ruby | Сладколен рубин |
| arrival 1 (planet, sad) | Our heart flew away… / …and took the end of every… um… | Сърцето ни отлетя… / …и отнесе края на всяко… ъъ… |
| arrival 2 (girl) | Sentence? | Изречение? |
| arrival 3 (planet) | YES! See? She is our… / …favourite person! | ДА! Видя ли? Тя ни е… / …най-любимият човек! |
| arrival 4 (girl) | I'll get your heart back. Both halves. One each! | Ще ви върна сърцето. Двете половинки. По една за всяка! |
| restored 1 | Our heart is back! And we can finish… / …our own sentences! | Сърцето ни се върна! Вече можем сами да си… / …довършваме изреченията! |
| restored 2 | But we won't. / It's more fun together, {name}! | Но няма. / Заедно е по-весело, {name}! |
| chatter before 1 | I want to say… / …banana? No, not that. | Искам да кажа… / …банан? Не, не беше това. |
| chatter before 2 | Without our heart we're just… / …a… round… thing. | Без сърце сме просто… / …едно… кръгло… нещо. |
| chatter before 3 | She started it! / …Started what? | Тя започна! / …Какво започнах? |
| chatter after 1 | I am the left one! / No, I am the left one! | Аз съм лявата! / Не, аз съм лявата! |
| chatter after 2 | We are very ripe today. / Very, very ripe! | Днес сме много узрели. / Ама много, много! |
| chatter after 3 | Come push us again! / But gently… ish! | Ела пак да ни буташ! / Ама нежничко… горе-долу! |
| game1 title | Pip Pop | Плюй костилката! |
| game1 how | Watch the arrow. Press to spit a pip at the targets! | Гледай стрелката. Натисни и изстреляй костилка по мишените! |
| game1 praise 1 | Good spitting! Very polite. | Добра стрелба! Съвсем възпитана. |
| game1 praise 2 | Pip, pip, hooray! | Костилково ура! |
| game1 praise 3 | Champion of all pips! | Ти си шампионка по костилки! |
| game1 pillow | Mmh… five more minutes… | Ммм… още пет минутки… |
| game1 Grandpa hit | Ouch! My only hat! | Ох! Единствената ми шапка! |
| game2 title | The Big Roll | Голямото търкаляне |
| game2 how | Push the giant cherry into the three jam baskets! | Избутай огромната череша в трите кошници за сладко! |
| game2 prompt | Push | Бутай |
| game2 praise 1 | It moved! That counts! | Помръдна! Брои се! |
| game2 praise 2 | What strong arms! | Ей че силни ръце! |
| game2 praise 3 | Best cherry pusher in space! | Най-добрата черешобутачка в Космоса! |
| game2 toast 1 | Wheee! Faster! | Уиии! По-бързо! |
| game2 toast 2 | I'm dizzy! | Зави ми се свят! |
| game2 jam | Sticky! | Лепне! |
| game2 far | Come back, silly cherry! | Върни се, шантава черешо! |
| Cheri name | Cheri | Чери |
| Cheri line | I'm the oldest. By… / …one whole second! | Аз съм по-голямата. С… / …цяла една секунда! |
| Rosi name | Rosi | Роси |
| Rosi line | I'm the pretty one. We look exactly the same. | Аз съм по-хубавата. Двете сме съвсем еднакви. |
| Grandpa name | Grandpa Pip | Дядо Костилко |
| Grandpa line 1 | Plant me and I'll be a huge tree. After my nap. | Посади ме и ще стана огромно дърво. След дрямката. |
| Grandpa line 2 | A… a… ACHOO! Oh, that's where I put the ruby. | А… а… АПЧИХ! Ето къде съм забутал рубина! |
| hint gem0 | Something red shines near a jam jar. | Нещо червено блести до един буркан със сладко. |
| hint gem1 | Grandpa Pip has a tickly nose. | Носът на дядо Костилко много го гъделичка. |
| hint gem2 | Look up! High beside the big stem. Rocket boots! | Погледни нагоре! Високо до голямата дръжка. Ракетни ботуши! |

## 8. Music
bpm 126, root 65 (F), scale major, lead `toybox`, drums `soft`. Mood: a bouncy skipping-rope song in call and answer (first bar high for Cheri, next bar lower for Rosi).
Melody: `4 . 4 2 4 - . . 2 . 2 0 2 - . . 4 5 4 2 5 - 4 . 2 . 1 . 0 - . .`
Bass: `0 4 3 0`
