# Heart Planet (`heart`)

## Pitch and personality
The Heart Planet is everybody's best friend and hugs far too much, but without its little heart its arms (it has none) feel empty. She pairs up lonely hearts for hugs, then leads a long cuddle train home.
Warm, gushing, squashes everyone with love. Calls her "sweet pea" / "миличка". Voice 260 Hz, speaker colour #c92fa0, face `{ lashes: true }`.

## Look
- **Palette:** magenta #c92fa0, pink #f58fb0, pale pink #ffd0e2, coral #e9806e, red #e2453a, sun yellow #ffd21f, plum ink #3a2f3a, leaf #7fb93e.
- **Sky:** paper #fff4f8, scribble #f5a9cd, amount 0.45.
- **Shape:** `heartWorld(17)`, `radius: 17`.
- **Paint** (`fill` magenta, then quilt patches; lat, lon, r):
  - pale pink tummy [-28, 0, 15]
  - pink [38, -48, 14], [42, 52, 12], [-12, -78, 13], [20, 180, 20], [-38, 140, 14]
  - coral [-34, -150, 12], [52, 150, 11], [-52, 40, 9]
  - pale pink dots, r 4: [55, -10], [-5, 105], [0, -130], [48, -160], [-55, -80]
  - 3 wobbly "stitch" `path`s, pale pink, width 1.2: around the back patch, down lon 90 and down lon -90.
- **Face:** `at [12, 0]`, `width 56`, lashes, cheeks #ff9db0. The core puts the recovered heart just below it (about lat -23): that is the tiny tummy heart from the drawing.
- **Scenery** (on the front and back, not the tip or the cleft):
  1. **Balloon hearts:** `kit.heart(0.5–0.8, pink, {face:false})` raised to y 2.5 so the string reaches the ground. About 14.
  2. **Lollipop trees:** a cream stick (`cyl`) with a fat heart cutout on top, red/pink/coral. 12, `solid 0.35`.
  3. **Pillow hill** at [-35, 180]: three squashed lumpy balls (cream, pink, pale pink), `solid 2`. A sign-like heart sticks out.
  4. **Hug mailbox** at [40, -55]: magenta box on a stick, yellow flag, envelopes poking out.
  5. **Heart flowers:** `kit.flower` in pink, white, yellow. 30.
- **From space:** 18 small pink hearts with strings (`kit.heart(r*0.1, '#f58fb0', {face:false})`) in an upright ring in the XY plane at distance 1.45r, as in the drawing. Each bobs with its own phase; the ring turns very slowly.

## Map
| What | lat, lon |
|---|---|
| Landing | 48, 0 |
| Planet face | 12, 0 |
| Game 1 (pairs) | -5, 65 |
| Game 2 (cuddle train, and the hearts' home) | 12, 180 |
| Granny Yarn | -14, -62 |
| Prickles the cactus | 22, -118 |
| Gem 0 (easy) | -20, 180 (in front of pillow hill) |
| Gem 1 (hidden, Prickles) | 16, -112 |
| Gem 2 (rocket boots) | 55, 100, h 3.2 (above the right lobe) |
| Mailbox / pillow hill | 40, -55 / -35, 180 |

## Game 1: Hug Pairs (`pairs`, stage, find matching pairs)
**Scene:** a big magenta heart with a face in the middle, pink heart-cards on strings in a ring around it (the drawing!). Camera straight on; keep the top 90 px free.

**Controls** `['pointer','move','go']`: tap/click a heart, or ← → (and ↑ ↓) to move the yellow halo round the ring and Space to flip.

**Rules:** a card spins (0.25 s) to show a small toy. Flip two. Same: they fly together, squeeze, and drop into the big heart. Different: they stay open 0.9 s, then turn back.

**Toys** (simple kit shapes): banana, cherry, star, duck, sock.
- Round 1: 3 pairs (6 cards: banana, cherry, star).
- Round 2: 5 pairs (10 cards: all five), and the ring slowly turns (12°/s). This is the harder part.

**Time:** `countdown(65)`. Score `pairs / 8`.
**Stars:** 3 = all 8 pairs with 9 or fewer misses; 2 = at least 5 pairs; 1 otherwise.
**Success:** `collect`, pink confetti, big heart goes `joy` for 1 s. **Miss:** `boing`, both cards shake, big heart goes `silly`.
**Joke:** matching the two socks: `sneeze`, the big heart goes `dizzy`, toast "sockToast", all cards wobble.

## Game 2: The Cuddle Train (`train`, surface, following line)
**Home:** a big cushion nest (pale pink `ring` + cushion) with a heart flag at [12, 180].

**Controls** `['move','jump']`.

**Rules:** 13 little lost hearts (`kit.heartling` or `kit.heart(0.45)` with face and halo, `always: true`) sit at lat -30..55, lon 125..235, at least 5 units from home. Walk within 1.5 units and one hops in behind her. Followers trace her recent path (store positions, one heart every 1.2 units) with a small bounce. Walk within 2.5 units of the nest and the whole line pops in, one every 0.1 s, each with a higher `pop` pitch. She may make many trips or one long train.

**Mistake:** rolling yarn balls (radius 0.8, 4 units/s, circling through the area). If one touches a follower, that heart and all behind it scatter 3 units away, giggle and wait to be picked up again (`boing`, puff). If it touches her, a small `shove`. Jumping clears her; followers hop too.

**Harder:** 1 ball at start, 2 at 20 s, 3 at 40 s.
**Surprise:** at 30 s a 14th, very tiny heart with a mouth wide open (mood `wow`), Peep, runs after her shouting toast "peep". It runs at 5 units/s and joins when caught up or touched.
**Time:** `countdown(60)`. Score `home / 14` (only delivered hearts count).
**Stars:** 3 = all 14 home; 2 = 8 or more; 1 otherwise. All 14 home ends the game at once, and the hearts form one big heart shape around the nest.

## Collectibles
- **Treat:** strawberry. Red upside-down lumpy cone rounded with a ball, 5 green leaf blobs, tiny cream seeds. About 0.7 big.
- **Gem:** Cuddle Ruby, colour #ff4f7b, built as a small faceted heart (`cutout` of `heartShape`, halo).
- **Gem 0:** in plain sight by the pillow hill. Hint `hint0`.
- **Gem 1:** talk to Prickles. `ask` with two answers. "Hug him carefully": `squeak`, he goes `joy`, `gem.reveal()`. "Blow him a kiss": `giggle`, he blushes and also reveals it. No wrong answer. Hint `hint1`.
- **Gem 2:** floating above the right-hand bump; jump and hover. Hint `hint2`.

## Characters
1. **Granny Yarn** (voice 340, colour #e9806e): a big coral lumpy ball wrapped in a few `ring`s, round glasses (two dark rings), two crossed knitting needles on top. Her balls of yarn are the hazard in game 2. Knits sweaters for everything, even rocks.
2. **Prickles the cactus** (voice 200, colour #7fb93e): green capsule with two arm capsules, tiny cream cone spikes, one yellow flower hat, sad-eyed. Has never had a hug.

## Text
| key | EN | BG |
|---|---|---|
| planet name | Heart Planet | Планета Сърце |
| granny | Granny Yarn | Баба Прежда |
| prickles | Prickles the cactus | Кактусът Бодльо |
| treat | strawberry | ягода |
| gem | Cuddle Ruby | Гушкав рубин |
| title1 | Hug Pairs | Двойки за гушкане |
| how1 | Turn over two hearts. Find the same toys so they can hug! | Обърни две сърчица. Намери еднаквите играчки, за да се гушнат! |
| title2 | The Cuddle Train | Гушкавото влакче |
| how2 | Gather the lost hearts and lead them home. Watch out for rolling yarn! | Събери изгубените сърчица и ги заведи у дома. Пази се от кълбата прежда! |
| sockToast | Two socks! They hugged. Oh, what a smell! | Два чорапа! Гушнаха се. Ух, каква миризма! |
| peep | Waaait! Wait for meee! | Чакайтее! Чакайте и меен! |
| praise1-1 | A lovely first cuddle! | Чудесна първа гушка! |
| praise1-2 | So many happy hugs! | Колко щастливи прегръдки! |
| praise1-3 | You remember everything, like an elephant in love! | Помниш всичко, като влюбен слон! |
| praise2-1 | Toot toot! A nice little train. | Ту-туу! Хубаво малко влакче. |
| praise2-2 | What a long, cuddly train! | Какво дълго и гушкаво влакче! |
| praise2-3 | Every single heart is home. You are the best engine ever! | Всички сърчица са у дома. Ти си най-добрият локомотив! |
| arrival 1 (planet, sad) | Hello, sweet pea! I want to hug you, but my heart is gone and my hugs came out… flat. | Здравей, миличка! Искам да те гушна, ама сърцето ми го няма и прегръдките ми излизат… плоски. |
| arrival 2 (planet, sad) | And all my little hearts got lost. Some are crying. One is just yelling. | А малките ми сърчица се загубиха. Някои плачат. Едно само вика. |
| arrival 3 (girl) | Don't worry. I'm a very good finder. | Спокойно. Много ме бива да намирам неща. |
| restored 1 (planet, joy) | My heart! It's back! Come here… HUUUG! | Сърцето ми! Върна се! Ела тук… ГУУУШКА! |
| restored 2 (girl, silly) | Mmph! Can't… breathe… but it's nice! | Мммф! Не мога… да дишам… ама е хубаво! |
| before 1 | I tried to hug a comet. It didn't stay. | Опитах да гушна комета. Тя не остана. |
| before 2 | My pink feels a bit grey today. | Днес розовото ми е някак сиво. |
| before 3 | Could you stand right there? It's almost a hug. | Постой ей там, моля те. Почти е като прегръдка. |
| after 1 | One hug for you! And one for your left boot! | Една гушка за теб! И една за левия ти ботуш! |
| after 2 | I love you more than strawberries. And that's a LOT. | Обичам те повече от ягоди. А това е МНОГО. |
| after 3 | Hugged a meteor today. He was very surprised. | Днес гушнах метеорит. Много се изненада. |
| granny 1 | I knit sweaters for everyone. That rock over there is very warm now. | Плета пуловери на всички. Оня камък там вече хич не зъзне. |
| granny 2 | My yarn balls have run off again. Jump over them, dear! | Кълбата ми пак избягаха. Прескачай ги, пиленце! |
| prickles ask | I'd love a hug. But everyone says “Ouch!” | Много ми се иска някой да ме гушне. Ама всички казват „Ох!“ |
| answer A | Hug very carefully | Гушни го много внимателно |
| answer B | Blow a kiss | Прати му целувка |
| prickles thanks A | Nobody said “Ouch”! Here, I was saving this under my flower. | Никой не каза „Ох“! Дръж, пазех го под цветето си. |
| prickles thanks B | A kiss! For me? I'm turning red. Take my treasure! | Целувка! За мен ли? Целият почервенях. Вземи ми съкровището! |
| prickles later | I've been smiling since Tuesday. | Усмихвам се чак от вторник. |
| hint0 | Something sparkles where the pillows nap. | Нещо блести там, където дремят възглавниците. |
| hint1 | A prickly friend is waiting for a hug. | Един бодлив приятел чака гушка. |
| hint2 | High above one of my bumps. Rocket boots! | Високо над едната ми издутинка. Ракетни ботуши! |

## Music
bpm 108, root 62, scale `lydian`, lead `bell`, drums `soft`. Mood: a music box doing a happy, swaying skip.
Melody: `4 . 2 . 4 7 - . 6 . 4 . 5 - . . 3 . 1 . 3 5 - . 4 . 2 . 0 - . .` · Bass: `0 1 3 4`
