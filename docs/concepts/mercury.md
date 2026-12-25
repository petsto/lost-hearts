# Mercury: the world in a hurry

## 1. Pitch
Mercury is the smallest, fastest planet: he talks in one breath, taps a foot he doesn't have, and lost his heart because he was too busy to hold on. She has to outrace him, then sneak past the peeking Sun to the ice-lolly freezer.
Personality: impatient, boastful, sweet. Speaker `color '#e8743b'`, `voice 340`, face `{}`. Lines have few full stops and lots of "and-and".

## 2. Look
Warm peach and sweets colours, never grey.
- Base `#ffb27a`. Patches: orange `#f3a043`, lilac `#b89ae6`, turquoise `#4fd0c4`, coral `#e9806e`, cream `#ffe9c2`.
- Sky: `paper '#fff4e4'`, `scribble '#ffb56b'`, `amount 0.45`.
- Radius **14**, plain ball.
- Paint (lat, lon, r in degrees): orange (48,-70,26), (-8,150,30), (-62,100,22); lilac craters (35,95,13), (-12,-90,16), (58,170,11), (-55,-140,18), each with a cream centre blob at half r; turquoise (68,-10,15), (5,-160,14); coral (-18,35,10). Add 3 cream "speed stripes": long thin polygons at lat -52, 25° of longitude each, at lon -20, 45, 170.
- Face: at [12,0], width 60, `{ eyes: 'big', cheeks: '#ff7f9e' }`.

Scenery (chunky):
1. **Crater donuts**: 7 lumpy `ring`s (lilac, radius 0.8-1.5) lying flat.
2. **Pinwheels**: 10, a stick `cyl` with 4 flat triangle `cutout`s (magenta, yellow, turquoise, orange), spinning very fast.
3. **Giant sneakers**: 2, magenta rounded `capsule` body, white sole `box`, yellow lace `tube`s, about 2.2 tall. One has a tiny face.
4. **Mailboxes**: 5, red `box` with a half-round top on a post, a flag that keeps popping up.
5. **Stopwatch tower**: one, yellow `cyl` disc on a stumpy post, white face, one black hand whirring, red button on top.

`spaceExtras`: 3 tapering cream speed streaks (`tube`, taper 0.9) behind the planet, and a winged envelope orbiting once every 2.5 s.

## 3. Map
| Thing | lat, lon |
|---|---|
| Landing | 50, 40 |
| Planet face | 12, 0 |
| Game 1 start (`race`) | -36, 68 |
| Game 2 spot (`sneak`), marked by a striped parasol and a small freezer | 28, -105 |
| Drancho the alarm clock | -26, 56 |
| Penka the tortoise | 36, 132 |
| Stopwatch tower | 66, -140 |
| Sneakers | -76, -50 and 5, 100 |
| Gem 0 | 2, -48 |
| Gem 1 (hidden) | 30, 130 |
| Gem 2 | -76, -50, `h: 3.5` |

Keep scenery off the race band (lat -26 to -50).

## 4a. Game 1: "Zoom Gates" (`race`, surface, controls `['move']`)
**Rules.** Run through striped gates (two `cyl` posts 3.4 apart, a banner on top) as fast as she can. 2 laps of 12 gates = 24.
- Gate i (0-11): `lon = 95 + 30*i` (wrap), `lat = i even ? -30 : -44`, turned to face along the path.
- Start her at [-36,68], heading 90. "3, 2, 1, GO" (`tick` x3, `honk`).
- Only the next gate is bright, with a `halo` and a bobbing arrow above; the one after is visible, the rest hidden. Passing = within 1.9 of its centre, so a gate can't be missed, only reached late.
- `player.speed` 9 on lap 1, 10 on lap 2. HUD: `7 / 24` plus seconds. Countdown 60.

**Success:** gate flips like a flag, confetti, `collect` with pitch rising per gate. Every 6th gate: Drancho's toast.
**Mistake:** lap 2 adds 5 sleeping slippers (fluffy pink, snoring) between gates. Touch one: `squeak`, shove back, speed 4 for 1 s, she says nothing, the slipper says "Мммм…" (toast).
**Stars** (finishing time): ≤28 s = 3, ≤40 s = 2, otherwise or time out = 1.
**Surprise:** as she nears gate 24, it sprouts little legs and runs 6 units further with `giggle`, once, then stops, panting.

## 4b. Game 2: "Shade Sneak" (`sneak`, stage, controls `['go','move']`)
**Scene.** Side view. A flat peach ground strip from x -18 to 18, lilac hills behind, a huge Sun face in the top right. Freezer at x 18. Camera at (x, 4.5, 13), following her, x clamped to -12..12.
**Controls.** Hold `go` (or →, or pointer down) to run at 2.8 u/s; ← runs back; release to stop.
**Rule.** *When the Sun looks, be in the shade.* Shade = dark lilac oval on the ground under a parasol or rock; safe if her x is inside it, moving or not. Standing still in sunshine is **not** safe.
- Shades (centre, width): start (-17, 2.5), (-12, 2.2), (-7, 2.0), (-2, 1.8), **walking shade** (moves between 1.5 and 5, width 1.8), (8, 1.7), (13, 1.6), freezer (18, 2).
- The walking shade is a tortoise-sized umbrella on four stubby legs, strolling to and fro at 0.6 u/s.
- Sun cycle: **asleep** (eyes closed lines, `snore`, ground bright yellow) 2.2-2.8 s; **yawn warning** (mouth wow, wobble, rising "aaa" `squeak`, big "!" ) 0.9 s; **looking** (eyes wide, ground tinted orange, `zap`) 2 s.
- Harder: after x > 0, asleep lasts random 1.6-2.4 s, warning 0.8 s.

**Success:** each new shade reached: `sparkle`, puff, score = shades reached, `3 / 7`. At the freezer: she raises a lolly, `fanfare`.
**Caught:** `sneeze`-like sizzle (`zap` + `oops`), white steam puffs, braids-up hop, slide back to the last shade reached. Funny toast.
**Stars:** reach freezer with 0-1 catches = 3; 2-3 catches = 2; more, or 70 s runs out = 1.
**Surprise:** once, at the walking shade, the Sun puts on sunglasses instead of looking: "Who switched off the light?" and sleeps again (free run).

## 5. Collectibles
- **Treat: Zoom Lolly / Ракетна близалка.** Pink `capsule` top, yellow lower half, wooden stick `box`, tiny white streak.
- **Gem: Blink Stone / Светкавичен камък**, `#28c7b7`, a small lightning-bolt `cutout`.
- Gem 0: lies inside a crater donut near the face; easy.
- Gem 1: hidden. Penka asks (`w.ask`) what is longer on Mercury, a day or a year. Answer "a day" (true: sunrise to sunrise is 176 Earth days, a year 88) → `reveal()`. Wrong answer: she giggles, try again.
- Gem 2: above the giant sneaker's toe near the south pole; rocket boots.

## 6. Characters
- **Drancho, alarm clock** (`voice 620`): round yellow `cyl` facing +Z, two red bell balls, a hammer, little black feet; hops nonstop. Referee. Joke: rings when nothing happens.
- **Penka, post tortoise** (`voice 150`): green dome shell, peach head and legs, a blue postwoman cap, a huge envelope on her back. Slowest creature on the fastest planet.

## 7. All text
`Praise` rows are in 1, 2, 3 star order.

| key | EN | BG |
|---|---|---|
| speaker.mercury | Mercury | Меркурий |
| speaker.drancho | Drancho the alarm clock | Будилникът Дрънчо |
| speaker.penka | Penka the post tortoise | Пощенската костенурка Пенка |
| treat | Zoom Lolly | Ракетна близалка |
| gem | Blink Stone | Светкавичен камък |
| race.title | Zoom Gates | Фиууу през портите |
| race.how | Run through the glowing gates. Two laps, as fast as you can! | Мини през светещите порти. Две обиколки, колкото можеш по-бързо! |
| race.praise1 | You made it! The slippers clapped. | Стигна! Чехлите ти ръкопляскат. |
| race.praise2 | Zoom! My pinwheels are dizzy! | Фиу! Даже въртележките ми се замаяха! |
| race.praise3 | Faster than ME?! Impossible! Wow! | По-бърза от МЕН?! Не може да бъде! Уау! |
| race.go | Three, two, one, GO! | Три, две, едно, СТАРТ! |
| race.lap2 | Lap two! Mind the slippers! | Втора обиколка! Пази се от чехлите! |
| race.cheer1 | Drrring! Very fast! | Дрррън! Много бързо! |
| race.cheer2 | Drrring! I rang for no reason! | Дрррън! Звъннах ей така! |
| race.slipper | Mmmm… five more minutes… | Мммм… още пет минутки… |
| race.runaway | Hey! The last gate is running away! | Ей! Последната порта бяга! |
| sneak.title | Shade Sneak | Тихо по сенките |
| sneak.how | Hold to run. When the Sun looks, be in the shade! | Задръж, за да тичаш. Щом Слънцето погледне, бъди на сянка! |
| sneak.praise1 | A bit toasted, but you got your lolly! | Малко препечена, но с близалка! |
| sneak.praise2 | Sneaky! Only your braids got warm. | Хитруша! Само плитките ти се стоплиха. |
| sneak.praise3 | Super spy! The Sun saw nothing! | Супер шпионка! Слънцето нищо не видя! |
| sneak.caught1 | Hot, hot, hot! | Пари, пари, пари! |
| sneak.caught2 | You smell like a pancake! | Миришеш на палачинка! |
| sneak.glasses | Sun: Who switched off the light? | Слънцето: Кой угаси лампата? |
| sneak.win | Sun: I only saw a very happy lolly. | Слънцето: Видях само една много щастлива близалка. |
| arrival1 (Mercury, sad) | Hi-hi-hi! I'm Mercury and I'm in a hurry and my heart flew off and I didn't even have time to wave! | Здрасти-здрасти! Аз съм Меркурий и много бързам, и сърцето ми отлетя, и дори не успях да му помахам! |
| arrival2 (girl) | Slow down! Take a breath. | По-полека! Поеми си въздух. |
| arrival3 (Mercury, grumpy) | No time! Beat my gates and sneak past the Sun, one half each. Go go go! | Няма време! Мини ми портите и се промъкни покрай Слънцето, за всяко по половинка. Хайде-хайде! |
| restored1 (Mercury, joy) | My heart! It goes boom-boom and even THAT is fast! | Сърцето ми! Прави туп-туп, и даже ТО бърза! |
| restored2 (Mercury, happy) | {name}, I'll sit still for you. One whole second. Done! | {name}, заради теб ще постоя мирно. Цяла секунда. Готово! |
| before1 | Are we there yet? We're not even going anywhere! | Стигнахме ли? А ние никъде не отиваме! |
| before2 | I go round the Sun in 88 days. Today it feels like 89. | Обикалям Слънцето за 88 дни. Днес ми се струват 89. |
| before3 | Hurry up! Please. Hurry up please! | По-бързо! Моля. Моля по-бързо! |
| after1 | My birthdays come every 88 days. So much cake! | Имам рожден ден на всеки 88 дни. Колко много торти! |
| after2 | Race you! I won. You weren't ready. | Да се гоним! Аз спечелих. Ти не беше готова. |
| after3 | I love you lots and lots and quickly! | Обичам те много, много и набързо! |
| drancho1 | Drrring! Wake up! Oh. You're awake. | Дрррън! Ставай! А, ти си будна. |
| drancho2 | I'm the referee. I have no whistle, so I yell: DRRRING! | Аз съм съдията. Нямам свирка, затова викам: ДРРРЪН! |
| drancho3 | Ready by the first gate? I've been ready since Tuesday. | Готова ли си за портите? Аз съм готов от вторник. |
| penka1 | I have a letter for Mercury. I've been walking it for… three years. | Нося писмо на Меркурий. Мъкна го вече… три години. |
| penka.ask | Quiz! On Mercury, which is longer: one day or one year? | Гатанка! Кое е по-дълго на Меркурий: един ден или една година? |
| penka.optDay | The day | Денят |
| penka.optYear | The year | Годината |
| penka.right | Yes! One day lasts two of his years. That's why I'm never late! | Да! Един ден трае колкото две негови години. Затова никога не закъснявам! |
| penka.wrong | Hee-hee, no. Think slooowly and ask me again. | Хи-хи, не. Помисли бааавно и ме питай пак. |
| penka.after | Keep the stone. It's too fast for me. | Задръж камъка. Много е бърз за мен. |
| gem0.hint | Something blinks in a donut hole near Mercury's nose. | Нещо примигва в една поничка до носа на Меркурий. |
| gem1.hint | A slow friend knows a tricky riddle. | Една бавна приятелка знае хитра гатанка. |
| gem2.hint | Far south, a giant sneaker kicks something high. Rocket boots! | Далеч на юг огромна маратонка е ритнала нещо нависоко. Ракетни ботуши! |

## 8. Music
`bpm 156`, `root 64`, `scale 'penta'`, `lead 'pluck'`, `drums 'bouncy'`. Mood: scampering, cheeky, late for the bus.
`melody: '0 2 4 2 5 4 2 . 0 2 4 5 7 - . . 7 5 4 5 4 2 0 2 4 . 2 . 0 - . .'`, `bass: '0 0 3 4'`.
