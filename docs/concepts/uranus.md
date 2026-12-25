# Uranus: the planet that is perfectly straight

## 1. Pitch
Uranus rolls through space lying on his side and is completely sure that HE is straight and everyone else is crooked. He lost his heart and his icy turquoise, and helping him means rolling snowballs on tilting boards and skating on the slipperiest pond in space.

**Personality:** a polite, fussy, sleepy-cosy gentleman; asks everyone to "stand up properly" (meaning lie down). Kind, never cross. Speaker colour `#2f9e9e`, `voice: 170`, `face: {}`.

## 2. Look
Palette: turquoise `#7fd4d2` (base), pale ice `#c9f1ef`, deep teal `#3aa9b0`, snow `#fdfcf7`, lilac `#b9a7e8`, scarf magenta `#c92fa0`, carrot `#f3a043`, coal `#3a2f3a`.
Sky: `{ paper: '#eef9fb', scribble: '#b9a7e8', amount: 0.45 }`.

**Radius 16**, plain ball. Painting: the stripes run the "wrong" way, around the sides, so he visibly lies down.
- `fill('#7fd4d2')`
- "Side pole" target at lat 0, lon 90, painted in this order: blob r 46 `#c9f1ef`, r 32 `#3aa9b0`, r 18 `#c9f1ef` (wobble 0.2). The pond sits on its middle.
- Same at lat 0, lon -90: r 36 `#3aa9b0`, r 22 `#c9f1ef`, r 9 `#b9a7e8`.
- Snow blobs `#fdfcf7`: (70, 30, r 14), (-55, -20, r 18), (-30, 160, r 12), (35, -150, r 10).

**Face:** `at: [6, 0]`, `width: 58`, `eyes: 'big'`, `cheeks: '#f59ab0'`, no lashes.

**Scenery**
1. **Sideways snowman-trees** (about 10, solid): a `cyl` trunk lying horizontal on a short stump, with 3 pine `cone`s pointing sideways, all the same way.
2. **Ice-lolly spires** (8): tall rounded `capsule` in turquoise or lilac on a thin brown stick, leaning 30 degrees.
3. **Lumpy snow piles** (`kit.many`, lumpy 0.3).
4. **One giant striped sock** (bent `tube`, magenta and white rings), stuck in the snow at (-18, -40). "Nobody knows whose."
5. **Tall ice spire** at (-62, 45): three stacked `cone`s, 4 units high, holds gem 3.

**From space** (`spaceExtras`): one thin **vertical** hoop-ring (`ring(r*1.55, 0.14, '#c9f1ef')`, tipped about 8 degrees, turning slowly) and a tiny snowball moon with a dot face circling **top to bottom**.

## 3. Map (lat, lon)
| Thing | Where |
|---|---|
| Landing spot | 48, -30 |
| Planet face | 6, 0 |
| Game 1 `tilt` (a wooden seesaw with a snowball) | 18, -75 |
| Game 2 `skate` (pond: radius 24 degrees, about 6.7 units, centre = 0, 90) | start at 26, 90 |
| Bobo the snowman | 40, 45 |
| Coach Penka | 30, 108 (beside the pond) |
| Gem 0 (easy) | 68, 150 |
| Gem 1 (hidden, from Bobo) | 34, 52 |
| Gem 2 (spire top, h 4.6) | -62, 45 |
| Sock / spire landmarks | -18, -40 / -62, 45 |

Keep `w.scatter` off the pond (`avoid: [[0, 90, 28]]`). The pond is flat: a thin pale `#e4fbfa` disc or painted blob (r 24), ringed with small snow lumps.

## 4. Games

### Game 1: `tilt`, "Roll It Straight" (stage)
**Scene:** a chunky wooden tray 10 x 10 (x, z from -5 to 5) with a raised rim, balanced on a big ice ball. Camera `(0, 13, 8)` looking at `(0, 0, 0)`. Girl stands beside it, cheering. Ball: snowball r 0.45 with a dot face. Goal: a little blue igloo door with a halo.

**Controls:** `['move']`. Arrows/stick tilt the tray up to 0.22 rad, eased (rate 8). Ball acceleration = input x 9 units/s², damping 0.9/s, wall bounce 0.4. Do the physics in flat tray coordinates and tilt the whole group for looks.

**Boards** (start → goal; 60 s total for all three):
1. (-3.5, 3.5) → (3.5, -3.5). One wall from (-5, 0) to (1.5, 0). No holes.
2. (-3.5, -3.5) → (3.5, 3.5). Walls: x = -1.5 from z -5 to 2; x = 1.5 from z -2 to 5. Two holes r 0.6 at (0, -3.5) and (0, 3.5).
3. (0, 4) → (0, -4). Walls: z = 1.5 from x -5 to 2; z = -1.5 from x -2 to 5. Three holes r 0.6 at (3.8, 0), (-3.8, -3), (0, 0).

**Surprise:** on board 3, the first time the ball is within 1.8 of the igloo, the door sprouts two feet and hops to (3.8, -4) with a `squeak`. Hint: "Hey! The door!"

**Success:** ball plops in, `sparkle`, confetti, the tray drops and the next one pops up (1 s). Score `1 / 3`.
**Mistake:** into a hole: `splash`, snow puff, the ball pops back at the start after 0.8 s saying nothing but blinking. Wall hits: soft `thud` above speed 2.
**Stars:** 3 = all three boards; 2 = two; 1 = otherwise. Finish at once after board 3.

### Game 2: `skate`, "Wheee-Pond" (surface)
**Rules:** collect glowing snowflakes (6-arm `star`, halo) on the pond in 45 s. Always 3 on the ice; a new one appears at least 3 units from her.
**Controls:** `['move', 'jump']`. Set `a.player.speed = 0`; keep your own tangent velocity `v` and call `a.player.shove(v, v.length())` every frame. Input (relative to the camera) adds 9 units/s², max speed 9, damping 0.35/s, so she glides and overshoots. `girl.pose = 'dance'` when fast.
**Edge:** at 6.4 units from the centre, reflect the outward part of `v` x 0.7, `boing`, snow puff.
**Harder:** at 8 points, 2 snow-lump bumpers appear; at 15 s left, Coach Penka slides across the pond on her tummy every 5 s (3.5 units/s). Bumping her spins her, `quack`, both bounce off.
**Surprise:** at 22 s left a giant golden snowflake (3 points) appears and the striped sock skates past it, all by itself.
**Success:** `collect` with rising pitch, confetti. **Mistake:** `boing`/`quack` only, no points lost.
**Stars:** 3 = 16 or more; 2 = 9 to 15; 1 = less.

## 5. Treat and gems
**Treat:** ice lolly, about 0.7: turquoise `capsule` with a bite-shaped lilac tip, on a brown stick.
**Gem:** Frost Crystal, `#8ff0ff`, default shape.
- Gem 0: sits in the open near the top, behind a sideways tree.
- Gem 1: hidden. Talk to Bobo: he sneezes (`sneeze`, puff), his carrot nose wiggles, `gem.reveal()`.
- Gem 2: on top of the tall ice spire; jump and hover with the rocket boots.

## 6. Characters
- **Bobo the snowman:** three snowballs stacked **sideways** along the ground (head at one end), carrot, coal eyes, magenta scarf, dot face. Proudly "standing". Voice 320, colour `#8a76c9`.
- **Coach Penka:** round penguin (coal body, snow tummy, carrot beak and feet, tiny lilac ear-warmers). Skating teacher who has never once stayed up; lies on her tummy (straightens to talk). Voice 520, colour `#3aa9b0`.

## 7. Text
| Key | EN | BG |
|---|---|---|
| Planet name | Uranus | Уран |
| Bobo | Bobo the snowman | Снежният човек Бобо |
| Penka | Coach Penka | Треньорката Пенка |
| Treat | ice lolly | ледена близалка |
| Gem | Frost Crystal | Скрежен кристал |
| arrival 1 (Uranus, sad) | Oh, a visitor! Why are you standing so crooked? | О, гостенка! Защо стоиш толкова накриво? |
| arrival 2 (girl) | I’m not crooked. You’re lying down! | Не съм накриво. Ти си легнал! |
| arrival 3 (Uranus, sad) | Nonsense. But my heart did blow away, and now I’m as grey as old porridge. | Глупости. Но сърцето ми наистина отлетя и сега съм сив като вчерашна каша. |
| arrival 4 (girl) | Stay there. Well… you already are. I’ll find it! | Стой там. Ами… ти и без това лежиш. Ще го намеря! |
| restored 1 (Uranus, joy) | My heart! I’m turquoise again! I could jump up… but I won’t. | Сърцето ми! Пак съм тюркоазен! Иде ми да скоча… но няма. |
| restored 2 (Uranus, happy) | {name}, you may stand any way you like. Even the wrong way, like you do. | {name}, стой си както искаш. Дори накриво, както сега. |
| chatter before 1 | I’m not lying down. I’m standing sideways. | Не лежа. Стоя настрани. |
| chatter before 2 | Brr. Without a heart even my nose is chilly. | Брр. Без сърце дори носът ми мръзне. |
| chatter before 3 | Have you noticed the Sun is crooked today? | Забеляза ли, че Слънцето днес е накриво? |
| chatter after 1 | Warm inside, frosty outside. Like fried ice cream! | Отвътре топло, отвън мраз. Като пържен сладолед! |
| chatter after 2 | Summer here lasts twenty-one years. My lollies are worried. | Лятото тук трае двайсет и една години. Близалките ми се притесняват. |
| chatter after 3 | I roll, therefore I am. Wheee! | Търкалям се, значи съществувам. Уиии! |
| Game 1 title | Roll It Straight | Търкулни го направо |
| Game 1 prompt | Tilt the tray | Наклони дъската |
| Game 1 how | Tilt the tray and roll the snowball into the igloo. Watch the holes! | Накланяй дъската и вкарай снежната топка в иглуто. Пази се от дупките! |
| G1 praise 1 | Well rolled! A bit crooked, but lovely. | Добре търкулнато! Малко накриво, но чудесно. |
| G1 praise 2 | Splendid! Almost perfectly sideways! | Прекрасно! Почти идеално настрани! |
| G1 praise 3 | All three! You’re the Snowball Queen! | И трите! Ти си Снежната кралица на топките! |
| G1 hint (door) | Hey! Come back, door! | Ей! Врата, върни се! |
| Game 2 title | The Wheee-Pond | Езерото „Уиии“ |
| Game 2 prompt | Skate | Пързаляй се |
| Game 2 how | Skate and catch the snowflakes. The ice is VERY slippery! | Карай кънки и лови снежинки. Ледът е МНОГО хлъзгав! |
| G2 praise 1 | You stayed up! Mostly. | Почти не падна! Почти. |
| G2 praise 2 | Lovely glide! Coach Penka is taking notes. | Каква пързалка! Пенка си води записки. |
| G2 praise 3 | Champion of the ice! Penka wants your autograph! | Шампионка на леда! Пенка ти иска автограф! |
| G2 hint (golden) | Golden snowflake! And… is that a sock? | Златна снежинка! А това… чорап ли е? |
| Bobo 1 | Look how straight I stand! Uranus taught me. | Виж как изправено стоя! Уран ме научи. |
| Bobo 2 | Aa… aa… AAPCHOO! Oh! Was that in my nose? | Аа… аа… АПЧИХ! Ох! Това в носа ми ли е било? |
| Bobo again | My nose is empty now. Very roomy. | Носът ми вече е празен. Много просторно. |
| Penka 1 | Lesson one: don’t fall. I’m still on lesson one. | Урок първи: не падай. Още съм на урок първи. |
| Penka 2 | Stop early! The ice never listens. | Спирай отрано! Ледът никога не слуша. |
| Penka after | I stood up for two whole seconds! Did you see?! | Стоях права цели две секунди! Видя ли?! |
| Gem 0 hint | Something sparkles near the top, behind a lazy tree. | Нещо блести горе, зад едно мързеливо дърво. |
| Gem 1 hint | Bobo’s nose has been itchy all day. | Носът на Бобо го сърби от сутринта. |
| Gem 2 hint | Look down south, on top of the pointy ice. Rocket boots! | Потърси на юг, на върха на острия лед. Ракетни ботуши! |

Penka 1 and 2 are one dialog before the heart is back; "Penka after" replaces them once restored.

## 8. Music
`bpm: 92, root: 62, scale: 'lydian', lead: 'bell', drums: 'soft'`: a swaying, music-box skating waltz feel, floaty and a little lopsided.
`melody: '0 - 2 4 - . 6 4 7 - 4 . 2 - - . 1 - 3 5 - . 4 2 3 - 1 . 0 - - .'`, `bass: '0 1 0 4'`.
