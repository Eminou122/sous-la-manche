import type { L } from './localized'

export type Clue = {
  riddle: L
  choices: L[]
  answer: number
  /** The exhibit where the answer can be found. */
  exhibitId: string
  /** One letter of the treasure word, per language. */
  letter: L
}

/** The five letters spell the treasure: the rock the tunnel was dug through. */
export const TREASURE: L = { fr: 'CRAIE', en: 'CHALK' }

export const CLUES: readonly Clue[] = [
  {
    riddle: {
      fr: 'Bien avant les trains, un ingénieur rêvait d’un tunnel pour les chevaux. Pour y voir clair, il comptait sur…',
      en: 'Long before trains, an engineer dreamed of a tunnel for horses. To light the way, he counted on…',
    },
    choices: [
      { fr: 'des lampes à huile', en: 'oil lamps' },
      { fr: 'des lanternes magiques', en: 'magic lanterns' },
      { fr: 'le soleil, à travers des hublots', en: 'sunlight, through portholes' },
    ],
    answer: 0,
    exhibitId: 'le-reve',
    letter: { fr: 'C', en: 'C' },
  },
  {
    riddle: {
      fr: 'Deux hommes, un Anglais et un Français, se sont retrouvés sous la mer en 1990. Pour fêter ça, ils ont…',
      en: 'Two men, one English and one French, met under the sea in 1990. To celebrate, they…',
    },
    choices: [
      { fr: 'échangé leurs casques', en: 'swapped helmets' },
      { fr: 'serré la main', en: 'shook hands' },
      { fr: 'creusé un trou de plus', en: 'dug one more hole' },
    ],
    answer: 1,
    exhibitId: 'les-tunneliers',
    letter: { fr: 'R', en: 'H' },
  },
  {
    riddle: {
      fr: 'Compte bien : un pour aller, un pour revenir, et un au milieu pour les secours. Combien de tunnels en tout ?',
      en: 'Count carefully: one to go, one to come back, and one in the middle for rescue teams. How many tunnels in all?',
    },
    choices: [
      { fr: 'Deux', en: 'Two' },
      { fr: 'Trois', en: 'Three' },
      { fr: 'Quatre', en: 'Four' },
    ],
    answer: 1,
    exhibitId: 'trois-tunnels',
    letter: { fr: 'A', en: 'A' },
  },
  {
    riddle: {
      fr: 'Une reine et un président ont coupé le ruban. En quelle année ?',
      en: 'A queen and a president cut the ribbon. In which year?',
    },
    choices: [
      { fr: '1986', en: '1986' },
      { fr: '1990', en: '1990' },
      { fr: '1994', en: '1994' },
    ],
    answer: 2,
    exhibitId: 'la-navette',
    letter: { fr: 'I', en: 'L' },
  },
  {
    riddle: {
      fr: 'Dans le tunnel du milieu, l’air pousse un peu plus fort. C’est pour garder dehors…',
      en: 'In the middle tunnel, the air pushes a little harder. It keeps out…',
    },
    choices: [
      { fr: 'les poissons', en: 'fish' },
      { fr: 'la fumée', en: 'smoke' },
      { fr: 'les fantômes', en: 'ghosts' },
    ],
    answer: 1,
    exhibitId: 'les-gardiens',
    letter: { fr: 'E', en: 'K' },
  },
]
