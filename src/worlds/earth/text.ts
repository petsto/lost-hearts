import type { L } from '../../core/i18n'
import type { Speaker } from '../../game/ui'

const s = (en: string, bg: string): L => ({ en, bg })

export const EARTH: Speaker = { name: s('Earth', 'Земята'), color: '#3b8fd1', face: { lashes: true, cheeks: '#f59ab0' }, voice: 190 }
export const GOSHO: Speaker = { name: s('Gosho the snail', 'Охлювът Гошо'), color: '#e9a35c', face: { eyes: 'dot' }, voice: 480 }
export const CLUCK: Speaker = { name: s('Auntie Cluck', 'Леля Кудкуда'), color: '#fdf6e6', face: { eyes: 'dot', cheeks: '#f59ab0' }, voice: 420 }

export const T = {
  apple: s('apple', 'ябълка'),
  gem: s('Raindrop Pearl', 'Дъждовна перла'),
  arrive1: s('Oh… hello, sweetie. A giant sneeze took my heart. Now I’m all grey and wobbly.', 'О… здравей, миличка. Една огромна кихавица ми отнесе сърцето. Сега съм цялата сива и се клатушкам.'),
  arrive2: s('My animals ran off and my pieces came loose. Even my tummy!', 'Животинките ми избягаха, а парчетата ми се разхлабиха. Даже коремчето!'),
  arrive3: s('Don’t cry, you’ll make a new ocean! I’ll help you.', 'Не плачи, че ще направиш още един океан! Аз ще ти помогна.'),
  restored1: s('My heart! Hee hee, it tickles!', 'Сърчицето ми! Хи-хи, гъделичка!'),
  restored2: s('Thank you, {name}. Now I feel like home again.', 'Благодаря ти, {name}. Вече пак съм истински дом.'),
  before: [
    s('Careful, you’re standing on my nose.', 'Внимавай, стъпила си ми на носа.'),
    s('I spin all day and I don’t even feel dizzy. Just sad.', 'Въртя се по цял ден и даже не ми се вие свят. Само ми е тъжно.'),
    s('I have a plaster. A very brave plaster.', 'Имам си лепенка. Много смела лепенка.'),
  ],
  after: [
    s('Whee! Spinning is fun again!', 'Уиии! Въртенето пак е забавно!'),
    s('Tickle my tummy. No, don’t! Yes, do!', 'Погъделичкай ме по коремчето. Не, недей! Добре де, давай!'),
    s('I have so much water, but I still can’t find the soap.', 'Толкова вода имам, а сапуна все не мога да го намеря.'),
  ],

  herdTitle: s('Everybody Home!', 'Всички вкъщи!'),
  herdHow: s('Walk behind the runaways and shoo them into the pen.', 'Мини зад беглеците и ги подкарай към кошарата.'),
  herdHint: s('They run away from you. Get behind them!', 'Бягат от теб. Заобиколи ги отзад!'),
  pesho: s('Pesho: I’m running away! Catch me if you can!', 'Пешо: Аз бягам! Хвани ме, ако можеш!'),
  peshoHint: s('Catch Pesho the snail!', 'Хвани охлюва Пешо!'),
  peshoCarry: s('Now carry him into the pen!', 'А сега го занеси в кошарата!'),
  herdAll: s('Everybody’s home!', 'Всички са си вкъщи!'),
  herdPraise: [
    s('The pig says thank you. I think.', 'Прасенцето казва „благодаря“. Поне така мисля.'),
    s('What a brilliant shepherd!', 'Ти си страхотна пастирка!'),
    s('Even the chickens listened to you. A miracle!', 'Дори кокошките те послушаха. Истинско чудо!'),
  ] as [L, L, L],

  puzzleTitle: s('Earth Puzzle', 'Земен пъзел'),
  puzzleHow: s('Put the green pieces back where they belong.', 'Върни зелените парчета по местата им.'),
  puzzleHint: s('Every piece has its own pale spot!', 'Всяко парче си има светло местенце!'),
  sneeze: s('A-a-a-CHOO! Oh no, not again!', 'А-а-а-ПЧИХ! О, не, пак ли!'),
  puzzleHint2: s('No pale spots now. Do you remember?', 'Вече няма светли местенца. Помниш ли?'),
  sock: s('That’s not a continent! That’s Dad’s sock!', 'Това не е континент! Това е чорапът на татко!'),
  puzzlePraise: [
    s('A bit crooked, but cosy!', 'Малко накриво, но пък уютно!'),
    s('I’m in one piece again!', 'Пак съм си цяла!'),
    s('Perfect! I’ve never looked so pretty.', 'Съвършено! Никога не съм била толкова хубава.'),
  ] as [L, L, L],

  goshoGem: s('I found a pearl. I carried it here very fast. Only nine years!', 'Намерих перла. Донесох я светкавично. Само за девет години!'),
  goshoAgain: s('Can’t talk. I’m in a hurry. See you next spring.', 'Нямам време, бързам. Ще се видим напролет.'),
  cluck1: s('One, two, three, seven, banana… Where did I get to?', 'Едно, две, три, седем, банан… Докъде бях стигнала?'),
  cluck2: s('My pig wears one sock. He says his other three feet aren’t cold.', 'Прасенцето ми носи само един чорап. На другите три крачета не им било студено.'),
  cluckDone: s('All here! Seventeen of six!', 'Всички са тук! Седемнайсет от шест!'),
  hint0: s('Snails know secrets. Slowly.', 'Охлювите знаят тайни. Ама бавничко.'),
  hint1: s('A pearl floats high in the south. Rocket boots!', 'Една перла се носи високо на юг. Включи ракетните ботуши!'),
  hint2: s('Look at Earth’s chilly white bottom. Brrr!', 'Надникни най-долу, където е бяло. Бррр, дупето на Земята!'),
}
