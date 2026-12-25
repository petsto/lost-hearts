# Venus: the Cloud Diva

## 1. Pitch
Venus is a glamorous diva in a fluffy cloud hairdo who sings, sighs, steams and spins backwards on purpose ("Forwards is so ordinary"). Without her heart she has turned grey and can't remember her famous perfume.
Dramatic but kind, calls the girl "darling / съкровище". `Speaker`: color `#e0679e`, `voice: 270`, `face: { lashes: true, cheeks: '#f06fa8' }`.

## 2. Look
**Palette:** apricot `#f2a65a`, light peach `#f7c08a`, cream `#fdf0d5`, rose `#f29ac0`, magenta `#c92fa0`, lilac `#b79be0`, gold `#ffd21f`, coral `#e9806e`.
**Sky:** `{ paper: '#fff1e6', scribble: '#f4a9c4', amount: 0.55 }`. **Radius 17**, plain ball.

**Paint**, in this order:
- `fill('#f2a65a')`
- cream swirl `band` lat 52..64; light peach `band` lat -38..-26
- perfume lakes, rose `blob`s: (-25, 30, r 16), (40, -125, r 13)
- lilac highlands `blob`s: (55, 75, r 15), (-45, -140, r 20)
- cream cloud patches `blob`s, wobble 0.55: (75, -30, 18), (0, 130, 14), (-70, 40, 22)
- 4 magenta lipstick kisses (two `blob`s each, r 4, squash 2, 2° apart in lat): (35, 40), (-35, -20), (10, 170), (-55, 110)

**Face:** `at: [18, 0]`, `width: 60`, big eyes, lashes, cheeks. `extra` (512×384 canvas): a lilac eyeshadow arc above each eye (eyes at x 138 and 374, y 165, arc at y 75) and a black beauty dot at (385, 290).

**Scenery** (chunky, few):
1. **Curler volcanoes** (×5): coral `cone(1.6, 2.2)` with a cream lumpy ball on top; every 3 s a small rose puff.
2. **Perfume bottle trees** (×10, `scatter`): rose or lilac lumpy-free ball, short gold `cyl` neck, magenta ball squeezer.
3. **Giant hand mirror** (×1): gold `ring(1.6, 0.25)`, pale blue disc, gold stick.
4. **Lipstick towers** (×4): gold `cyl`, slanted magenta `cyl` on top.
5. **Cloud puffs**: `kit.cloud(1.5)` in cream and rose, floating at h 6–9, slowly drifting *westwards* (backwards).

**From space:** a gold tiara on the north pole (half `ring` plus 3 `gem`s) and 6 small clouds orbiting backwards (negative angular speed) at `r * 1.35`.

## 3. Map (lat, lon)
| Thing | Position |
|---|---|
| Landing | 52, 165 |
| Face | 18, 0 |
| Game 1 perfume table (table, big bottle, mirror behind) | 20, 72 |
| Game 2 first cloud (spiral centre -8, -95) | 4, -95 |
| Fifi | 34, 135 |
| Bubu the volcano | -40, 75 |
| Gem 0 | -12, 45 |
| Gem 1 (hidden, pops from Bubu) | -40, 86 |
| Gem 2 (h 4.6) | -60, -40 |
| Trampoline pillow under gem 2 | -60, -40 |
| Giant mirror | -16, 45 (gem 0 sits behind it, away from landing) |
| Curler volcanoes | (48,-60), (-20,150), (10,-160), (-55,-90), (62,40) |

## 4. Game 1: "Eau de Venus" (stage, `perfume`, controls `['pointer']`)
**Scene:** camera (0, 4, 12) → (0, 2, 0). Huge see-through-looking bottle (lathe, pale rose) in the middle at (0, 0.5, 0). Venus's face on a big cream cloud top right. A recipe board at (0, 4.6, -0.5) (keep top 90 px clear) shows mini copies of the ingredients in order. 6 ingredients on little clouds in an arc in front, x from -4.5 to 4.5, y 1, z 2: **strawberry, flower, star, lemon, cheese, stinky green-grey sock** (all with tiny dot faces).

**Play:** tap/click the next ingredient shown. It flies in an arc into the bottle (0.45 s), the liquid rises and changes colour, the board ticks it off. Next item on the board bounces. 3 perfumes: **3, then 4, then 5** ingredients. Countdown **60 s**.
- Perfume 1: items stay put.
- Perfume 2: the clouds swap places once, visibly, before she starts.
- Perfume 3: after 4 s steam fogs the board. Tapping the board clears it for 1.5 s (free). The list **always ends with the sock**.

**Success:** `pop` rising in pitch, sparkle puff. Full recipe: `magic`, the bottle gives a "PSSSHT" of hearts (confetti), praise toast.
**Mistake:** bottle shakes, `burp`, green puff, the item bounces back out; Venus goes `dizzy` for 1 s. Progress is kept.
**Joke:** after the sock, Venus sniffs, goes `wow`, `sneeze`, then `joy`: "Magnifique!" line `sockJoke`.
**Stars:** 3 = all three perfumes with at most 1 mistake; 2 = at least two perfumes; 1 = otherwise. End 2 s after the third.
Score: `🧴 1/3`.

## Game 2: "Cloud Hop" (surface, `clouds`, controls `['move','jump']`)
**Set-up:** 10 flat fluffy clouds (`kit.cloud`, scale y 0.5, `always: true`), a winding staircase. For i = 0..9: `h = 1 + 2.5*i`, `d = 217 / (17 + h)` degrees, `θ = 60°*i`, `lat = -8 + d*cos θ`, `lon = -95 + d*sin θ`. This keeps neighbours about 3.8 units apart at every height. Teleport her to (-8 + 16, -95, heading 180) on the ground, facing cloud 0. `player.speed = 6`.

**Bounce (no platform physics needed):** keep last frame's `player.height`. When she is falling, crosses a cloud top (cloud h) and is within the catch radius horizontally (compare `player.position` with `surface.point(lat, lon, player.height)`), call `player.launch(13)` (rises about 4 units, so the next cloud is easy). Holding Space still gives the rocket-boot float. With no input she bounces on the spot, so she can rest. Space jumps from the ground onto cloud 0. A dark-rose ring glows on the next cloud.

- Catch radius: 2.0 for clouds 0–3, 1.7 for 4–6, 1.5 for 7–9.
- Clouds 6 and 8 drift sideways ±1.2 units, period 4 s.
- **Cloud 5 is sleepy** (surprise): sleepy face, `snore`, toast `snooze`, and it bounces her extra softly with a squash.
- **Safety:** if she lands on the ground after touching cloud 4 or higher, a pink steam geyser (`splash`) sends her back: teleport to cloud 4's lat/lon, `launch(24)`.
- **Top (cloud 9):** golden cloud with a mirror and crown. `fanfare`, confetti, toast `gorgeous`, finish after 1.5 s.

Bounce: `boing`, pitch `1 + i*0.07`, white puff. Fall: `squish`, `oops`, rose puff, Venus giggles. Countdown **60 s**. Score `☁️ n/10` (highest reached).
**Stars:** 3 = top within 30 s; 2 = top reached; 1 = time ran out.

## 5. Collectibles
**Treat:** peach (orange-rose ball, leaf, about 0.7). **Gem:** Rose Diamond, `#ff7fc4`, default shape.
- **Gem 0 (easy):** behind the giant mirror.
- **Gem 1 (funny):** Bubu has hiccups. `interact` "tickle" 3 times (giggle, bigger puff each time); the third shoots the gem out: `reveal()`.
- **Gem 2 (boots):** floats at h 4.6 above a pink pillow; `trigger` radius 1.6 → `launch(15)`, `boing`.

## 6. Characters
- **Venus** (the planet): see above.
- **Fifi**, a cloud poodle: 4-5 white lumpy balls, rose bow, dot eyes. `voice: 560`, color `#f29ac0`. Venus's hairdresser; takes curls very seriously.
- **Bubu**, a small coral volcano with a face, `voice: 420`, color `#e9806e`. Hiccups steam.

## 7. Text (EN / BG)
| key | EN | BG |
|---|---|---|
| name Venus | Venus | Венера |
| name Fifi | Fifi the cloud poodle | Облачната пуделка Фифи |
| name Bubu | Bubu the volcano | Вулканчето Бубу |
| treat | peach | праскова |
| gem | Rose Diamond | Розов диамант |
| title 1 | Eau de Venus | Парфюмът на Венера |
| how 1 | Tap the things in the order on the card. Make 3 perfumes! | Пипвай нещата по реда от картичката. Направи 3 парфюма! |
| praise 1.1 | It smells… interesting, darling! | Мирише… интересно, съкровище! |
| praise 1.2 | Ooh la la, what a perfume! | О-ла-ла, какъв парфюм! |
| praise 1.3 | The best nose in the whole galaxy! | Най-добрият нос в цялата галактика! |
| sockJoke | SOCK! The secret is always sock. Magnifique! | ЧОРАП! Тайната винаги е чорапът. Божествено! |
| title 2 | Cloud Hop | Скок по облаците |
| how 2 | Bounce from cloud to cloud, all the way to the top! | Подскачай от облак на облак чак до самия връх! |
| praise 2.1 | What a bouncy try! | Ама че пружинено опитване! |
| praise 2.2 | Up at the top, like a true star! | Чак горе, като истинска звезда! |
| praise 2.3 | You fly higher than my hairdo! | Летиш по-високо и от прическата ми! |
| snooze | Zzz… five more minutes… | Хър-р… още пет минутки… |
| gorgeous | GORGEOUS! | РАЗКОШ! |
| arrival 1 (Venus, sad) | Darling, don't look! My heart flew away and now I'm GREY. Grey is so last year! | Съкровище, не ме гледай! Сърцето ми отлетя и сега съм СИВА. Сивото е ужасно демоде! |
| arrival 2 (Girl) | You're still pretty. A bit like a dust bunny. | Още си хубава. Малко като валмо прах. |
| arrival 3 (Venus, wow) | A DUST BUNNY?! Quick, find my heart! Mix my perfume, climb my clouds! | ВАЛМО?! Бързо, намери сърцето ми! Забъркай ми парфюма, изкачи облаците ми! |
| restored 1 (Venus, joy) | Pink! Peach! Sparkle! I am FABULOUS again! Kisses, {name}! Mwah! | Розово! Праскова! Блясък! Пак съм РАЗКОШНА! Целувки, {name}! Мляс! |
| restored 2 (Fifi, joy) | And her curls are bouncing again. I may cry. | И къдриците ѝ пак подскачат. Ще се разплача. |
| before 1 | I spin backwards. It's fashion. You wouldn't understand. | Въртя се наобратно. Модерно е. Няма как да го разбереш. |
| before 2 | Is that a wrinkle? Oh no, it's a crater. Phew. No, not phew! | Това бръчка ли е? А, кратер. Уф. Не, никакво „уф“! |
| before 3 | I'm so hot. The hottest planet! And not one ice cream. | Толкова ми е горещо! Най-горещата планета! И никакъв сладолед. |
| after 1 | Here the Sun comes up in the west. I like to surprise it. | Тук Слънцето изгрява от запад. Обичам да го изненадвам. |
| after 2 | My day is longer than my year. Plenty of time to do my lashes. | Денят ми е по-дълъг от годината. Има време за миглите. |
| after 3 | Autograph? Of course! …Oh, you didn't ask. Have one anyway. | Автограф? Разбира се! …А, не поиска. Ето ти един все пак. |
| Fifi 1 | One thousand and two curls. I counted. Twice. Don't sneeze. | Хиляда и две къдрици. Броих ги. Два пъти. Само не кихай! |
| Fifi 2 (after) | Your braids! So long! May I fluff them? Just a tiny bit? | Какви плитки! Може ли да ги бухна? Само мъничко! |
| Bubu 1 | Hic! I swallowed something sparkly. Hic! Tickle me! | Хлъц! Глътнах нещо лъскаво. Хлъц! Погъделичкай ме! |
| tickle prompt | Tickle | Гъделичкай |
| Bubu 2 (gem out) | HIC-BOOM! Oh, much better. Pardon me. | ХЛЪЦ-БУМ! Ох, много по-добре. Извинявай. |
| hint 0 | Venus never stays far from her mirror. Look behind it! | Венера не се дели от огледалото си. Надникни отзад! |
| hint 1 | Someone down south has sparkly hiccups. | Някой на юг хълца много лъскаво. |
| hint 2 | A pink pillow, a big bounce, and look up! | Розова възглавничка, голям скок и поглед нагоре! |

## 8. Music
`{ bpm: 96, root: 58, scale: 'lydian', lead: 'flute', drums: 'bouncy', melody: '4 - 3 4 7 - . . 6 4 3 - 1 . . . 2 3 4 - 8 7 4 - 3 . 1 3 0 - . .', bass: '0 1 0 4' }`
Mood: a lazy, swaying cabaret, a diva humming in her bath.
