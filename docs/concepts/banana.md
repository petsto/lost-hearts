# Banana Planet (`banana`)

## 1. Pitch
Banana is a bendy joker who laughs at his own jokes before he gets to the end, and now he has lost his heart *and* a cheeky monkey has run off with his polka-dot pants.
She stacks a wobbly tower of silly things to cheer him up, then chases the monkey over slippery peels.

Personality: loud, happy, a bit shy without pants. Planet speaker: `voice: 270`, `color: '#c92fa0'`, `face: { eyes: 'dot' }`.

## 2. Look
**Palette:** banana yellow `#ffd93b`, deep yellow `#f5bd1f`, cream `#fff0a8`, magenta `#c92fa0`, stalk brown `#a4622f`, leaf `#7fb93e`, monkey brown `#d98148`, coral `#e9806e`, white `#ffffff`.
**Sky:** `{ paper: '#fff8e6', scribble: '#f7b9df', amount: 0.4 }`
**Shape:** `radius: 10`, `shape: () => bananaWorld(10)`.

**Paint** (in this order):
1. `fill('#ffd93b')`.
2. Cream belly: `blob` lat 0, lon 90, r 45, squash 0.6, `line: false`.
3. Four long magenta lines, as in the drawing. Use `p.custom` (not `path`, which bends off course on long runs): colour magenta where `Math.abs(lat) < 68` and `Math.abs(Math.abs(lon) - L) < 2.5`, for `L = 48` and `L = 132`.
4. Magenta tips: `band` from 70 to 90 and from -90 to -70, `wobble: 0.3`.
5. A few brown freckles, `blob` r 4-5: (35,-95), (-25,-140), (-55,35), (55,150).

**Face:** `{ at: [10, 0], width: 50, eyes: 'dot' }`. Small dot eyes and a tiny smile, no lashes.

**Scenery** (all chunky):
- **Bunch palms** (6): `tree({ style: 'palm', h: 3.5 })` plus 3 small curved yellow `tube`s (taper 0.5) hung under the leaves. `solid: 0.35`.
- **Floppy peels** (8, flat, decorative): 3 yellow tapered `tube`s spreading from one point, small brown `cyl` nub.
- **Washing line** (landmark): two brown `cyl` posts, a thin `tube` rope, 3 socks (two yellow/magenta `capsule`s in an L) and one empty peg with a tiny brown paw print under it.
- **Giant peel trampoline** (landmark): a yellow `lathe` dish 3 units wide with 4 flopped `tube` flaps. `trigger` radius 1.4 → `player.launch(16)`, `boing`.
- **Tip stalk:** a fat brown `cyl` (h 2.5) at lat 88.
- Scatter 30 flowers in magenta, white and coral.

**From space (`spaceExtras`):** 3 baby bananas with halos orbiting slowly at `r * 1.6`, and one white pair of magenta-dotted pants (box + two cylinders) tumbling after them.

## 3. Map (lat, lon)
| Thing | Position |
|---|---|
| Landing | (-12, 40) |
| Planet face | (10, 0) |
| Game 1, tower | (40, 35) |
| Game 2, chase | (-45, -60) |
| Inspector Worm | (15, 58) |
| Monkey Bobo (sitting on a peel) | (-38, -45) |
| Washing line | (-50, 85) |
| Peel trampoline | (50, -60) |
| Gem 0 | (60, 105) |
| Gem 1 (hidden) | (22, 72) |
| Gem 2 | (-84, 0), `h: 3.2` |

Along the banana, one degree of lat is a long step (about 0.35 units, the whole banana is about 50 long). Around the middle, lon is half that. Check object spacing by eye.

## 4. Games

### Game 1: `tower`, "The Silly Tower" (stage, one button)
**Idea:** Banana wants to be tall enough to tell his joke to a cloud. A smiling cloud waits at the top.

**Rules:** An item hangs from a balloon and swings: `x = sin(phase) * 4`. Press `go` (Space/E/touch button) to drop it. It falls at 12 units/s onto the top of the stack. `controls`: the single action hint.
- `d` = its x minus the top item's x. The base is a yellow crate at x = 0, width 3.
- **Perfect:** `|d| <= 0.3`. It snaps to centre, confetti, `star`, floating word via `toast`.
- **Stays:** `|d| <= 0.55 * (width of the item below)`. It sits where it landed, `thud` + `squish`, small puff.
- **Miss:** further out. It bounces off, spins off screen with `boing`, then `giggle`. The tower is untouched and the next item arrives.

**10 items in order** (width): banana crate 2.6, cushion 2.4, cake 2.2, bathtub 2.4, rubber duck 1.8, armchair 2.0, snoring cat 1.9, teapot 1.7, fridge 1.7, tiny cherry 1.4. Each is 2-4 kit shapes, 0.8 high.

**Harder:** phase speed starts at 1.8 rad/s and gains 0.15 per item (about 3.15 for the last). The camera rises with the tower. The tower sways (only for looks) by `sum of |d| * 0.04` rad. It never falls.
**Time:** `countdown(60)`; an item not dropped after 5 s drops by itself. The game ends after 10 items or at 0.
**Score:** `🍌 7 / 10`.
**Stars:** 3 = at least 9 stayed **and** at least 3 perfect. 2 = at least 6 stayed. 1 = otherwise.
**Surprise:** the snoring cat (item 7) says `snore` while it swings; on landing it opens one eye, `honk`s and goes back to sleep. At the end the cloud hears the joke, giggles and rains confetti.

### Game 2: `monkey`, "Stop That Monkey!" (surface)
**Idea:** Bobo wears Banana's polka-dot pants on his head. Catch him 3 times. Hide the sitting Bobo while the game runs.

**Controls:** stick to run, jump to hop over peels (`['move', 'jump']`).
**Monkey movement:** he runs between these points, always choosing the one farthest from her among the 4 nearest to him (not the one he just left):
(-45,-60), (-20,-110), (10,-65), (35,-120), (48,-30), (25,30), (0,85), (-30,70), (-55,10), (-20,-25).
**Speed:** round 1: 5.0, round 2: 5.8, round 3: 6.6 (hers is 7). Every 4 s he stops for 1.2 s to giggle and wiggle. This is the moment to grab him.
**Peels:** he drops one every 2.6 s / 2.1 s / 1.7 s by round, at most 8 on the ground (reuse the oldest). Each is a flat yellow 3-flap peel with `always: true`.
**Slipping:** touching a peel within 0.8 while `onGround`: `slide`, `player.shove(forward, 10)`, she spins round once, `enabled = false` for 0.8 s. Bobo giggles. The peel vanishes.
**Catch:** within 1.4 units: `squeak`, confetti, `+1`. He hops away (10 units up and over to the farthest point) and gets 1.5 s head start.
**Time:** `countdown(60)`. **Score:** `🐒 2 / 3`.
**Stars:** 3 = 3 catches within 45 s. 2 = 2 catches, or 3 catches later. 1 = otherwise.
**Surprise:** on the third catch Bobo slips on **his own** peel, the pants fly high and land on Banana's nose (`boing`, `giggle`), then `finish` after 2 s.

## 5. Treat and gems
**Treat:** baby banana / бананче. Curved yellow `tube` about 0.7 long, magenta `ball` at each end.
**Gem:** Giggle Topaz / Кикотещ топаз, `color: '#ffa81f'` (default gem shape). It plays `giggle` when picked up.
- **Gem 0 (easy):** visible, on the inside of the curve towards the top.
- **Gem 1 (riddle):** hidden. Talk to Inspector Worm, who asks his riddle with `ask()` and 2 answers. Either answer ends with `gem.reveal()`.
- **Gem 2 (rocket boots):** floats above the very bottom tip. Jump and hover.

## 6. Characters
- **Banana** (the planet). Laughs first, tells the joke second.
- **Inspector Worm** (`voice: 440`, `color: '#7fb93e'`): 4 green balls in a rising row, face on the front ball, tiny black cylinder hat, a yellow ruler. Very serious Official Measurer of Bendiness.
- **Monkey Bobo** (`voice: 540`, `color: '#d98148'`): brown ball head with cream muzzle and two round ears, capsule body, long curly `tube` tail, white pants with magenta dots on his head.

## 7. Text
| Key | EN | BG |
|---|---|---|
| planet name | Banana | Банан |
| worm name | Inspector Worm | Инспектор Червей |
| monkey name | Bobo the monkey | Маймунчето Бобо |
| treat | baby banana | бананче |
| gem | Giggle Topaz | Кикотещ топаз |
| game 1 title | The Silly Tower | Щурата кула |
| game 1 how | Press to drop! Stack the silly things as straight as you can. | Натисни, за да пуснеш! Нареди щуротиите възможно най-равно. |
| game 1 praise 1 | A very wiggly tower. I love it! | Много клатеща се кула. Обожавам я! |
| game 1 praise 2 | So tall! I can almost see my own back! | Колко високо! Почти си виждам гърба! |
| game 1 praise 3 | Tower Queen! The cloud fell off laughing! | Кралица на кулите! Облакът падна от смях! |
| game 1 toast perfect | Spot on! | Право в десятката! |
| game 1 toast miss | Bye-bye, teapot… or whatever that was! | Чао-чао! Полетя си нанякъде! |
| game 2 title | Stop That Monkey! | Дръж маймуната! |
| game 2 how | Catch Bobo 3 times. Jump over the slippery peels! | Хвани Бобо 3 пъти. Прескачай хлъзгавите кори! |
| game 2 praise 1 | You slipped with great style! | Подхлъзна се с голям стил! |
| game 2 praise 2 | Bobo is huffing and puffing. Nice! | Бобо вече пухти. Браво! |
| game 2 praise 3 | Faster than a monkey! My pants are saved! | По-бърза от маймуна! Гащите ми са спасени! |
| game 2 toast slip | Wheee-oops! | Ууууу-пс! |
| game 2 toast catch | Gotcha! | Пипнах те! |
| arrival 1 (Banana, sad) | Knock knock! Who's there? Not my heart. It left. And that's not even funny! | Чук-чук! Кой е? Не е сърцето ми. То отлетя. И изобщо не е смешно! |
| arrival 2 (Bobo) | Hee-hee! I found some pants. They make a lovely hat! | Хи-хи! Намерих едни гащи. Страхотна шапка стават! |
| arrival 3 (Banana, sad) | A banana with no pants is just… lunch! Help me, please! | Банан без гащи си е направо… закуска! Помогни ми! |
| arrival 4 (girl) | Don't worry. I'll get your heart and your pants! | Спокойно. Ще ти върна и сърцето, и гащите! |
| restored 1 (Banana, joy) | My heart! My giggles! Ha! I haven't even told the joke yet! | Сърцето ми! Смехът ми! Ха! Още не съм казал вица, а вече се кикотя! |
| restored 2 (Banana, joy) | {name}, you're the best. I'd give you a hug, but I only bend one way. | {name}, върхът си! Бих те прегърнал, ама се огъвам само на една страна. |
| before 1 | I feel flat. Bananas should never feel flat. | Чувствам се като бананово пюре. |
| before 2 | What's yellow and sad? …Me. That was the whole joke. | Кое е жълто и тъжно? …Аз. Това беше целият виц. |
| before 3 | It's breezy without pants. | Малко ми духа без гащи. |
| after 1 | Why am I curved? Because straight is boring! HA! | Защо съм крив? Защото правите банани са скучни! ХА! |
| after 2 | I'm so happy I could split! | Толкова съм щастлив, че ще се обеля от кеф! |
| after 3 | Want to hear a joke? Ha ha ha! …I forgot it. | Искаш ли виц? Ха-ха-ха! …Забравих го. |
| worm riddle | Official riddle! Why did the banana go to the doctor? | Служебна гатанка! Защо бананът не ходи на плаж? |
| answer A | He wasn't peeling well. | Защото веднага се обелва. |
| answer B | He had a tummy monkey. | Защото се срамува от банския. |
| worm after A | Correct! Most serious. Take this shiny evidence. | Вярно! Напълно сериозно. Вземи това лъскаво доказателство. |
| worm after B | Wrong, but beautifully wrong. The prize is yours. | Грешно, но прекрасно грешно. Наградата е твоя. |
| worm later | I measured him today. Still bent. Very, very bent. | Измерих го днес. Още е крив. Много, много крив. |
| monkey before | Pants? What pants? This is my fancy hat. | Гащи ли? Какви гащи? Това ми е официалната шапка. |
| monkey after | I wear a sock now. Much more stylish. | Вече нося чорап. Много по-модерно е. |
| trampoline toast | BOING! | ДЗЪН! |
| hint gem 0 | Look inside my bend, up towards my top. | Погледни в сгъвката ми, нагоре към върха. |
| hint gem 1 | A very serious worm knows a riddle. | Един много сериозен червей знае гатанка. |
| hint gem 2 | Something giggles under my bottom tip. Rocket boots! | Нещо се киска под долния ми край. Ракетни ботуши! |

## 8. Music
`{ bpm: 116, root: 62, scale: 'major', lead: 'wobble', drums: 'bouncy', melody: '0 2 4 . 5 4 2 . 4 . 7 . 4 - . . 3 5 7 . 8 7 5 . 4 2 1 . 0 - . .', bass: '0 3 4 0' }`
Mood: a bouncy circus stroll with rubbery, giggly notes.
