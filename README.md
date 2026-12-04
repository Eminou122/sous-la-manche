# SOUS LA MANCHE

**Nuit de l'Info 2026 · Défi Getlink Eurotunnel « Mission sous la Manche »**

🔗 **Application : https://sous-la-manche.vercel.app**
🎛️ **Démonstration jury : https://sous-la-manche.vercel.app/jury**

SOUS LA MANCHE est le mode « Traversée sous la Manche » de notre équipe : une application qui accompagne les familles pendant les 35 minutes du Shuttle Folkestone → Coquelles, et qui reste utile, claire et agréable quand le réseau se dégrade puis disparaît dans le tunnel.

## Lien avec notre projet principal

Notre projet pour le sujet national 2026 est **CHRONOS 2046, le musée de demain** : https://chronos-eroom.web.app

SOUS LA MANCHE prolonge son idée : un **musée embarqué** consacré à une grande aventure humaine, le tunnel sous la Manche, à visiter pendant la traversée, même sans réseau. Les deux projets sont développés et déployés séparément, ce que les organisateurs ont confirmé comme acceptable. Un lien « Retour à CHRONOS 2046 » figure sur l'accueil et sur la page d'arrivée de l'application.

## Les cinq événements du défi

| Moment | Événement | Ce que fait l'application |
|---|---|---|
| 00:00 | 🇬🇧 Contrôle britannique | L'interface passe en anglais. Un bouton « Undo: keep French » reste disponible 10 secondes. |
| 07:00 | 🌑 Passage dans le tunnel | Le réseau simulé est coupé et toute l'interface passe en mode sombre (bleu nuit, aux couleurs du mode clair). |
| 10:00 | 🌊 Remous sous la Manche | L'écran tremble légèrement et le téléphone vibre (ni l'un ni l'autre si le système demande moins d'animations) ; un bandeau signale la connexion dégradée. |
| 17:00 | 🎲 Pause en famille | La chasse au trésor s'ouvre : un jeu en famille (2 à 4 joueurs qui se passent le téléphone, ou tous ensemble) avec 5 défis variés hors ligne : vrai ou faux, frise à remettre en ordre, carte à toucher, énigme et lettres mêlées. Les réponses se cachent dans le musée. La carte d'annonce propose « Jouer maintenant » pour y aller en un geste. |
| 27:00 | 🇫🇷 Retour côté français | Retour au français, au réseau et au mode clair. |
| 35:00 | Arrivée | Page d'arrivée avec un souvenir de traversée. |

Chaque événement s'annonce par une carte illustrée avec un titre et une phrase simple. Les horaires sont des choix de scénario, pas des horaires officiels Getlink.

## Conformité au défi

| Élément attendu | Dans l'application |
|---|---|
| Fonctionnement hors connexion ou très dégradé | Service worker : toute l'application (musée, chasse, traversée) se recharge et fonctionne sans réseau. Testé avec de vrais rechargements hors ligne. |
| Maintien des fonctionnalités essentielles | Rien ne dépend du réseau : progression, musée, jeux et souvenir sont gardés sur l'appareil. |
| Réaction à plusieurs événements de la traversée | Les 5 événements du sujet (tableau ci-dessus), déclenchés par l'horloge de la traversée ou depuis `/jury`. |
| Messages clairs, compréhension immédiate | Une carte illustrée par événement (titre + une phrase), deux indicateurs séparés « connexion réelle » / « réseau simulé », bandeau de connexion dégradée, et un message rassurant dès que l'appareil perd vraiment le réseau. |
| Intégration cohérente avec le sujet principal | Un musée embarqué dans l'esprit de CHRONOS 2046, avec un lien « Retour à CHRONOS 2046 ». |
| Usage familial et bilingue | Chasse au trésor à plusieurs joueurs, quiz étoilés, interface entière en français et en anglais. |

L'activité « Pause en famille » couvre les quatre formes citées par le sujet : quiz (une question par salle), mini-jeux (frise, carte, lettres mêlées), chasse au trésor et défi bilingue (le mot secret est CRAIE en français, CHALK en anglais).

## Ce qu'on peut faire

- **Préparer le mode hors ligne** (`/prepare`) : l'application vérifie réellement que tous ses fichiers sont enregistrés avant d'annoncer « Prêt hors ligne ».
- **Suivre la traversée** (`/crossing`) : chronomètre, progression, prochaine étape et frise des événements. Le train dessiné avance avec la traversée, et rejoint aussitôt le dernier événement déclenché depuis `/jury`.
- **Visiter le musée embarqué** (`/crossing/museum`) : 6 salles sur l'histoire du tunnel, chacune avec un « Le saviez-vous ? » et un quiz. Juste du premier coup = 1 étoile.
- **Jouer à la chasse au trésor** (`/crossing/hunt`) : 5 défis sur la carte du tunnel, chacun révèle une lettre du mot secret (la frise se remplit case par case, du plus ancien au plus récent). Points par joueur, indice contre 1 point, tableau des scores à la fin.
- **Arriver** (`/arrival`) : un ticket souvenir avec les salles visitées, les bonnes réponses et le mot trouvé.
- **Tout en français et en anglais**, avec le choix de langue conservé.

## Démonstration en 2 minutes

1. Ouvrir https://sous-la-manche.vercel.app/prepare et cliquer « Vérifier la disponibilité hors ligne ».
2. Ouvrir https://sous-la-manche.vercel.app/jury et cliquer « Démarrer une traversée ».
3. Ouvrir la vue passager dans un autre onglet (bouton « Ouvrir la vue passager »).
4. Depuis le panneau jury, déclencher les événements dans n'importe quel ordre, ou passer l'horloge en ×60 : la vue passager réagit en direct (une seule carte d'annonce à la fois : la plus récente).
5. Pour tester le vrai hors ligne : couper le réseau (mode avion ou outils de développement), recharger la page et naviguer. Tout continue de fonctionner.

## Hors ligne et connexion dégradée

- Un service worker enregistre toute l'application à l'installation. La liste des fichiers et le numéro de version sont générés à chaque build.
- Rechargement et navigation fonctionnent sans réseau. La progression (traversée, musée, chasse) est conservée sur l'appareil, sans compte ni serveur.
- Si l'appareil perd vraiment le réseau, un message l'annonce clairement et rassure : musée, chasse et progression continuent de fonctionner.
- Deux indicateurs distincts : la **connexion réelle** de l'appareil, mesurée par une petite requête jamais servie depuis le cache, et le **réseau simulé** de la traversée.
- Une nouvelle version n'est installée que sur demande, jamais pendant une traversée.

## Accessibilité

Lien d'évitement, une seule navigation principale, annonces pour lecteurs d'écran, focus visible, animations coupées si le système le demande, thème contrasté automatique, aucune violation axe-core sur les pages testées.

## Technique

React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router. Polices Geist et Geist Mono hébergées avec l'application (licence OFL) et enregistrées pour le hors ligne. Aucun backend : tout fonctionne dans le navigateur. Hébergement Vercel.

Tests : 120 tests unitaires (Vitest) et 30 tests de bout en bout (Playwright, Chromium), dont de vrais rechargements hors ligne et des contrôles d'accessibilité.

## Équipe Ashnan Devs

| Contributeur | Contributions principales |
|---|---|
| [Eminou122](https://github.com/Eminou122) | Refonte de l'interface, musée et quiz étoilés, chasse au trésor en famille, mode sombre bleu nuit, documentation jury |
| [abdallahi-abou-ba](https://github.com/abdallahi-abou-ba) | Socle de l'application, hors ligne (service worker), moteur de traversée, événements, langues, panneau jury, tests |
| [itsoussamax1](https://github.com/itsoussamax1) | Annonces de traversée plus claires (« Jouer maintenant », vibration), message en cas de vraie perte de réseau, polices Geist, badges d'état compacts, finitions visuelles |

## Développement

Node.js 22 ou plus récent.

| Commande | Rôle |
|---|---|
| `npm install` | Installer les dépendances |
| `npm run dev` | Serveur de développement (sans service worker) |
| `npm run build` | Vérification TypeScript, build Vite, puis injection de la liste de fichiers dans `dist/sw.js` |
| `npm run serve` | Servir `dist/` localement avec les mêmes règles que `vercel.json` (port 4173) |
| `npm test` | Tests unitaires (Vitest) |
| `npm run test:e2e` | Tests de bout en bout (Playwright, Chromium) |

Pour lancer les tests de bout en bout sur un déploiement : `BASE_URL=https://<url> npm run test:e2e` (les tests qui exigent le serveur local sont ignorés).

Notes de conception : [docs/MILESTONE-0.md](docs/MILESTONE-0.md) (hors ligne) et [docs/MILESTONE-1.md](docs/MILESTONE-1.md) (moteur de traversée, événements, langue, panneau jury).
