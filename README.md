# Clario — application Android

Interface mobile-first pour Clario, conçue comme une vraie application Android : navigation inférieure, accueil, catalogue avec recherche, progression et lecture des leçons.

## Stack
- HTML, CSS et JavaScript natifs
- PWA installable depuis Chrome sur Android
- Progression enregistrée localement sur l'appareil
- Aucun framework ni étape de compilation

## Déploiement GitHub Pages
Dans **Settings → Pages**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`.

## Installation Android
Ouvrir l'URL GitHub Pages dans Chrome, puis menu ⋮ → **Installer l'application**.

## Sources des leçons
L'interface attend les fichiers de données suivants à la racine :
`lessons.js`, puis `lessons-m1.js` à `lessons-m10.js`.
Ils définissent `window.MODULES` et `window.CONTENT`. Le projet source complet fourni séparément doit être synchronisé avec ces fichiers pour afficher les leçons et leur contenu.
