import type { L } from './localized'

export type ExhibitIcon = 'history' | 'drill' | 'layers' | 'train' | 'waves' | 'shield'

export type Exhibit = {
  id: string
  icon: ExhibitIcon
  /** Suggested reading time, so families can plan the 35-minute crossing. */
  minutes: number
  title: L
  tagline: L
  sections: { heading: L; body: L }[]
  fact: L
  quiz: { question: L; choices: L[]; answer: number; explanation: L }
}

export const EXHIBITS: readonly Exhibit[] = [
  {
    id: 'le-reve',
    icon: 'history',
    minutes: 4,
    title: { fr: 'Deux siècles de rêves', en: 'Two centuries of dreams' },
    tagline: { fr: 'De la diligence de 1802 au traité de 1986', en: 'From the 1802 horse carriage to the 1986 treaty' },
    sections: [
      {
        heading: { fr: '1802 : des chevaux sous la mer', en: '1802: horses under the sea' },
        body: {
          fr: 'L’ingénieur des mines Albert Mathieu-Favier imagine un tunnel pour des diligences tirées par des chevaux, éclairé par des lampes à huile. À mi-chemin, une île artificielle permettrait de changer les chevaux et de respirer un peu.',
          en: 'Mining engineer Albert Mathieu-Favier imagines a tunnel for horse-drawn carriages, lit by oil lamps. Halfway across, an artificial island would let travellers change horses and get some fresh air.',
        },
      },
      {
        heading: { fr: '1881 : on creuse… puis on s’arrête', en: '1881: digging starts… then stops' },
        body: {
          fr: 'Une machine à creuser avance de plus d’un kilomètre et demi de chaque côté, depuis Shakespeare Cliff et Sangatte. Mais au Royaume-Uni, certains craignent qu’un tunnel facilite une invasion : le chantier est arrêté.',
          en: 'A boring machine advances more than a kilometre and a half on each side, from Shakespeare Cliff and Sangatte. But in Britain some fear a tunnel would make an invasion easier, and the works are stopped.',
        },
      },
      {
        heading: { fr: '1986 : la poignée de main des deux pays', en: '1986: the two countries shake hands' },
        body: {
          fr: 'Après un nouvel abandon en 1975, la France et le Royaume-Uni signent le traité de Canterbury le 12 février 1986. Le projet est confié à des entreprises privées : le grand chantier peut commencer.',
          en: 'After another false start in 1975, France and the United Kingdom sign the Treaty of Canterbury on 12 February 1986. The project is entrusted to private companies, and the great works can begin.',
        },
      },
    ],
    fact: {
      fr: 'Le tunnel a été imaginé plus de 190 ans avant que le premier passager ne le traverse.',
      en: 'The tunnel was imagined more than 190 years before the first passenger crossed it.',
    },
    quiz: {
      question: { fr: 'Comment le tunnel de 1802 devait-il être éclairé ?', en: 'How was the 1802 tunnel meant to be lit?' },
      choices: [
        { fr: 'Avec des lampes à huile', en: 'With oil lamps' },
        { fr: 'Avec des ampoules électriques', en: 'With electric light bulbs' },
        { fr: 'Avec des lucioles', en: 'With fireflies' },
      ],
      answer: 0,
      explanation: { fr: 'L’électricité n’éclairait pas encore les villes : il fallait des lampes à huile.', en: 'Electricity did not yet light cities, so oil lamps were the only option.' },
    },
  },
  {
    id: 'les-tunneliers',
    icon: 'drill',
    minutes: 5,
    title: { fr: 'Les géants qui creusent', en: 'The digging giants' },
    tagline: { fr: '11 tunneliers et des milliers de travailleurs', en: '11 boring machines and thousands of workers' },
    sections: [
      {
        heading: { fr: 'Des machines longues comme un train', en: 'Machines as long as a train' },
        body: {
          fr: 'Onze tunneliers ont creusé les galeries, depuis l’Angleterre et depuis la France. Avec leur train suiveur, qui évacue la roche et pose les anneaux du tunnel, certains mesuraient plus de 200 mètres.',
          en: 'Eleven tunnel boring machines dug the tunnels, from England and from France. With the backup train that removes rock and fits the tunnel rings, some were more than 200 metres long.',
        },
      },
      {
        heading: { fr: 'La craie bleue, la roche idéale', en: 'Chalk marl, the perfect rock' },
        body: {
          fr: 'Les ingénieurs ont suivi une couche de craie bleue : assez tendre pour être creusée facilement, et peu perméable, donc elle laisse passer très peu d’eau de mer.',
          en: 'Engineers followed a layer of chalk marl: soft enough to dig easily, and with low permeability, so very little seawater gets through.',
        },
      },
      {
        heading: { fr: '1er décembre 1990 : la jonction', en: '1 December 1990: the breakthrough' },
        body: {
          fr: 'Dans le tunnel de service, le Britannique Graham Fagg et le Français Philippe Cozette se serrent la main à travers la dernière ouverture. Pour la première fois depuis la dernière ère glaciaire, on peut passer à pied de l’Angleterre à la France.',
          en: 'In the service tunnel, Briton Graham Fagg and Frenchman Philippe Cozette shake hands through the final opening. For the first time since the last Ice Age, you can walk from England to France.',
        },
      },
    ],
    fact: {
      fr: 'Côté anglais, la roche extraite a servi à créer une nouvelle terre au pied des falaises : Samphire Hoe, aujourd’hui un parc naturel.',
      en: 'On the English side, the excavated rock was used to create new land below the cliffs: Samphire Hoe, now a nature park.',
    },
    quiz: {
      question: { fr: 'Qu’ont fait Graham Fagg et Philippe Cozette le 1er décembre 1990 ?', en: 'What did Graham Fagg and Philippe Cozette do on 1 December 1990?' },
      choices: [
        { fr: 'Ils ont planté un drapeau', en: 'They planted a flag' },
        { fr: 'Ils se sont serré la main', en: 'They shook hands' },
        { fr: 'Ils ont pris le premier train', en: 'They took the first train' },
      ],
      answer: 1,
      explanation: { fr: 'Leur poignée de main a marqué la jonction des deux côtés sous la mer.', en: 'Their handshake marked the meeting of both sides under the sea.' },
    },
  },
  {
    id: 'trois-tunnels',
    icon: 'layers',
    minutes: 4,
    title: { fr: 'Trois tunnels, pas un seul', en: 'Three tunnels, not one' },
    tagline: { fr: '50 kilomètres d’ingénierie sous vos pieds', en: '50 kilometres of engineering beneath you' },
    sections: [
      {
        heading: { fr: 'Le plus long tronçon sous la mer du monde', en: 'The longest undersea section in the world' },
        body: {
          fr: 'Le tunnel sous la Manche mesure 50,45 km, dont 37,9 km sous la mer : aucun autre tunnel au monde n’a une partie sous-marine aussi longue.',
          en: 'The Channel Tunnel is 50.45 km long, 37.9 km of it under the sea: no other tunnel in the world has such a long undersea section.',
        },
      },
      {
        heading: { fr: 'Deux tunnels ferroviaires et un tunnel de service', en: 'Two rail tunnels and a service tunnel' },
        body: {
          fr: 'Votre train roule dans l’un des deux tunnels ferroviaires de 7,6 m de diamètre, un par sens. Entre les deux court un tunnel de service plus petit, de 4,8 m, relié aux deux autres par des rameaux tous les 375 mètres.',
          en: 'Your train runs in one of two 7.6 m rail tunnels, one for each direction. Between them runs a smaller 4.8 m service tunnel, linked to both by cross-passages every 375 metres.',
        },
      },
      {
        heading: { fr: 'Respirer et changer de voie', en: 'Breathing and changing tracks' },
        body: {
          fr: 'Un train pousse l’air devant lui comme un piston. Des conduits de décompression, tous les 250 mètres, laissent cet air passer d’un tunnel ferroviaire à l’autre. Deux grandes cavernes sous la mer permettent aussi aux trains de changer de tunnel.',
          en: 'A train pushes air ahead of it like a piston. Relief ducts every 250 metres let that air pass from one rail tunnel to the other. Two huge undersea caverns also let trains switch tunnels.',
        },
      },
    ],
    fact: {
      fr: 'En moyenne, le tunnel passe à 40 mètres sous le fond de la mer. Son point le plus bas est à environ 75 mètres sous le niveau de la mer.',
      en: 'On average the tunnel runs 40 metres below the seabed. Its lowest point is about 75 metres below sea level.',
    },
    quiz: {
      question: { fr: 'Quelle est la longueur totale du tunnel sous la Manche ?', en: 'How long is the Channel Tunnel in total?' },
      choices: [
        { fr: 'Environ 5 km', en: 'About 5 km' },
        { fr: 'Environ 50 km', en: 'About 50 km' },
        { fr: 'Environ 500 km', en: 'About 500 km' },
      ],
      answer: 1,
      explanation: { fr: '50,45 km exactement, dont 37,9 km sous la mer.', en: 'Exactly 50.45 km, including 37.9 km under the sea.' },
    },
  },
  {
    id: 'la-navette',
    icon: 'train',
    minutes: 4,
    title: { fr: 'Votre navette', en: 'Your shuttle' },
    tagline: { fr: 'Folkestone – Coquelles en voiture… dans un train', en: 'Folkestone to Coquelles by car… inside a train' },
    sections: [
      {
        heading: { fr: '6 mai 1994 : l’inauguration', en: '6 May 1994: the opening' },
        body: {
          fr: 'La reine Elizabeth II et le président François Mitterrand inaugurent le tunnel. Peu après, les premières navettes transportent voitures, camions et autocars entre Folkestone et Coquelles, près de Calais.',
          en: 'Queen Elizabeth II and President François Mitterrand open the tunnel. Soon after, the first shuttles carry cars, lorries and coaches between Folkestone and Coquelles, near Calais.',
        },
      },
      {
        heading: { fr: 'On reste avec sa voiture', en: 'You stay with your car' },
        body: {
          fr: 'Dans la navette, les passagers restent avec leur véhicule pendant toute la traversée. Les voitures voyagent dans des wagons à deux étages ; les véhicules plus hauts, comme les autocars, dans des wagons à un seul étage.',
          en: 'On the shuttle, passengers stay with their vehicle for the whole crossing. Cars travel in double-deck wagons; taller vehicles such as coaches use single-deck wagons.',
        },
      },
      {
        heading: { fr: 'Environ 35 minutes', en: 'About 35 minutes' },
        body: {
          fr: 'Dans le tunnel, la navette roule jusqu’à 140 km/h. La traversée de quai à quai dure environ 35 minutes : juste le temps de visiter ce musée !',
          en: 'In the tunnel the shuttle runs at up to 140 km/h. The platform-to-platform crossing takes about 35 minutes: just enough time for this museum!',
        },
      },
    ],
    fact: {
      fr: 'En 1996, la Société américaine des ingénieurs civils a classé le tunnel sous la Manche parmi les sept merveilles du monde moderne.',
      en: 'In 1996 the American Society of Civil Engineers named the Channel Tunnel one of the seven wonders of the modern world.',
    },
    quiz: {
      question: { fr: 'Qui a inauguré le tunnel en 1994 ?', en: 'Who opened the tunnel in 1994?' },
      choices: [
        { fr: 'Napoléon et la reine Victoria', en: 'Napoleon and Queen Victoria' },
        { fr: 'Deux astronautes', en: 'Two astronauts' },
        { fr: 'La reine Elizabeth II et François Mitterrand', en: 'Queen Elizabeth II and François Mitterrand' },
      ],
      answer: 2,
      explanation: { fr: 'Les chefs d’État des deux pays ont ouvert le tunnel ensemble le 6 mai 1994.', en: 'The heads of state of both countries opened the tunnel together on 6 May 1994.' },
    },
  },
  {
    id: 'sous-la-mer',
    icon: 'waves',
    minutes: 4,
    title: { fr: 'Au-dessus de vous, la mer', en: 'Above you, the sea' },
    tagline: { fr: 'Le détroit, ses navires et sa craie', en: 'The strait, its ships and its chalk' },
    sections: [
      {
        heading: { fr: 'Un détroit très fréquenté', en: 'A very busy strait' },
        body: {
          fr: 'Au plus étroit, entre Douvres et le cap Gris-Nez, la Manche ne mesure qu’environ 33 km. C’est l’une des routes maritimes les plus fréquentées du monde : des centaines de navires passent chaque jour au-dessus de vous.',
          en: 'At its narrowest, between Dover and Cap Gris-Nez, the Channel is only about 33 km wide. It is one of the busiest shipping lanes in the world: hundreds of ships pass above you every day.',
        },
      },
      {
        heading: { fr: 'Une roche faite de minuscules coquilles', en: 'A rock made of tiny shells' },
        body: {
          fr: 'La craie s’est formée il y a des dizaines de millions d’années, au fond d’une mer chaude, à partir de squelettes d’algues microscopiques. Les falaises blanches de Douvres et le cap Blanc-Nez sont faits de la même craie.',
          en: 'Chalk formed tens of millions of years ago at the bottom of a warm sea, from the skeletons of microscopic algae. The White Cliffs of Dover and Cap Blanc-Nez are made of the same chalk.',
        },
      },
      {
        heading: { fr: 'Quand on allait en Angleterre à pied', en: 'When you could walk to England' },
        body: {
          fr: 'Pendant la dernière ère glaciaire, le niveau de la mer était beaucoup plus bas : on pouvait marcher jusqu’en Grande-Bretagne. La mer a recouvert ce passage il y a environ 8 000 ans.',
          en: 'During the last Ice Age the sea level was much lower, so people could walk to Great Britain. The sea covered that land about 8,000 years ago.',
        },
      },
    ],
    fact: {
      fr: 'Les falaises de part et d’autre du détroit se ressemblent tant… parce qu’elles faisaient autrefois partie du même paysage.',
      en: 'The cliffs on either side of the strait look so alike… because they were once part of the same landscape.',
    },
    quiz: {
      question: { fr: 'De quoi la craie est-elle faite ?', en: 'What is chalk made of?' },
      choices: [
        { fr: 'De sable du désert', en: 'Desert sand' },
        { fr: 'De squelettes d’algues microscopiques', en: 'Skeletons of microscopic algae' },
        { fr: 'De lave refroidie', en: 'Cooled lava' },
      ],
      answer: 1,
      explanation: { fr: 'Des milliards de minuscules plaques calcaires se sont accumulées au fond de la mer.', en: 'Billions of tiny limestone plates piled up on the seabed.' },
    },
  },
  {
    id: 'les-gardiens',
    icon: 'shield',
    minutes: 4,
    title: { fr: 'Les gardiens du tunnel', en: 'The tunnel’s guardians' },
    tagline: { fr: 'Sécurité, fraîcheur et surveillance jour et nuit', en: 'Safety, cooling and round-the-clock watch' },
    sections: [
      {
        heading: { fr: 'Un tunnel refuge', en: 'A safe-haven tunnel' },
        body: {
          fr: 'Le tunnel de service sert aux équipes de maintenance et de secours, qui y circulent dans des véhicules spéciaux. L’air y est maintenu à une pression un peu plus forte que dans les tunnels ferroviaires : en cas d’incendie, la fumée ne peut pas y entrer.',
          en: 'The service tunnel is used by maintenance and rescue teams, who drive special vehicles in it. Its air is kept at slightly higher pressure than in the rail tunnels, so in a fire, smoke cannot get in.',
        },
      },
      {
        heading: { fr: 'Garder le tunnel au frais', en: 'Keeping the tunnel cool' },
        body: {
          fr: 'Les trains réchauffent l’air en roulant. Des conduites d’eau glacée, alimentées par des usines de refroidissement de chaque côté de la Manche, longent les tunnels ferroviaires pour évacuer cette chaleur.',
          en: 'Trains warm the air as they run. Chilled-water pipes, fed by cooling plants on each side of the Channel, run along the rail tunnels to carry that heat away.',
        },
      },
      {
        heading: { fr: 'Des yeux partout', en: 'Eyes everywhere' },
        body: {
          fr: 'Des centres de contrôle, côté anglais et côté français, surveillent les trains, l’air et les équipements 24 heures sur 24. Des stations spéciales permettent aussi de combattre un incendie directement dans le tunnel.',
          en: 'Control centres on the English and French sides monitor trains, air and equipment 24 hours a day. Special stations also make it possible to fight a fire directly inside the tunnel.',
        },
      },
    ],
    fact: {
      fr: 'Tous les 375 mètres, une porte mène au tunnel de service : il y a toujours un refuge tout proche.',
      en: 'Every 375 metres a door leads to the service tunnel: there is always a safe place close by.',
    },
    quiz: {
      question: { fr: 'Pourquoi l’air du tunnel de service est-il à une pression plus forte ?', en: 'Why is the service tunnel’s air kept at higher pressure?' },
      choices: [
        { fr: 'Pour empêcher la fumée d’entrer', en: 'To keep smoke out' },
        { fr: 'Pour faire avancer les trains', en: 'To push the trains along' },
        { fr: 'Pour faire des bulles', en: 'To make bubbles' },
      ],
      answer: 0,
      explanation: { fr: 'L’air s’échappe vers l’extérieur du refuge, jamais l’inverse : la fumée reste dehors.', en: 'Air flows out of the safe haven, never in, so smoke stays outside.' },
    },
  },
]

export const findExhibit = (id: string | undefined) => EXHIBITS.find((e) => e.id === id)
