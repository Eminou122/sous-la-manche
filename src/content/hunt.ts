import type { L } from './localized'

type Base = {
  prompt: L
  /** The exhibit where the answer can be found (the hint links to it). */
  exhibitId: string
  /** One letter of the treasure word, per language. */
  letter: L
  /** Shown once the challenge is solved. */
  fact: L
}

/** Five different kinds of challenge, so the family break feels like a game rather than a form. */
export type Challenge = Base & (
  | { kind: 'truefalse'; answer: boolean }
  /** Events to tap from oldest to newest: the answer is the indexes sorted by year. */
  | { kind: 'order'; items: { label: L; year: number }[] }
  /** Spots on the cross-section: 0 under England, 1 under the Channel, 2 under France. */
  | { kind: 'map'; answer: number }
  | { kind: 'choice'; choices: L[]; answer: number }
  /** Rebuild the treasure word from scrambled tiles. */
  | { kind: 'letters'; scramble: L }
)

/** What a passenger submits, depending on the kind of challenge. */
export type Answer = boolean | number | number[] | string

/** The five letters spell the treasure: the rock the tunnel was dug through. */
export const TREASURE: L = { fr: 'CRAIE', en: 'CHALK' }

export const CLUES: readonly Challenge[] = [
  {
    kind: 'truefalse',
    prompt: {
      fr: 'En 1802, le premier projet de tunnel prévoyait des diligences tirées par des chevaux.',
      en: 'In 1802, the first tunnel project planned for horse-drawn carriages.',
    },
    answer: true,
    exhibitId: 'le-reve',
    letter: { fr: 'C', en: 'C' },
    fact: {
      fr: 'Vrai ! Albert Mathieu-Favier l’imaginait éclairé par des lampes à huile.',
      en: 'True! Albert Mathieu-Favier pictured it lit by oil lamps.',
    },
  },
  {
    kind: 'order',
    prompt: { fr: 'Remettez l’histoire du tunnel dans l’ordre : touchez du plus ancien au plus récent.', en: 'Put the tunnel’s story in order: tap from oldest to newest.' },
    items: [
      { label: { fr: 'Inauguration par la reine et le président', en: 'Opening by the Queen and the President' }, year: 1994 },
      { label: { fr: 'Premier projet, avec des chevaux', en: 'First project, with horses' }, year: 1802 },
      { label: { fr: 'Jonction des tunneliers sous la mer', en: 'Tunnellers meet under the sea' }, year: 1990 },
      { label: { fr: 'Traité de Canterbury', en: 'Treaty of Canterbury' }, year: 1986 },
    ],
    exhibitId: 'le-reve',
    letter: { fr: 'R', en: 'H' },
    fact: {
      fr: '1802, 1986, 1990, 1994 : près de deux siècles entre le rêve et la première navette.',
      en: '1802, 1986, 1990, 1994: almost two centuries between the dream and the first shuttle.',
    },
  },
  {
    kind: 'map',
    prompt: {
      fr: 'Le tunnel mesure 50 km, dont 38 sous la mer. Touchez un endroit où il passe sous la mer.',
      en: 'The tunnel is 50 km long, 38 of them under the sea. Tap a spot where it runs under the sea.',
    },
    answer: 1,
    exhibitId: 'trois-tunnels',
    letter: { fr: 'A', en: 'A' },
    fact: {
      fr: 'Exact : 37,9 km sous la Manche, le plus long tronçon sous-marin du monde.',
      en: 'Right: 37.9 km under the Channel, the longest undersea section in the world.',
    },
  },
  {
    kind: 'choice',
    prompt: {
      fr: 'Dans le tunnel du milieu, l’air pousse un peu plus fort. Il empêche d’entrer…',
      en: 'In the middle tunnel, the air pushes a little harder. It keeps out…',
    },
    choices: [
      { fr: 'les poissons', en: 'fish' },
      { fr: 'la fumée', en: 'smoke' },
      { fr: 'les fantômes', en: 'ghosts' },
    ],
    answer: 1,
    exhibitId: 'les-gardiens',
    letter: { fr: 'I', en: 'L' },
    fact: {
      fr: 'La fumée ! Le tunnel de service reste ainsi un refuge sûr.',
      en: 'Smoke! That keeps the service tunnel a safe refuge.',
    },
  },
  {
    kind: 'letters',
    prompt: {
      fr: 'Dernière lettre offerte : E. Remettez les 5 lettres dans l’ordre pour trouver le trésor.',
      en: 'Last letter is a gift: K. Put the 5 letters in order to find the treasure.',
    },
    scramble: { fr: 'IECAR', en: 'LKCAH' },
    exhibitId: 'sous-la-mer',
    letter: { fr: 'E', en: 'K' },
    fact: {
      fr: 'La craie bleue : assez tendre pour être creusée, et elle laisse passer très peu d’eau de mer.',
      en: 'Chalk marl: soft enough to dig, and it lets very little seawater through.',
    },
  },
]

/** Whether an answer solves a challenge. The word counts in either language (it can switch mid-game). */
export function checkAnswer(challenge: Challenge, answer: Answer): boolean {
  switch (challenge.kind) {
    case 'truefalse':
      return answer === challenge.answer
    case 'map':
    case 'choice':
      return answer === challenge.answer
    case 'order': {
      const expected = challenge.items.map((item, i) => [item.year, i]).sort((a, b) => a[0] - b[0]).map(([, i]) => i)
      return Array.isArray(answer) && answer.length === expected.length && answer.every((v, i) => v === expected[i])
    }
    case 'letters':
      return typeof answer === 'string' && (answer === TREASURE.fr || answer === TREASURE.en)
  }
}
