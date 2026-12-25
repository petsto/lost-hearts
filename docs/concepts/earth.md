# Earth (`earth`): concept

## 1. Pitch
Earth is a kind, very ticklish planet who lost her heart in the Sun's sneeze: now she is grey, her animals ran away and her continents came loose. Bring the animals home and put Earth back together.
Voice: warm and giggly, `voice: 190`, lashes. She calls everyone "sweetie" / „миличка“.

## 2. Look (copy the star of the drawing)
**Palette:** sea `#3f94d6`, green `#7fb93e`, brown `#d98148`, white `#fdf6e6`, pale sea `#8fcbee`, cheeks `#f59ab0`, apple `#e2453a`, sunny `#ffd21f`, magenta `#c92fa0`.
**Sky:** paper `#fdf9f0`, scribble `#a9d3ef`, amount 0.45. **Radius 17**, plain ball (1° ≈ 0.3 units).
**Face:** `at: [14, 0]`, `width: 56`, big scribbled eyes, lashes, cheeks. The core puts the heart below it (about lat -21), on the big green "tummy", as in the drawing. Do not paint a heart.

**Paint**, in this order, `[lat, lon]`, straight angular edges (`wobble` 0.2):
- fill sea.
- Top bow (green): [58,-50] [52,-32] [62,-8] [60,18] [48,10] [37,-3] [36,-20] [42,-32] [44,-55]
- Right (green): [64,55] [50,75] [30,80] [12,80] [10,45] [29,44] [31,23] [47,30]
- Left, with the zig-zag notch (green): [19,-80] [19,-34] [6,-46] [5,-20] [-12,-32] [-23,-50] [-14,-75] [-1,-85]
- Big tummy (green): [-16,-32] [-11,2] [3,5] [11,14] [6,36] [-9,26] [-21,26] [-29,36] [-34,14] [-44,14] [-45,-52]
- Bottom (green): [-46,-52] [-44,14] [-34,14] [-27,61] [-50,74] [-71,60] [-80,-25] [-59,-55]
- Brown rim patch: blob lat 50, lon -78, r 15.
- The plaster (Earth's boo-boo): two brown `path`s, width 6: [42,-40]→[36,-16] and [33,-38]→[43,-22].
- Back side green blobs: (10, 165, r 28), (-35, -135, r 22), (45, 130, r 16).
- Pond: pale-sea blob (2, 120, r 8). South cap: white blob (-88, 0, r 17).

**Scenery** (few, chunky):
1. **Apple trees:** round `kit.tree` with 3 red balls in the crown (12), plus 8 pines and 30 flowers.
2. **The Home Pen:** ring of stubby white fence posts, radius 3.5, wide gap, round brown mat inside, small sign with a heart. At the herd game spot.
3. **Little house:** yellow box, 4-sided magenta cone roof, round blue window, at [38,100].
4. **Sock line:** two sticks, a sagging string, 4 odd socks (bent tubes, `sway`), at [-25,-95].
5. **Giant crayons:** 3 tall cylinders with cone tips (blue, green, brown) leaning at [20,160], "somebody left them after colouring Earth".

**From space:** 4 small clouds and a little sleeping Moon (cream ball, radius 0.16r, `sleepy` face) slowly orbiting at 1.5r.

## 3. Map
| Thing | lat, lon |
|---|---|
| Landing | 52, 35 |
| Planet face | 14, 0 |
| Game 1 `herd` (pen) | 20, 95 |
| Game 2 `puzzle` | 25, -75 |
| Gosho the snail | 0, 55 |
| Auntie Cluck | 30, 105 |
| Gem 0 (Gosho) | 4, 62, hidden |
| Gem 1 (rocket boots) | -40, -120, h 3.2 |
| Gem 2 (easy) | -84, 0 |

## 4. Games

### Game 1: `herd`, surface, controls `['move','jump']`
**Goal:** get 6 runaways into the pen.
**Animals:** 5 at the start: 2 puffy sheep (cloud body, dark head, 4 stick legs), 2 round chickens, 1 tiny pink pig wearing one sock (Pesho, below, is the 6th). Each about 1 unit, `always: true`, with a face. They start 6-10 units from the pen.
**Rules:** an animal wanders at 0.8 u/s. When she is within 4.5 units it trots directly away from her at 4.2 u/s (she walks 7), with a surprised face. So she walks round behind it. Within 4 units of the pen centre the pen "calls" it: it hops in with a happy arc and stays. No animal may get more than 13 units from the pen; at the edge it turns back. No solids on animals.
**Jump:** landing makes a "stomp": animals within 7 units hop 2 units away from her. Handy, not required.
**HUD:** `0 / 6`, countdown 60.
**Harder:** after each arrival the remaining ones trot 0.2 u/s faster; chickens zig-zag.
**Surprise:** after the 5th is home, Pesho (Gosho's cousin) appears 5 units from the pen "running away" at 0.2 u/s. He does not flee: touch him, she carries him above her head (`player.carry`) into the pen. He is number 6.
**Stars:** all 6 in under 35 s = 3; all 6 later, or 4-5 at time-up = 2; otherwise 1.
**Success:** `squeak` for sheep, `quack` for chickens and pig, confetti, counter up. **Mistake** (animal bumps the 13-unit edge or she runs straight through one): `boing`, feathers/fluff puff, it pulls a silly face. Nothing is lost.

### Game 2: `puzzle`, stage, controls `['pointer']`
**Scene:** Earth as a big flat blue disc (radius 3.6) with face, facing the camera, centre (0,-0.5,0); sky paper `#2f3f77`, scribble `#6f7fd0`. Move the camera back far enough for the disc plus side space on narrow screens.
**Pieces:** 5 green `cutout`s, the drawing's continents (x,y in disc units, before the -0.5 shift):
- Bow: (-1.6,3.2) (-1,2.9) (-.2,3.2) (.55,3.2) (.45,2.7) (-.13,2.16) (-.7,2.1) (-1.75,2.5)
- Right: (1.46,3.29) (2.3,2.79) (3.06,1.78) (3.43,.74) (2.5,.61) (2.3,1.74) (1.3,1.87) (1.26,2.62)
- Left: (-3.39,1.2) (-1.88,1.16) (-2.55,.36) (-1.26,.32) (-1.88,-.73) (-2.5,-1.4) (-3.22,-.85) (-3.47,-.06)
- Tummy: (-1.88,-.98) (.13,-.69) (.33,.19) (.88,.69) (2.13,.4) (1.55,-.56) (1.5,-1.31) (1.88,-1.73) (.71,-2.03) (.63,-2.49) (-2.05,-2.57)
- Bottom: (-2.05,-2.57) (.63,-2.49) (.71,-2.03) (2.81,-1.65) (2.25,-2.75) (1,-3.4) (-.4,-3.55) (-1.5,-3.1)

**Rules:** pieces float around the disc, bobbing. Drag one onto its pale-blue outline; released within 1 unit of its place, it snaps. No rotating. Keyboard: arrows move a crayon hand, Space grabs/drops.
**Round 1:** 5 pieces with outlines. **Round 2:** Earth sneezes (`sneeze`, shake), Bow, Left and Right fly off again; **no outlines**, and the disc rocks gently ±8° (snap targets rock too).
**Surprise:** in round 2 a smelly green sock also floats by, looking suspiciously like a continent. Dropping it on Earth: she goes `silly`, says the sock line, flings it away. Funny, costs nothing in stars.
**Countdown 65.** HUD: pieces placed `0 / 8`.
**Stars:** both rounds in under 40 s with at most 2 wrong drops = 3; both rounds finished, or 6+ placed = 2; otherwise 1.
**Success:** `pop` (pitch rising), green puff, face `joy` briefly. **Mistake:** `giggle`, piece bounces back, face `silly`.

## 5. Treat and gems
**Treat:** apple (from `example-world.ts`). **Gem:** Raindrop Pearl, `#58c4e6`.
- Gem 0: hidden; talking to Gosho reveals it.
- Gem 1: floats high in the south; hover with rocket boots.
- Gem 2: sits on the white bottom of Earth; just walk there.

## 6. Characters
- **Gosho the snail** (keep the example's model, voice 480, `dot` eyes): everything takes him nine years; he thinks he is terribly fast.
- **Auntie Cluck** (white ball hen, red comb, orange beak, voice 420): runs the pen, counts her animals and always gets it wrong.

## 7. Text
| EN | BG |
|---|---|
| **Names** Earth / Gosho the snail / Auntie Cluck / Pesho | Земята / Охлювът Гошо / Леля Кудкуда / Пешо |
| apple / Raindrop Pearl | ябълка / Дъждовна перла |
| **Arrival (Earth, sad):** Oh… hello, sweetie. A giant sneeze took my heart. Now I'm all grey and wobbly. | О… здравей, миличка. Една огромна кихавица ми отнесе сърцето. Сега съм сива и клатушкава. |
| **(Earth):** My animals ran off and my pieces came loose. Even my tummy! | Животинките ми избягаха, а парченцата ми се разхлабиха. Дори коремчето! |
| **(Girl):** Don't cry, you'll make a new ocean! I'll help you. | Не плачи, ще направиш още един океан! Аз ще ти помогна. |
| **Restored 1 (joy):** My heart! Hee hee, it tickles! | Сърчицето ми! Хи-хи, гъделичка! |
| **Restored 2:** Thank you, {name}. Now I feel like home again. | Благодаря ти, {name}. Пак се чувствам като у дома. |
| **Before 1:** Careful, you're standing on my nose. | Внимавай, стъпила си ми на носа. |
| **Before 2:** I spin all day and I don't even feel dizzy. Just sad. | Въртя се по цял ден и даже не ми се вие свят. Само ми е тъжно. |
| **Before 3:** I have a plaster. A very brave plaster. | Имам си лепенка. Много смела лепенка. |
| **After 1:** Whee! Spinning is fun again! | Уиии! Въртенето пак е забавно! |
| **After 2:** Tickle my tummy. No, don't! Yes, do! | Погъделичкай ме по коремчето. Не, недей! Добре де, давай! |
| **After 3:** I have lots of water, but I still can't find the soap. | Толкова много вода имам, а сапунът пак го няма. |
| **G1 title:** Everybody Home! | Всички вкъщи! |
| **G1 how:** Walk behind the runaways and shoo them into the pen. | Мини зад беглеците и ги подкарай към кошарата. |
| **G1 hint:** They run away from you. Get behind them! | Бягат от теб. Заобиколи ги отзад! |
| **Pesho appears:** I'm running away! Catch me if you can! | Аз бягам! Хвани ме, ако можеш! |
| **All home:** Everybody's home! | Всички са си вкъщи! |
| **G1 praise 1:** The pig says thank you. I think. | Прасенцето казва „благодаря“. Поне така мисля. |
| **G1 praise 2:** What a brilliant shepherd! | Страхотна пастирка си! |
| **G1 praise 3:** Even the chickens listened to you. A miracle! | Дори кокошките те послушаха. Истинско чудо! |
| **G2 title:** Earth Puzzle | Земен пъзел |
| **G2 how:** Drag the green pieces back where they belong. | Завлачи зелените парчета обратно по местата им. |
| **Round 2:** A-a-a-CHOO! Oh no, not again! | А-а-апчих! Опа, пак ли! |
| **Sock joke:** That's not a continent! That's Dad's sock! | Това не е континент! Това е чорапът на татко! |
| **G2 praise 1:** A bit crooked, but cosy! | Малко накриво, но пък уютно! |
| **G2 praise 2:** I'm in one piece again! | Пак съм си цяла! |
| **G2 praise 3:** Perfect! I've never looked so pretty. | Съвършено! Никога не съм била толкова хубава. |
| **Gosho (reveals gem):** I found a pearl. I carried it here very fast. Only nine years! | Намерих перла. Донесох я супер бързо. Само за девет години! |
| **Gosho again:** Can't talk. I'm in a hurry. See you next spring. | Нямам време, бързам. Ще се видим напролет. |
| **Cluck 1:** One, two, three, seven, banana… Where did I get to? | Едно, две, три, седем, банан… Докъде бях стигнала? |
| **Cluck 2:** My pig wears one sock. He says the other foot isn't cold. | Прасенцето ми носи един чорап. Другото краче не му било студено. |
| **Cluck, restored:** All here! Seventeen of six! | Всички са тук! Седемнайсет от шест! |
| **Hint 0:** Snails know secrets. Slowly. | Охлювите знаят тайни. Ама бавничко. |
| **Hint 1:** A pearl floats high in the south. Rocket boots! | Една перла се носи високо на юг. Включи ракетните ботуши! |
| **Hint 2:** Look at Earth's chilly white bottom. Brrr! | Надникни най-долу, където е бяло. Бррр, дупето на Земята! |

## 8. Music
`bpm 104`, `root 60`, `major`, lead `toybox`, drums `soft`, mood: sunny nursery walk. Melody `0 . 2 4 . 2 4 . 5 . 4 2 - . . . 1 . 3 5 . 3 5 . 4 . 2 0 - . . .`, bass `0 3 4 0`.
