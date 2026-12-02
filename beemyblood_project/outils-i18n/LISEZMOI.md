# Traductions de BeeMyBlood

Le site est écrit en français. Les pages qui chargent `i18n/i18n.js` affichent un sélecteur de langue (français, anglais, allemand, italien, romanche) et remplacent chaque texte français connu par sa traduction, lue dans `sites/beemyblood.ch/i18n/<langue>.json`. Un texte inconnu reste en français.

Pour traduire une page :
1. Ajouter dans son `<head>` : `<script src="[chemin]/i18n/i18n.js" data-version="AAAAMMJJx"></script>`.
2. Ouvrir la page avec `?lang=en` et lancer `bmbI18n.manquants()` dans la console : la liste des textes encore en français.
3. Ajouter ces textes dans un fichier `traductions-NN-nom.js` de ce dossier : clé = texte français exact, valeur = [anglais, allemand, italien, romanche]. Les `{0}`, `{1}` marquent un nom ou une date insérés par la page.
   Pour un espace volumineux (donneur, receveur, professionnel), nommer le lot `traductions-NN-@espace-nom.js` (`@donor`, `@receiver`, `@pro`) et ajouter `data-espace="espace"` à la balise `<script src=".../i18n/i18n.js">` des pages de cet espace : ses textes vont dans un dictionnaire à part (`i18n/espace.<langue>.json`), que les autres pages ne chargent pas.
4. `node assembler.js`, puis changer `data-version` sur les pages pour forcer le rechargement.

Pages traduites : accueil, Récits, portail professionnel (`pro/`, lots 23 à 32, glossaire dans `GLOSSAIRE_PRO.md`). Le reste du site (page projet, espaces donneur, receveur et professionnel) suit par lots.

Les traductions sont produites avec une IA. Une relecture par une personne de langue maternelle est à prévoir, en priorité pour le romanche (rumantsch grischun).
