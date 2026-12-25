import type { L } from '../../core/i18n'
import type { Speaker } from '../../game/ui'

export const SUN: Speaker = { name: { en: 'The Sun', bg: 'Слънцето' }, color: '#f2a900', face: { ink: '#625d66' }, voice: 160 }
export const CHEF: Speaker = { name: { en: 'Chef Freckle', bg: 'Готвачката Луничка' }, color: '#d98148', face: { eyes: 'dot' }, voice: 420 }
export const PINKO: Speaker = { name: { en: 'Pinko the penguin', bg: 'Пингвинът Пинко' }, color: '#6f86b8', face: { eyes: 'dot' }, voice: 500 }

export const T = {
  // pancakes
  raw: { en: 'Still gooey!', bg: 'Още е сурова!' },
  burnt: { en: 'A bit… crispy.', bg: 'Малко… препечена.' },
  ahah: { en: 'Ah… ah…', bg: 'Аа… аа…' },
  choo: { en: 'ACHOO!', bg: 'АПЧИХУ!' },
  // ice cream
  toPinko: { en: 'First: Pinko is melting!', bg: 'Първо за Пинко, че се топи!' },
  toChef: { en: 'Now one for Chef Freckle!', bg: 'Сега един за Луничка!' },
  toPinko2: { en: 'Pinko again! He says the first one evaporated.', bg: 'Пак Пинко! Казва, че първият се изпарил.' },
  toChef2: { en: 'Chef Freckle wants another. For ART!', bg: 'Луничка иска още един. За ИЗКУСТВОТО!' },
  toSun: { en: 'Last one: straight into the Sun’s mouth!', bg: 'Последният отива право в устата на Слънцето!' },
  puddle: { en: 'Splat! Ice cream soup.', bg: 'Пльок! Сладоледена супа.' },
  freeze: { en: 'BRRR! Brain freeze!', bg: 'БРРР! Замръзна ми челото!' },
  yum: { en: 'Yum!', bg: 'Ммм, вкусно!' },
  // world
  tickle: { en: 'Tickle', bg: 'Погъделичкай' },
} satisfies Record<string, L>
