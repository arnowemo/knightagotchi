# Les Terres Maudites

Jeu de compagnon virtuel dark fantasy, conçu pour Android sous forme de PWA installable.

## Installer le jeu

Le projet propose une version web installable (PWA) et une application Android native embarquant le jeu.

### APK Android

Les compilations debug sont générées automatiquement par GitHub Actions sur la branche `rebuild/les-terres-maudites`. Ouvrir l’onglet Actions, choisir le dernier workflow « Build Android APK », puis télécharger l’artefact `les-terres-maudites-debug-apk`.

### Version 0.5.0 — sauvegardes fiabilisées

- Validation et normalisation des sauvegardes au chargement et à l’import : statistiques bornées, région vérifiée, nom et journal limités.
- Les codes de sauvegarde incorrects ou incomplets ne peuvent plus injecter des valeurs incohérentes dans la progression.
- Cache hors ligne renouvelé pour forcer la récupération de la nouvelle version.

### Version 0.4.0 — décors vectoriels et combat

- Illustrations vectorielles redimensionnables pour les régions, sans pixellisation liée à l’agrandissement.
- Nouveau décor du Refuge des Cendres et suppression des titres incrustés dans les scènes.
- Garde en combat corrigée : elle réduit désormais les dégâts reçus au prochain échange, sans augmenter artificiellement les dégâts d’attaque.
- Cache hors ligne actualisé pour les nouveaux décors.

### Direction artistique 0.3.0

- Interface Tamagotchi remaniée pour mobile, avec humeur et accès rapide aux régions.
- Corvin possède un sprite-sheet pixel art original de 16 poses, animé selon ses actions.
- Nouveau décor illustré pour le refuge et palette gothique retravaillée.

## Jouer sur Android
1. Publier le dépôt avec GitHub Pages (source : branche `rebuild/les-terres-maudites`, dossier racine).
2. Ouvrir l'URL HTTPS dans Chrome ou Samsung Internet.
3. Choisir « Installer l'application » ou « Ajouter à l'écran d'accueil ».

## Fonctionnalités
- Compagnon Corvin avec faim, énergie, vitalité et lien affectif.
- Rituels : nourrir, reposer, réconforter et entraîner.
- Exploration, combat au tour par tour, expérience et récompenses.
- Régions déblocables, journal d'aventure et progression persistante.
- Sauvegarde locale et cache hors ligne via service worker.

La progression reste sur l'appareil et n'est pas synchronisée entre plusieurs appareils.

## Progression étendue
- Contrat quotidien : vaincre deux créatures pour obtenir couronnes et expérience.
- Boutique de consommables et forge d'arme évolutive.
- Armure et lame améliorables, bonus de défense et d'attaque.
- Renommer le compagnon et activer un petit motif sonore.
- Quatre régions, dont les Catacombes du Serment et leur boss final.
- Ambiances animées : pluie noire, brume et cendres.
- Sprites du chevalier animés selon ses actions.
- Export et import de sauvegarde par code.
