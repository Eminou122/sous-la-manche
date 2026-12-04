# Restitution · Défi Getlink Eurotunnel « Mission sous la Manche »

Texte prêt à coller dans le formulaire de rendu du défi.

---

**Équipe :** [NOM DE L'ÉQUIPE]

**URL du projet qui répond au défi :** https://sous-la-manche.vercel.app

**Démonstration jury (déclencher les événements) :** https://sous-la-manche.vercel.app/jury

**Lien vers notre projet du sujet national (CHRONOS 2046, le musée de demain) :** https://chronos-eroom.web.app

**README**

SOUS LA MANCHE est notre mode « Traversée sous la Manche » : un musée embarqué sur l'histoire du tunnel et une chasse au trésor en famille, qui fonctionnent entièrement hors connexion pendant les 35 minutes du Shuttle. Les deux projets sont déployés séparément, comme accepté par les organisateurs ; l'application renvoie vers CHRONOS 2046 depuis l'accueil et l'arrivée.

Les 5 événements du sujet :
- 🇬🇧 Contrôle britannique (00:00) : l'interface passe en anglais (bouton « Undo » 10 s).
- 🌑 Passage dans le tunnel (07:00) : réseau simulé coupé, interface en mode sombre.
- 🌊 Remous sous la Manche (10:00) : l'écran tremble légèrement, bandeau de connexion dégradée.
- 🎲 Pause en famille (17:00) : la chasse au trésor s'ouvre (2 à 4 joueurs ou tous ensemble, 5 défis : vrai ou faux, frise, carte, énigme, lettres mêlées).
- 🇫🇷 Retour côté français (27:00) : retour au français, au réseau et au mode clair.

Hors connexion : un service worker enregistre toute l'application ; rechargement et navigation marchent sans réseau, la progression reste sur l'appareil. Deux indicateurs distincts : connexion réelle et réseau simulé.

Tester en 2 minutes :
1. Ouvrir https://sous-la-manche.vercel.app/prepare puis « Vérifier la disponibilité hors ligne ».
2. Ouvrir https://sous-la-manche.vercel.app/jury, « Démarrer une traversée », puis « Ouvrir la vue passager ».
3. Déclencher les événements depuis le panneau jury (ou horloge ×60) : la vue passager réagit en direct.
4. Couper le réseau (mode avion), recharger : tout continue de fonctionner.

Accessibilité : français et anglais, mode contrasté automatique, animations coupées si le système le demande, aucune violation axe-core sur les pages testées.
Technique : React 19, TypeScript, Vite, Tailwind CSS, sans backend. 117 tests unitaires et 30 tests de bout en bout.
