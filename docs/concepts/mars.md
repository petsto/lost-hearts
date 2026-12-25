# Mars (`mars`): "Come In, I Dusted!"

## 1. Pitch
Mars is a shy, dusty planet who has waited so long for visitors that it buried its WELCOME sign out of embarrassment. Now she has come, and Mars blushes, stammers, and offers everyone sand tea.
**Personality:** whispers, apologises, gets excited then hides. **Voice:** 210 Hz.

## 2. Look
**Palette:** coral `#e9806e` (base), deep coral `#cf5f55`, peach `#f4ad8f`, brown `#d98148`, pale pink `#fbd3c4`, magenta `#c92fa0`, sun yellow `#ffd21f`, Martian green `#9ccf4a`.
**Sky:** paper `#fdf0ea`, scribble `#f2b3a6`, amount 0.45.
**Radius** 16, plain ball (no shape).
**Face:** `{ eyes:'big', lashes:true, cheeks:'#ff6f91' }`, at [10, 0], width 58. Mood `sad` before, `joy` after.

**Paint** (fill coral):
- Blobs [lat, lon, r]: deep coral [-30, 30, 22], [40, 120, 18], [-10, -140, 25]; peach [30, -70, 20], [-50, -60, 16], [5, 100, 14]; brown craters [-20, 40, 9], [55, -120, 8], [-5, 165, 7].
- Pale pink cap: [90, 0, 20] and [-90, 0, 14].
- Zigzag "mountains" from the drawing, `p.path`, brown, width 2: [-22,-30] [-14,-24] [-24,-18] [-14,-12] [-22,-6]; same shape again at [-22,10]→[-22,34].

**Scenery** (keep clear of face, landing and games):
1. **Zigzag mountains:** 8 clusters of 3 `kit.cone` (h 1.2-2.6, 5 sides), brown, pale pink tip cone on top.
2. **Tall Tilda**, a huge volcano at [-45, 150]: cone r 2.8, h 3.2, a deep-coral ring at the top with 3 pink cotton-ball puffs.
3. **Pebble piles:** ~40 `kit.rock` r 0.25-0.7, peach and deep coral.
4. **Antenna bushes:** 14 thin tubes with a yellow or magenta ball on top, swaying.
5. **Tea table** at [38, 35]: flat cylinder, lathe teapot, 6 tiny cups, a sign (sticker) with a heart. Nobody has used it. Ever.

**From space:** two potato moons (`kit.rock`, r*0.14 and r*0.1, brown) with dot faces, slowly orbiting.

## 3. Map [lat, lon]
| thing | at |
|---|---|
| landing | [55, 0] |
| planet face | [10, 0] |
| game `dig` | [20, 70] |
| game `hide` | [15, -100] |
| rover Bibo | [42, 45] |
| Granny Zuzu | [0, -55] |
| gem 0 | [-20, 40] (in the crater) |
| gem 1 | [40, 48] (hidden, next to Bibo) |
| gem 2 | [-45, 150], h 4.3 (above Tilda) |

## 4. Games

### `dig`: "The Sandy Surprise" (stage, pointer scratching)
**Scene:** camera looks steeply down at a 12 × 7 sandbox with a brown rim; a shy face peeks over the far edge.
**Sand:** 24 × 14 flat tiles (`kit.many`), each with depth 1→0; a tile shrinks and sinks as depth drops. Brush radius 0.9; a tile loses 0.5 depth per unit of brush travel, so she must scrub.
**Buried (6):** striped sock, rubber duck, teapot, lost boot, spoon, and always last the **WELCOME sign**. Each is about 1.4 wide, random non-overlapping places (the sign is whichever she uncovers sixth: swap the model). Found when 75% of its tiles are below 0.15: it pops up, spins, lands on a shelf at the back.
**Controls:** drag with mouse/finger; keyboard: arrows move the brush, holding still does nothing.
**Help:** every 6 s a sparkle above one unfound item.
**Harder:** from 20 s, every 10 s a gust (`whoosh`, 1 s warning streaks) refills +0.5 depth in one third of the box, unfound areas only.
**Joke:** one sleeping worm nose sticks out. Brush it and it sneezes (`sneeze`, shake, a 2-radius circle refills).
**Sounds:** scrub `slide` (throttled), find `gem` + confetti.
**Time** 50 s. Score "n / 6". **Stars:** 1 = taking part; 2 = 4 found; 3 = all 6.

### `hide`: "Peek-a-Martian" (surface, hide and seek)
**Martians:** green ball body 0.9 tall, two antennae with yellow balls, dot eyes, tiny magenta boots. 8 in all; `always: true`.
**Hiding:** 7 chosen with `a.rng` from 12 spots within 45° of [15, -100] (never nearer the face than lon -55): behind rocks, inside craters, under teacups. Only antennae stick out.
**Rules:** walk within 1.6 units to find one: it jumps, squeaks, then waddles to the start and lines up. Every 4 s a hidden one giggles (`giggle`) and bounces its antennae.
**Harder:** after the 4th find, the remaining ones scurry once to new spots, visibly (walk speed 4).
**Mistake/joke:** 3 fake antennae are a sock on a stick: `oops`, puff, toast.
**Surprise:** after 7, the 8th is **on her head** (`a.player.carry`). Toast the hint; one jump shakes it off (`boing`), and it counts.
**Time** 60 s. Score "n / 8". **Stars:** 3 = all 8 within 45 s; 2 = 5 or more; 1 otherwise.

## 5. Collectibles
**Treat:** space strawberry: lumpy red-pink cone point down, green star leaf, 3 yellow dots.
**Gem:** Blush Crystal, `#ff6fa5`, `kit.gem`.
0. Lies glinting in the southern crater. Easy.
1. Talk to Bibo: he counts her, sneezes, and `reveal()`s it.
2. Floats above Tall Tilda: jump with rocket boots.

## 6. Characters
- **Bibo the rover** (voice 500): peach box, 6 black wheels, neck with two big eyes. Has counted visitors for 1000 years. Total: zero.
- **Granny Zuzu** (voice 430): big Martian, magenta shawl, round glasses (two rings), knits socks for antennae. Lines only, no task.

## 7. Text (EN / BG)
| key | EN | BG |
|---|---|---|
| name/treat | space strawberry | космическа ягода |
| gem | Blush Crystal | Срамежлив кристал |
| mars speaker | Mars | Марс |
| bibo | Bibo the rover | Роувърът Бибо |
| zuzu | Granny Zuzu | Баба Зузу |
| dig title | The Sandy Surprise | Пясъчна изненада |
| dig how | Brush the sand away and find 6 lost things. Don't tickle the worm! | Изчеткай пясъка и намери 6 изгубени неща. Не гъделичкай червея! |
| dig praise 1 | Nice scratching! | Браво, хубаво ровене! |
| dig praise 2 | You dig like a space mole! | Копаеш като космическа къртица! |
| dig praise 3 | Everything found! Even my sign! | Всичко намери! Даже табелата ми! |
| hide title | Peek-a-Martian | Марсианска криеница |
| hide how | Little Martians are hiding. Look for antennae and listen for giggles! | Малки марсианчета се крият. Търси антенки и слушай за кикот! |
| hide praise 1 | They loved playing with you! | Много им хареса да играят с теб! |
| hide praise 2 | Sharp eyes, explorer! | Орлови очи имаш! |
| hide praise 3 | No antenna can hide from you! | От теб и антенка не може да се скрие! |
| sock decoy | That was a sock. A very good hider. | Това беше чорап. Много добре се крие. |
| on head | Something is giggling VERY close… Jump! | Нещо се кикоти МНОГО близо… Подскочи! |
| worm | AH-CHOO! Sorry, I was napping. | АП-ЧИХ! Извинявай, бях задрямал. |
| sign (on model) | WELCOME! | ЗАПОВЯДАЙ! |
| arrival 1 (Mars) | Oh! A visitor?! Wait… I'm all grey. And my heart flew away. Don't look! | Ох! Гост?! Чакай… цялата ми боя я няма. И сърцето ми отлетя. Не гледай! |
| arrival 2 (girl) | I like you grey too. But I'll find your heart! | И сив пак си ми симпатичен. Но ще ти намеря сърцето! |
| restored 1 (Mars) | My heart is back! I'm pink! Or am I just blushing? | Сърцето ми се върна! Пак съм розов! Или просто се изчервих? |
| restored 2 (Mars) | Stay for sand tea, {name}! It's crunchy. | Остани за пясъчен чай, {name}! Малко хрупа. |
| before 1 | I tidied up. The sand is all in order. | Подредих. Всяка песъчинка си е на мястото. |
| before 2 | You can stand on me. If you want. No pressure. | Може да стъпиш върху мен. Ако искаш. Само ако искаш. |
| before 3 | Nobody visits. I even made six cups of tea. | Никой не ми идва на гости. А съм направил шест чаши чай. |
| after 1 | A guest! A real one! Do I look all right? | Гост! Истински! Добре ли изглеждам? |
| after 2 | I have the tallest volcano of all the planets. Don't tell it, it gets shy. | Имам най-високия вулкан от всички планети. Само не му казвай, че се срамува. |
| after 3 | Come tomorrow. And the day after. And Tuesday. | Ела утре. И вдругиден. И във вторник. |
| bibo 1 | Beep! Visitor number… ONE! I practised this for 1000 years. | Бип! Посетител номер… ЕДНО! Репетирам това от 1000 години. |
| bibo 2 | A-beep-CHOO! Oh, a crystal was stuck in my nose. Keep it! | Бип-ап-ЧИХ! Кристал ми беше заседнал в носа. Твой е! |
| bibo again | Visitor number one again! My best number. | Пак посетител номер едно! Любимото ми число. |
| zuzu 1 | Two antennae, two socks. Cold antennae make grumpy Martians. | Две антенки, два чорапа. Измръзнат ли антенките, марсианчето мрънка. |
| zuzu 2 | My grandchildren hide so well, I once lost one for lunch and dinner. | Внуците ми така се крият, че един пропусна и обяда, и вечерята. |
| gem hint 0 | A crater is keeping something pink. | Един кратер пази нещо розово. |
| gem hint 1 | Bibo's nose feels itchy… | Бибо нещо го сърби носът… |
| gem hint 2 | Look up! Above Tall Tilda. Rocket boots! | Погледни нагоре! Над Високата Тилда. Ракетни ботуши! |

Mars is masculine in Bulgarian (сив, розов).

## 8. Music
bpm 92, root 57, scale `dorian`, lead `pluck`, drums `soft`. Shy, tiptoeing, with a hopeful lift.
melody `0 . 2 . 4 - . . 5 . 4 . 2 - . . 0 . 2 . 4 . 7 . 6 4 2 . 0 - . .`, bass `0 3 4 0`.
