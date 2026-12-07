# Clario — application mobile Android

Clario est une interface mobile-first pour apprendre à utiliser Android simplement, à son rythme.

## Interface
- Accueil avec reprise du parcours et aperçu de la progression.
- Bibliothèque de leçons avec recherche et navigation par modules.
- Écran de lecture confortable, avec contenu pédagogique existant.
- Progression enregistrée localement.
- Réglages : thème sombre et taille de texte.
- Navigation inférieure adaptée aux téléphones.
- Mode PWA installable depuis un navigateur Android compatible.

## Technologie
- HTML, CSS et JavaScript natifs.
- Aucun framework et aucune étape de compilation.
- Fonctionne avec VS Code Live Server pour le développement.
- Service worker pour la mise en cache des ressources et un usage hors ligne après première visite.

## Contenu pédagogique
Les fichiers `lessons.js` et `lessons-m1.js` à `lessons-m10.js` définissent `window.MODULES` et `window.CONTENT`. Ils sont chargés directement par `index.html`. Le contenu des leçons est conservé séparément de l'interface.

## Tester en local
1. Ouvrir le dossier dans VS Code.
2. Lancer `index.html` avec Live Server.
3. Tester la navigation, la recherche, la progression et les réglages.

## Déploiement web
Dans GitHub : **Settings → Pages → Deploy from a branch**, sélectionner `main` et le dossier `/ (root)`.

## Publication Google Play
Cette version constitue la base de l'interface web/PWA. Une publication sur Google Play nécessitera une étape supplémentaire de packaging Android (par exemple une Trusted Web Activity ou une application native), ainsi que les contrôles de qualité, les éléments graphiques et la fiche Play Store.