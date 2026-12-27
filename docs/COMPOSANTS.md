# Composants tiers

## Chargés depuis un autre site

<!-- tableau : début (node tests/outils/composants.js --ecrire) -->

| Adresse | Version | `integrity` | Fichiers |
|---|---|---|---|
| `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js` | **non figée** | **non** | 30 |
| `https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css` | figée | **non** | 3 |
| `https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js` | figée | **non** | 3 |
| `https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700&family=Playfair+Display:ital,wght@0,700;0,800;1,700&display=swap` | service, sans version | sans objet | 1 |
| `https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@400;700;800&display=swap` | service, sans version | sans objet | 1 |
| `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Playfair+Display:wght@700;800&display=swap` | service, sans version | sans objet | 20 |
| `https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;800&family=Playfair+Display:wght@700;800&display=swap` | service, sans version | sans objet | 4 |
| `https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=DM+Sans:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap` | service, sans version | sans objet | 17 |
| `https://unpkg.com/leaflet@1.9.4/dist/leaflet.css` | figée | **non** | 1 |
| `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js` | figée | **non** | 1 |

<!-- tableau : fin -->

Le contrôle continu échoue si ce tableau ne correspond plus aux pages.

### À faire : figer et vérifier

`integrity` permet au navigateur de refuser un fichier modifié chez le fournisseur. Aucun composant n’en a. Les empreintes n’ont pas été ajoutées ici, faute d’avoir pu lire les fichiers à leur source : une empreinte fausse bloquerait les cartes ou la connexion.

1. Choisir une version exacte de `supabase-js` et l’écrire à la place de `@2` dans les pages et dans `projet/benevole.js`. Prendre un fichier présent dans le paquet : jsDelivr ne garantit pas l’empreinte des `.min.js` qu’il fabrique.
2. `node tests/outils/composants.js --empreintes` (télécharge les fichiers) et reporter les attributs.
3. `node tests/outils/composants.js --ecrire`, puis essayer la connexion et les cartes.

Autre solution, qui évite aussi d’envoyer l’adresse IP des visiteurs à ces fournisseurs : copier ces fichiers dans le site, comme pdf.js.

## Copiés dans le dépôt

| Composant | Version | Emplacement | Licence |
|---|---|---|---|
| pdf.js (Mozilla) | 3.11.174 | `donor/assets/pdfjs/` | Apache-2.0 |
| Poppins | non indiquée | `api/fonts/` | OFL (`OFL.txt`) |

pdf.js 3.11.174 est touché par CVE-2024-4367, corrigé en 4.2.67. Le site n’ouvre que son propre PDF, avec `isEvalSupported: false`.

## Services

Anthropic (assistants), Supabase (comptes, base, photos), formsubmit.co (formulaire de contact), OpenStreetMap (fonds de carte), blutspende.ch, hug.ch et Google Actualités (données lues par le serveur).

## Outils de développement

Jamais mis en ligne. `package.json` : ESLint 10.1.0, Playwright 1.63.0. `donor/tools/questionnaire-hug/package.json` : pdf-parse 1.1.1, pdf-lib 1.17.1, pdfjs-dist 3.11.174. Actions GitHub : `actions/checkout@v4`, `actions/setup-node@v4`. Le fichier de verrouillage `package-lock.json` est ignoré par `.gitignore` : le créer et le suivre rendrait les contrôles reproductibles.
