# Neptune, the poet who forgets the rhymes (`neptune`)

## 1. Pitch
Neptune is a windy, deep-blue sea planet who makes up poems all day, but the last rhyme always blows away and something silly comes out instead. Fish rhymes out of his sea and fly his poems on a kite until he can finish a verse again.
Personality: dreamy, theatrical, sweet, sighs a lot, very proud of bad poems. Speaker colour `#3f63c9`, `voice: 170`, big eyes.

## 2. Look
**Palette:** deep blue `#3f63c9`, navy `#2d479b`, bright blue `#3f94d6`, turquoise `#5fd0d0`, foam `#eaf7ff`, coral `#e9806e`, magenta `#c92fa0`, sun yellow `#ffd21f`.
**Sky:** paper `#f4f8ff`, scribble `#8aa8ea`, amount 0.45. **Radius 18**, plain ball.

**Paint**, in this order:
1. `fill #3f63c9`
2. bands `#3f94d6` lat 38..50 and lat -36..-24 (wobble 0.7)
3. navy deep patches (blobs): (-10,150) r22; (42,-130) r15; (-48,-50) r17
4. turquoise blobs: (30,75) r16; (-25,-110) r14; (58,160) r12
5. foam swirls: `path` width 4, points (50,-60)(56,-35)(50,-15)(54,-22); another (-40,60)(-46,90)(-40,115)(-44,105)
6. ice cap: foam blob (-90,0) r18

**Face:** at (8,0), width 62, `eyes:'big'`, lashes, cheeks `#8fe3e3`. `extra`: a curly foam-white moustache with ink outline under the mouth.

**Scenery** (chunky):
- **Wave curls** (about 14): thick tapered tube curling over like a "6", bright blue, 3 foam balls on the tip.
- **Pinwheels** (8): stick plus 4 flat triangles (magenta, yellow, turquoise, coral); they spin, fast during gusts.
- **Shell houses** (3): lumpy coral cone, round yellow door, small face.
- **Crumpled poems** (18, scatter): tiny lumpy white balls.
- **Windsock** (1, near the kite game): striped cone on a pole, points along the wind.

**From space:** a giant magenta beret (squashed ball plus stubby stalk) tilted on the top, and a big white quill feather (curved tube) orbiting slowly.

## 3. Map (lat, lon)
| Thing | Spot |
|---|---|
| Landing | (62, 0) |
| Face | (8, 0) |
| Game 1 fishing: little wooden pier with a rod | (20, 82) |
| Game 2 kites: a kite stuck in a post | (18, -85) |
| Rhymond the crab, on a rock | (-5, 40) |
| Kiti the whale (half sunk, spouting) | (-55, 40) |
| Gem 0 (easy), beside a giant message bottle | (30, 165) |
| Gem 1 (hidden, crab) | (-20, 55), `hidden` |
| Gem 2 (high, over the whale's spout) | (-55, 40), h 4.5 |
| Lighthouse (white and coral stripes, yellow lamp) | (-15, 160) |
| Shell houses | (48, 48), (40, -40), (-35, -150) |

## 4a. Game 1: Fishing for Rhymes (`fishing`, stage, controls `['go']`)
**Scene:** side view, camera (0,0.5,16) looking (0,0,0). Water surface at y 2.5. She sits on a floating cloud at x -2 with a rod; the line drops at x 0. Sea floor at y -6 with wave curls and pinwheels. Sky `#eaf4ff` / `#3f94d6`.
**Rules:** HOLD the button and the hook sinks (6 units/s); let go and it rises (7 units/s). The first thing touching the hook (radius 0.8) sticks and rides up by itself; it counts when it leaves the water.
**Swimmers:** 7 at once, lanes y 1, -0.8, -2.6, -4.4, crossing left or right. About 65% good (fish, shell, starfish, crab, snail, jellyfish, squid), each with eyes, a smile and a yellow halo. 35% junk (sock, boot, teapot), no halo.
**Numbers:** 50 s. Speed 2 units/s, rising to 3.5; after 25 s the good ones bob up and down (0.5). Stars: 1 = taking part, 2 = 6 rhymes, 3 = 10.
**Success:** `splash` + `collect`, confetti, the catch hops into a bucket, its rhyme shows with `a.hint`.
**Mistake:** nothing is lost, but junk is heavy and rises at 3 units/s. `oops` or `squeak`, grey puff, funny line.
**Surprise:** once, at 28 s, a huge smiling whale cruises along the bottom lane. Hook it and it pulls HER cloud across the screen (2 s, `shake`), spouts, burps, lets go. Counts as 3.

## 4b. Game 2: Windy Post (`kites`, surface, controls `['move']`)
**Rules:** she holds a kite on a string; it flies about 4 units ahead of the way she faces (smoothly lagging, string drawn to her hand). The wind has a rhythm: calm 3.5 s (kite low, h 1.5), warning 0.8 s (pinwheels speed up, `whoosh`), GUST 3 s (kite soars to h 5, white wind scribbles stream past). Fly the kite into the glowing ring (radius 1.8, height within 1.5). **Low rings** work in calm, **high rings** only in a gust, so wait under them.
**Rings, one at a time** (lat, lon, h): (24,-70,1.5) (8,-70,5) (0,-90,1.5) (10,-112,5) (30,-108,1.5) (38,-80,5) (-8,-72,5), then the last one (15,-100,5).
**Numbers:** 8 rings, 65 s. A gust also `shove`s her gently (power 4) east. From ring 5 rings drift sideways (±4 degrees) and calm is 2.5 s. Stars: 3 = all 8 with 20 s or more left, 2 = at least 5, else 1.
**Success:** `star` (rising pitch), confetti, a ribbon with a poem line is added to the kite tail, score `n / 8`.
**Mistake:** a gust with a low ring makes the kite loop-the-loop with `slide` and a toast (once or twice only). Never a penalty.
**Joke:** ring 8 is a flying bathtub with a duck in a shower cap. `quack`, the duck grabs the kite and takes a bow.

## 5. Collectibles
**Treat:** blueberry bunch (3 glowing blue balls, leaf). **Gem:** Bubble Sapphire, `#7ff0ff`, default shape.
- **Gem 0:** in plain sight by the message bottle.
- **Gem 1:** talk to Rhymond and finish his rhyme with `ask` (3 answers, first is right; shuffle if you like). Wrong = giggle and try again. Right = `reveal()`.
- **Gem 2:** hangs high over Kiti. Jump onto the spout when it blows (every 4 s; trigger → `launch(15)`), or use the rocket boots.

## 6. Characters
- **Rhymond the crab:** round coral ball, eyes on stalks, two big claws, tiny yellow beret. Rhymes everything and claps with his claws.
- **Kiti the whale:** big blue-turquoise lumpy ball, white belly, tail, sleepy face, water spout of white balls. Sneezes instead of singing.

## 7. All text
| Key | EN | BG |
|---|---|---|
| planet name | Neptune | Нептун |
| crab name | Rhymond the crab | Рачо Римаджията |
| whale name | Kiti the whale | Китът Кити |
| treat | blueberry | боровинка |
| gem | Bubble Sapphire | Балонен сапфир |
| arrival 1 (Neptune, sad) | I am a poet, I live in the sea, the wind blew away the… sandwich of me! | Аз съм поет и живея в морето, вятърът духна и взе ми… кюфтето! |
| arrival 2 (Neptune, sad) | Not my sandwich! My HEART! Without it my rhymes go all wrong. | Не кюфтето – СЪРЦЕТО! Без него римите ми все се объркват. |
| arrival 3 (girl) | Don't sigh, you'll blow me away! I'll catch your rhymes. | Не въздишай, ще ме отвееш! Аз ще ти хвана римите. |
| restored (Neptune, joy) | My heart is back, I'm feeling fine, I'll rhyme all day till half past nine! | Сърцето е тук и вълните танцуват, а рибките вече с мен се римуват! |
| restored 2 | {name}, you're a poet too. I can tell by your braids. | {name}, и ти си поетеса. Личи си по плитките. |
| before 1 | Roses are red, the ocean is blue, I had a good rhyme, but off it… moo. | Духа ветрецът, клати тревата, а аз си забравих… лопатата? |
| before 2 | What rhymes with "orange"? No, don't tell me. I'll be here all year. | Кое се римува с „октопод“? Не казвай! Ще мисля цяла година. |
| before 3 | Sigh. A very long sigh. Sorry about your hair. | Ох. Ооох. Извинявай за прическата. |
| after 1 | The wind goes whoosh, the fish go swish! | Вятър свисти, рибка блести! |
| after 2 | I wrote a poem about your boots. It's mostly "zoom". | Написах стих за ботушите ти. Най-вече казва „фиуу“. |
| after 3 | One year here is 165 Earth years. Lots of time to rhyme! | Една година тук е колкото 165 на Земята. Много време за рими! |
| game 1 title | Fishing for Rhymes | Риболов на рими |
| game 1 how | Hold to drop the hook, let go to pull it up. Catch the glowing friends! | Задръж, за да спуснеш кукичката, пусни, за да я вдигнеш. Лови светещите! |
| game 1 prompt | Fish | Лови |
| game 1 praise 1 | A nice little verse! | Хубаво малко стихче! |
| game 1 praise 2 | A whole bucket of rhymes! | Цяла кофа с рими! |
| game 1 praise 3 | Captain of the Rhyming Sea! | Капитанка на римуваното море! |
| fish | A fish! Make a wish! | Рибка! Каква усмивка! |
| shell | A shell! It rings a bell! | Мида! Кой я видя? |
| starfish | A star! The best by far! | Звезда! Ех, че красота! |
| crab | A crab! A lucky grab! | Рак! Щипе юнак! |
| snail | A snail! With slime on its tail! | Охлюв! Страхотен улов! |
| jellyfish | A jelly! Wobbly belly! | Медуза! Пльок по блузата! |
| squid | A squid! Look what you did! | Калмар! Мастилен дар! |
| whale caught | A WHALE! What a tale! | КИТ! Ама че апетит! |
| sock | A sock! It still smells. | Чорап! Още мирише. |
| boot | A boot! Nobody inside. Phew. | Ботуш! Вътре няма никой. Уф. |
| teapot | A teapot! Salty tea, anyone? | Чайник! Кой иска солен чай? |
| game 2 title | Windy Post | Ветровита поща |
| game 2 how | Fly your kite through the rings. For the high ones, wait for the big wind! | Прекарай хвърчилото през кръговете. За високите изчакай силния вятър! |
| game 2 prompt | Fly the kite | Пусни хвърчилото |
| game 2 praise 1 | The post has arrived! | Пощата пристигна! |
| game 2 praise 2 | Even the wind is clapping! | Даже вятърът ръкопляска! |
| game 2 praise 3 | Queen of all the winds! | Царица на всички ветрове! |
| gust warning | Here comes the wind! | Идва вятър! |
| high ring hint | Too high! Wait for the wind. | Много е високо! Изчакай вятъра. |
| loop toast | Wheee! The kite is showing off. | Уиии! Хвърчилото се фука. |
| duck | Quack. Special delivery for me? | Па-па. Колетче за мен? |
| crab talk | Finish my rhyme, and I'll show you a treasure! | Довърши ми римата и ще ти покажа съкровище! |
| crab riddle | I am a crab with dancing feet, on Sunday I eat something… | Рачо има две щипки и за обяд обича… |
| answer right | sweet! | рибки! |
| answer wrong A | socks! | чорапи! |
| answer wrong B | Tuesday! | вторник! |
| wrong reply | Hee hee! Delicious, but no rhyme. | Хи-хи! Вкусно, ама не се римува. |
| right reply | Bravo! Look behind me, something is shining! | Браво! Виж зад мен, нещо блести! |
| crab after | Crab, grab, dab! I'm fab! | Рак-чевръстак, ето ме пак! |
| whale talk 1 | La la… ACHOO! Sorry. My spout is very bouncy. | Ла-ла… АПЧИХ! Пардон. Фонтанът ми много подскача. |
| whale talk 2 | Something sparkles up there. I can't look up. I'm a whale. | Нещо блещука горе. Аз не мога да гледам нагоре. Кит съм. |
| hint gem 0 | A bottle brought more than a letter. | Една бутилка е донесла не само писмо. |
| hint gem 1 | A crab is looking for a rhyme partner. | Един рак си търси другарче по рими. |
| hint gem 2 | Ride the whale's fountain, up, up, up! | Яхни фонтана на кита: нагоре, нагоре, нагоре! |

## 8. Music
`{ bpm: 88, root: 57, scale: 'lydian', lead: 'flute', drums: 'soft', melody: '0 - 2 4 6 - 4 . 7 - 6 4 3 - - . 1 - 3 5 7 - 5 . 4 - 2 1 0 - - .', bass: '0 1 0 4' }`
Mood: floating, sea-breezy, a little dreamy, never sad. Add quiet `whoosh` sounds with the gusts.
