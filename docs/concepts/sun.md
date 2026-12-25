# sun: The Sneezy Sun

## 1. Pitch
The Sun is a huge, warm drama queen whose every tickle might become the Biggest Sneeze In History (the last one blew all the hearts away, and he is VERY sorry, loudly). She cooks sunspot pancakes and races melting ice cream to the hottest customers in space.

Speaker: colour `#f2a900`, `voice: 160`, face `{ ink: '#625d66' }`. He calls himself "he" (BG: Слънцето is neuter; the Sun says „аз“ and avoids gendered forms).

## 2. Look
**Palette:** sun yellow `#ffd21f`, pale streak `#ffe766`, orange `#f3a043`, sunspot brown `#d98148`, coral `#e9806e`, magenta `#c92fa0`, paper white `#fff8e8`, cool blue `#3f94d6`.
**Sky:** `{ paper: '#fff6dc', scribble: '#ffc857', amount: 0.5 }`.
**Planet:** radius **20**, plain ball. Fill `#ffd21f`. Then (lat, lon, r degrees):
- Pale streaks `#ffe766`: (50,-20,22), (-5,160,28), (-55,-60,20), squash 1.8.
- Orange patches `#f3a043`, wobble 0.5: (65,60,18), (-40,-130,24), (-70,90,18), (25,-120,16).
- **Cool sunspots** `#d98148`, wobble 0.3, used by game 2: (-10,96,7), (-24,56,7), (4,42,6).
- Freckles `#d98148`: (35,110,4), (-15,-60,5), (-50,170,4).

**Face:** `at: [10, 0]`, `width: 66`, big grey scribbled oval eyes and a tiny U mouth, exactly like the drawing (`ink: '#625d66'`, no lashes, cheeks `#f3a043`).

**Scenery (chunky):**
1. **Flare loops:** 5 fat orange arches (`tube`, 3-5 tall, taper 0), like croquet hoops.
2. **Flame tufts:** `w.scatter(30)` of 3 small cones (orange, yellow, coral), leaning, `sway`.
3. **Sunflowers:** ~12 big `flower('#ffd21f', 1.6, '#d98148')`.
4. **Beach corner** at (-20,118): towel (flat magenta box with white stripes), umbrella (pole + wide flat cone, magenta), bucket.
5. **Giant sunglasses** lying on the ground at (25,175): two blue flattened balls, brown tube frame.

**From space:** 14 long yellow cone/tube rays of alternating length around the ball, turning very slowly; 2 flare loops.

## 3. Map (lat, lon)
| Thing | Position |
|---|---|
| Landing | (55,150) |
| Sun face / mouth delivery point | face (10,0); mouth (1,0) |
| Game 1 `pancakes` | (-42,32) |
| Game 2 `icecream` (cart) | (0,75) |
| Chef Freckle | (-46,44) |
| Penguin Pinko | (-20,118) |
| Tickle feather | (-30,-6) |
| Gem 0 (sunglasses) | (23,171) |
| Gem 1 (hidden, sneeze) | (-42,-14) |
| Gem 2 (above tall loop) | (-60,-130), h 3.8 |
| Big loop landmark | (-60,-130); other loops (40,-60), (15,-150), (-35,170), (70,-100) |

## 4. Games
### Game 1: `pancakes`, stage, one button (`go`)
**Scene:** one big brown sunspot (flat disc) as the frying pan, Chef Freckle beside it, girl holding a spatula, the Sun's huge face behind. A plate on the right collects a growing stack.
**Rules:** a pancake plops down and cooks. Colour runs cream `#ffe9a8` → golden `#f3a043` → burnt `#7a4a2b`. Cook time `T = max(1.5, 3.0 - 0.12 × pancakesMade)` s; progress `p = t / T`.
- Press at `p` 0.70-1.05 (**golden**: a halo appears and a `tick` sounds at 0.70): it flips high, spins, lands on the stack. +1. `pop` rising in pitch, yellow puff.
- Press below 0.70: gooey half-hop, `squish`, cream puff, 0.6 s lockout; cooking continues.
- `p` reaches 1.3: burnt. It grumbles, puffs grey and hops into the bin; `oops`. No points lost.

Flip animation 0.7 s, then the next pancake. **45 s.** Stars: 1 (0-7), 2 (8-13), 3 (14+).
**Harder:** faster cooking through `T`. After 10 pancakes, every third one is tiny and cooks at `0.8 T`.
**Joke:** at 22 s the Sun says "Ah… ah…" (`sneeze`), the current pancake shoots up and sticks to his forehead, where it stays. Pause the timers for 2 s; no penalty.

### Game 2: `icecream`, surface, carry and deliver
**Rules:** the cart hands her a cone with **3 scoops** (magenta, white, coral), held overhead (`player.carry`). It melts away fully in **10.5 s** (one scoop every 3.5 s; the lowest remaining scoop visibly sags, pink drips). Deliver to the glowing customer (halo plus a tall scribbled arrow). Scoops that arrive are the score. A `whoosh` puff then returns her to the cart with a fresh cone.
**Deliveries, in order:** ① Pinko (-20,118), ② Chef Freckle (-46,44), ③ **the Sun's mouth** (1,0): each farther than the last.
**Cool sunspots:** while she stands on one, melting stops (blue sparkle, one `sparkle` on entry).
**Flare geysers:** small cones at (-9,105), (-28,62), (9,52), (-5,28) puff every 2.5 s (swell 0.6 s first). Touching a puff costs 2 s of melt, shoves her, `boing`. Jumping over is safe.
**Puddle:** all melted = `splash`, pink puddle stays on the ground, back to the cart, same customer.
**Controls:** move, jump. Countdown **60 s**. Score text `🍦 delivered/3 · scoops`. Stars: 1 (0-3 scoops), 2 (4-6), 3 (7-9).
**Success:** `collect`, customer goes `joy`, confetti.
**Joke:** the Sun eats the third cone, turns blue for a second (blue puffs over the face, mood `dizzy`): brain freeze!

## 5. Collectibles
**Treat:** sunny peach: orange ball `#f3a043` with a coral cheek and one green leaf.
**Gem:** Sunstone, colour `#e9577f` (stands out on yellow).
- **Gem 0, easy:** sits between the lenses of the giant sunglasses.
- **Gem 1, event:** interact with the big magenta feather ("Tickle"). Feather wiggles, 1.5 s "Ah… ah…", then `sneeze`, `shake(1)`, confetti, `player.launch(16)`, gem revealed at (-42,-14). Repeatable for fun.
- **Gem 2, rocket boots:** floats above the tallest loop (6 units wide, 3 tall).

## 6. Characters
- **Chef Freckle** (voice 420): a squashed brown ball (a walking sunspot), tall white hat (cylinder + 3 balls), stubby spatula, `eyes: 'dot'`. Takes pancakes extremely seriously.
- **Penguin Pinko** (voice 500): navy capsule `#3a4a6b`, white tummy, orange beak and feet, coral sunglasses pushed up on his head, sitting on the towel. Booked the wrong holiday and will not admit it.

## 7. Text (EN / BG)
| Key | EN | BG |
|---|---|---|
| name sun | The Sun | Слънцето |
| name chef | Chef Freckle | Готвачката Луничка |
| name penguin | Pinko the penguin | Пингвинът Пинко |
| treat | sunny peach | слънчева праскова |
| gem | Sunstone | Слънчев камък |
| arrival 1, Sun sad | Aaa… CHOO! Oh no. That was me. I sneezed all the hearts away. Even mine! | Аааа… ПЧИХ! Олеле. Това бях аз. Издухах всички сърчица. Даже моето! |
| arrival 2, girl | Bless you! Don’t be sad. I’ll find your heart. | Наздраве! Не тъжи. Ще ти намеря сърцето. |
| arrival 3, Sun | Hurry! A grey Sun looks like a boiled potato. | Побързай! Сиво слънце прилича на варен картоф. |
| restored 1, Sun joy | My heart! I’m shining! Quick, everybody, look at me! | Сърцето ми! Пак грея! Бързо, всички да ме гледат! |
| restored 2, Sun | Thank you, {name}. Next time I sneeze, I’ll use a very big tissue. | Благодаря ти, {name}. Другия път ще кихна в много голяма кърпичка. |
| before 1 | Is something tickling me? Don’t look at me like that! Ah… | Нещо гъделичка ли ме? Не ме гледай така! Аа… |
| before 2 | I’m grey! GREY! Has anyone seen a yellow crayon? | Аз съм сиво! СИВО! Някой да е виждал жълто моливче? |
| before 3 | A million Earths could fit inside me. And not one tissue. | В мен се събират милион Земи. И нито една носна кърпичка. |
| after 1 | I’m the biggest star here. Also the only one. | Аз съм най-голямата звезда наоколо. И единствената. |
| after 2 | Sunglasses on, please. I’m fabulous today. | Сложи си очилата, моля. Днес блестя неприлично много. |
| after 3 | My light needs eight minutes to reach Earth. It stops for snacks. | Светлината ми пътува осем минути до Земята. Спира да хапне. |
| chef 1 | A pancake is not food. A pancake is ART. | Палачинката не е храна. Палачинката е ИЗКУСТВО. |
| chef 2 | Golden! Not pale. Not black. GOLDEN. I cried once. | Златиста! Не бледа. Не черна. ЗЛАТИСТА. Веднъж даже плаках. |
| chef 3 | One pancake is stuck on the Sun’s forehead. We don’t talk about it. | Една палачинка още е на челото на Слънцето. Не говорим за това. |
| penguin 1 | I booked a beach holiday. It is… a bit warm. I’m FINE. | Резервирах си море. Малко е топличко. Добре съм. ДОБРЕ съм. |
| penguin 2 | My sunscreen is factor one million. It’s not enough. | Мажа се с крем фактор един милион. Не стига. |
| game1 title | Sunspot Pancakes | Слънчеви палачинки |
| game1 how | Press when the pancake turns golden. Flip it! | Натисни, щом палачинката стане златиста. Обърни я! |
| game1 prompt | Cook | Готви |
| game1 too early | Still gooey! | Още е рохка! |
| game1 burnt | A bit… crispy. | Малко… препечена. |
| game1 sneeze | Ah… ah… CHOO! | Аа… аа… ПЧИХ! |
| game1 praise 1 | A tasty start! The bin liked them too. | Вкусно начало! И кофата хареса. |
| game1 praise 2 | What a stack! Chef is wiping a tear. | Каква купчина! Луничка бърше сълза. |
| game1 praise 3 | Pancake Queen of the whole Sun! | Ти си Палачинковата кралица на цялото Слънце! |
| game2 title | Melty Express | Разтопен експрес |
| game2 how | Take the ice cream to the customer before it melts. The brown spots are cool! | Занеси сладоледа, преди да се разтопи. Кафявите петна са хладни! |
| game2 prompt | Deliver ice cream | Разнасяй сладолед |
| game2 next penguin | First: Pinko is melting! | Първо Пинко, че се топи! |
| game2 next chef | Now one for Chef Freckle! | Сега един за Луничка! |
| game2 next sun | Last one: straight into the Sun’s mouth! | Последният отива право в устата на Слънцето! |
| game2 puddle | Splat! Ice cream soup. | Пльок! Стана сладоледена супа. |
| game2 freeze | BRRR! Brain freeze! | БРРР! Замръзна ми челото! |
| game2 praise 1 | Wet, sticky and delivered! | Мокро, лепкаво, но доставено! |
| game2 praise 2 | Cool work! Pinko can feel his feet. | Свежа работа! Пинко пак си усеща краката. |
| game2 praise 3 | Fastest scoops in the solar system! | Ти си най-бързата сладоледаджийка в цялата Слънчева система! |
| feather label | Tickle | Погъделичкай |
| tickle | Hee hee… no… not there… AH-CHOO! | Хи-хи… не… не там… АП-ЧИХ! |
| hint 0 | Somebody left their giant sunglasses lying around… | Някой си е забравил огромните очила… |
| hint 1 | What happens if you tickle a Sun with a feather? | Какво ли става, ако погъделичкаш Слънце с перо? |
| hint 2 | Something sparkles above the biggest fire loop. Rocket boots! | Нещо блещука над най-голямата огнена дъга. Ракетни ботуши! |

## 8. Music
`{ bpm: 108, root: 55, scale: 'lydian', lead: 'wobble', drums: 'bouncy', melody: '0 . 2 4 7 - . . 6 . 4 3 4 - . . 0 . 2 4 7 . 9 . 8 - 7 - - . . .', bass: '0 1 0 4' }`
Mood: a lazy, sunny parade with a big show-off leap, as if the Sun is singing about himself.
