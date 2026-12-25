# Jupiter (`jupiter`): the Burping Giant

## 1. Pitch
Jupiter is a huge, jolly giant who is very proud of his belt and burps whole storms, then says "pardon" far too politely. His burps lost their music when his heart flew away, so the explorer conducts his moons and rides his geysers to get it back.
Personality: big soft uncle, laughs "ho-ho", loves beans, never embarrassed for long. Speaker: `color '#f3a043'`, `face { lashes: true }`, `voice: 150`.

## 2. Look (keep the drawing: orange top, grey scribbled belt, yellow bottom, lashes, smiling heart)
Palette: orange `#f3a043`, light orange `#f9bd6a`, yellow `#ffd93b`, pale yellow `#ffe978`, belt grey `#77727c`, dark grey `#55505a`, red swirl `#e9806e`, cream `#fdf6e6`, magenta `#c92fa0`.
Sky: `paper '#fdf7ea'`, `scribble '#f6c98a'`, `amount 0.45`.
Radius **20**, plain ball.

Paint, in this order:
1. `fill('#f3a043')`.
2. `custom` yellow `#ffd93b`: everything with `lat < 6 + 7*sin(lon)` (the belt is tilted, so its edge is too).
3. `custom` grey `#77727c`: `lat` from `6 + 7*sin(lon)` to `19 + 7*sin(lon)`.
4. Three thin dark-grey `path`s (width 2, `line:false`) zigzagging inside the belt, so it looks scribbled.
5. Soft streaks, `line:false`: light-orange blobs r 10, squash 2.5 at (66,120), (48,-130), (30,150); pale-yellow blobs r 11, squash 2.5 at (-38,-30), (-55,70), (-30,-140).
6. Red swirl (the Great Red Spot, on the back): coral blob (-18,178) r 15 squash 1.5; cream blob r 9; coral blob r 4. Avoid the lon 180 seam problem by using `blob`, not polygon.

Face: `{ at: [38, 0], width: 66, lashes: true, eyes: 'big' }`. No cheeks. The engine puts the returned heart just below it, on the yellow tummy under the belt. Keep that yellow area empty.

Scenery (chunky):
- **Burp bubbles**: cream-orange balls (0.5 to 0.9) sitting half sunk in the ground, in clusters of 3.
- **Swirl rocks**: 3 stacked flat rings, shrinking upwards, orange/yellow/cream, like soft ice cream.
- **Bean sprouts**: curly green tube with 2 fat brown beans.
- **The Giant Bean Pot** at (-55,-60): fat brown lathe pot, a lid that hops every 4 s with a puff, a huge spoon (capsule + squashed ball) leaning on it.
- **Sock washing line** at (-46,150): two poles, a tube, 4 odd socks (bent tubes, magenta, blue, green, yellow) with sway.

From space (`spaceExtras`): 4 small moons with tiny faces orbiting at 1.35 to 1.75 r: yellow, white, grey-blue, brown (the same four as in game 1). No rings.

## 3. Map (lat, lon)
| thing | where |
|---|---|
| landing | (8,-55) |
| planet face | (38,0), width 66 |
| game 1 `burps` | (-28,-28) |
| game 2 `geysers` | (-25,100), keep 24° around it empty |
| The Buckle | (12,58), on the belt |
| Fuchko the little storm | (-8,160) |
| gem 0 / gem 1 / gem 2 | (16,-105) / (24,70) / (-18,178) h 3.6 |
| bean pot / sock line / red swirl | (-55,-60) / (-46,150) / (-18,178) |

## 4. Games

### Game 1: Burp Orchestra (`burps`, stage, controls `pointer`, `move`)
Scene: Jupiter's giant face with the belt fills the back (big ball, mostly below and behind the stage). In front, in a gentle arc on 4 striped drums, sit his moons, left to right, each with a face and a small arrow sticker:
- **Io** yellow with orange spots, key ←, `play('burp', 0.7)`
- **Europa** white with blue cracks, key ↑, pitch 0.95
- **Ganymede** grey-blue, key ↓, pitch 1.2
- **Callisto** brown with cream dots, key →, pitch 1.55 (tiny squeaky burp)

The girl stands in front with a spoon as a conductor's baton.

Rules: moons burp a tune one by one (the singer squashes, goes `wow`, hops, and puffs a bubble of its colour). Then "Your turn!": tap/click the moons or press the arrows in the same order. Tap = `pointer.pressed` + `pick`.
- 5 rounds, tune lengths **2, 3, 4, 5, 6**. Each round is a new random tune, never the same moon 3 times in a row.
- Show speed: one note per 0.7 s in rounds 1-2, 0.55 s in rounds 3-4, 0.45 s in round 5. No time limit per note.
- Ignore input while the moons are playing. Score shows `round / 5` and one dot per note of the tune, filling as she goes.
- **Mistake**: `play('oops')`, the wrong moon goes `dizzy`, all moons giggle, Jupiter says "pardon". The same tune plays again. She has **3 mistakes** in total (3 bean icons); the third one ends the game.
- **Success**: every right note = that moon's burp; a full round = `sparkle`, confetti, all moons `joy`.
- Stars: **1** = fewer than 3 rounds done, **2** = 3 or 4 rounds, **3** = all 5. Safety countdown 70 s (end with the stars earned).
- **Surprise** (at the end of the game, after the last round): Jupiter cannot hold it and lets out one MEGA burp (`play('burp', 0.4)`, shake 0.8). All four moons fly off the top of the screen and fall back one by one, one lands on the girl's head. Then `finish`.

### Game 2: Geyser Sock Rescue (`geysers`, surface, controls `move`, `jump`)
Jupiter burped his sock drawer into the sky. Catch the socks by riding burp geysers.
- **6 geysers** in a ring about 16° (5.6 units) around (-25,100): a fat orange mound with a dark hole.
- Each geyser repeats a 4 s cycle: 2 s quiet, **1 s rumble** (mound wobbles, small bubbles, `squish`), **1 s blow** (column of big cream bubbles, `play('burp')`). Start offsets 0.66 s apart, so one is always nearly ready.
- Standing within 1.5 units during the blow and on the ground: `player.launch(18)` (about 7.7 high). She can steer in the air; holding jump hovers as usual.
- **11 socks** with halos, in different colours: 6 at height 3.5 straight above the geysers (easy), 5 at height 6, circling a geyser at 2.2 units radius (steer to them), 1 turn per 5 s. Grab = distance to her chest < 1.5: `play('pop', rising pitch)`, puff, the sock flies to her.
- **12th catch, the surprise**: after the 11th sock, a yellow rubber duck with a face pops up, circling high (h 6.5) above one geyser, and that geyser blows non-stop for it. Catch = `quack`.
- **Harder**: after 25 s the circling speeds up (1 turn per 3.5 s) and one grumpy little brown cloud (`grumpy` face) drifts slowly around the ring at h 4. Bumping it: `shove` her away, `squeak`, "Hey! I'm resting!" toast. Nothing is lost.
- Countdown **60 s**; ends early when the duck is caught. Score `n / 12`.
- Stars: **1** = 0 to 6, **2** = 7 to 11, **3** = all 12.
- Show a hint at start: stand on a mound and wait for the burp.

## 5. Collectibles
- Treat: **magic bean**. A fat bent capsule or squashed ball, brown `#d98148`, with a cream stripe and a tiny green sprout. Jupiter's favourite (and the reason for everything).
- Gem: **Thunder Marble**, color `#8f6ee8`.
  - Gem 0 (easy, visible): lying on the belt at (16,-105). "One marble is stuck in my belt, like a crumb."
  - Gem 1 (hidden, `reveal()`): talk to The Buckle. It sneezes (`play('sneeze')`) and the marble pops out to (24,70).
  - Gem 2 (rocket boots): floats at h 3.6 over the middle of the red swirl on the back. "Something sparkles high above the red storm. Boots!"

## 6. Characters (2)
- **The Buckle** (`Токата`): a big square yellow frame (4 boxes) with a middle pin, standing upright on the belt, grumpy eyebrows, tiny smile. Takes the job of holding up Jupiter VERY seriously. `voice 260`, color `#ffd21f`, face dot eyes.
- **Fuchko** (`Фучко`): a child-sized coral whirlwind: 4 stacked rings, wider upwards, face on the second, slowly spinning (spin the rings, not the face). Has been spinning for 300 years and is dizzy. `voice 540`, color `#e9806e`.

## 7. Text (EN / BG)
| key | EN | BG |
|---|---|---|
| name | Jupiter | Юпитер |
| buckle / fuchko | The Buckle / Whirly | Токата / Фучко |
| treat | magic bean | вълшебно бобче |
| gem | Thunder Marble | Гръмотевично топче |
| g1 title | Burp Orchestra | Оригващият оркестър |
| g1 how | Listen to the moons, then burp the same tune! Tap them or use the arrows. | Чуй луните и повтори мелодията им! Докосни ги или използвай стрелките. |
| g1 your turn | Your turn, maestro! | Твой ред е, маестро! |
| g1 listen | Shh… listen! | Шшт… слушай! |
| g1 mistake | Oops, pardon! Once more. | Опа, пардон! Още веднъж. |
| g1 prompt | Conduct | Дирижирай |
| g1 praise 1 | A small burp, a fine start! | Малко оригване, чудесно начало! |
| g1 praise 2 | What music! The neighbours woke up! | Каква музика! Съседите се събудиха! |
| g1 praise 3 | Maestro! Even Saturn is clapping! | Маестро! Чак Сатурн ръкопляска! |
| g2 title | Sock Geysers | Чорапени гейзери |
| g2 how | I burped out my socks! Stand on a mound, wait for the burp and fly! | Оригнах си чорапите! Застани на някоя могилка, изчакай оригването и литни! |
| g2 prompt | Catch socks | Лови чорапи |
| g2 duck | My ducky! Catch my ducky! | Патенцето ми! Хвани ми патенцето! |
| g2 cloud | Hey! I'm napping! | Ей! Аз тук дремя! |
| g2 praise 1 | One warm foot is better than none! | Един топъл крак е по-добре от нула! |
| g2 praise 2 | So many socks! Some even match! | Колко чорапи! Някои даже са чифт! |
| g2 praise 3 | All of them AND the duck! You fly like a burp! | Всичките И патенцето! Летиш като оригване! |
| arrival J (sad) | Ho… ho… BUUURP. Pardon me. My heart flew off, and now my burps have no music! | Хо… хо… УУУРП. Пардон! Сърцето ми отлетя и вече се оригвам без никаква мелодия! |
| arrival J | I even burped out all my socks. My toes are freezing. All of them! | Даже си оригнах чорапите. Пръстите ми мръзнат. Всичките! |
| arrival girl | Don't worry, big guy. Socks first, then heart! Or both! | Спокойно, великане. Първо чорапите, после сърцето! Или и двете! |
| restored J (joy) | My heart! BUUURP! Did you hear that? It was in tune! | Сърцето ми! УУУРП! Чу ли? Беше съвсем вярно изпято! |
| restored J | Thank you, {name}. I'd hug you, but I'd squash you. So: a gentle burp. | Благодаря ти, {name}. Бих те гушнал, но ще те сплескам. Затова: едно нежно оригване. |
| before 1 | Don't poke my belly. It's full of storms. | Не ме ръчкай по корема. Пълен е с бури. |
| before 2 | I ate one bean. Fine. One million. | Изядох едно бобче. Добре де, един милион. |
| before 3 | All the other planets fit inside me. Not that I've tried! | Всички планети се побират в мен. Не че съм пробвал! |
| after 1 | Ho-ho! My belly is singing! | Хо-хо! Коремът ми пее! |
| after 2 | Do you like my belt? It's very grey. Very fashionable. | Харесваш ли ми колана? Много е сив. Много е модерен. |
| after 3 | I have over ninety moons. I forget some of their names. | Имам над деветдесет луни. На някои им забравям имената. |
| Buckle 1 | Halt! I hold this belt. If I rest, his trousers fall down. | Стой! Аз държа колана. Ако си почина, на Юпитер ще му паднат гащите. |
| Buckle 2 (before sneeze) | Something is tickling me… A… a… APCHOO! | Нещо ме гъделичка… А… а… АПЧИХ! |
| Buckle 3 | That was in my nose. You keep it. No, really. Keep it. | Това беше в носа ми. Твое е. Не, наистина. Задръж го. |
| Buckle later | Still holding. Don't make me laugh. | Още държа. Само не ме разсмивай. |
| Fuchko 1 | I've been spinning for three hundred years! Which way is up? | Въртя се от триста години! Накъде беше нагоре? |
| Fuchko 2 | There's something shiny above the big red storm. I saw it. Twelve times. | Над голямата червена буря нещо блести. Видях го. Дванайсет пъти. |
| Fuchko after | Now I spin to the music! Wheee… oh, dizzy. | Вече се въртя в такт! Уиии… ох, свят ми се зави. |
| hint gem 0 | A marble is stuck in the belt, like a crumb. | Едно топче се е заклещило в колана като трохичка. |
| hint gem 1 | The Buckle looks like it needs to sneeze. | На Токата май много ѝ се киха. |
| hint gem 2 | Something sparkles high above the red storm. Rocket boots! | Нещо блещука високо над червената буря. Ракетни ботуши! |

## 8. Music
`bpm 92, root 48, scale 'major', lead 'buzzy' (a tuba-like oompah), drums 'march'`.
`melody: '0 . 0 . 4 - . . 5 4 2 . 0 - . . 0 . 0 . 4 - . . 5 7 4 . 2 0 - .'`, `bass: '0 3 4 0'`.
Mood: a proud, slightly silly fairground band marching on a full tummy.
