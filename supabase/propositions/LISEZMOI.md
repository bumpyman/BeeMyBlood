# Propositions pour la base

Les scripts de ce dossier **n'ont pas été appliqués** à la base en service. Chacun attend une décision de la direction du projet.

| Fichier | Contenu | État |
|---|---|---|
| `2026-12-23-durcissement.sql` | Droits d'exécution, espace « développeur », journal d'audit vérifiable, freins contre les dépôts en masse | proposé, essayé en local seulement |

Constats et preuves : `docs/SECURITE.md`. Essai local sur une base PostgreSQL jetable : `bash tests/sql/lancer.sh`.

Une fois un script appliqué, le déplacer dans `supabase/` avec sa date d'application et compléter `CHANGELOG.md`.
