#!/usr/bin/env bash
# Rejoue les scripts de supabase/ sur une base PostgreSQL jetable, sans réseau, puis vérifie les droits.
# 1. scripts en service : règles communes et défauts constatés ; 2. avec la proposition : règles communes et corrections.
set -euo pipefail
cd "$(dirname "$0")/../.."
BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin | sort -V | tail -1)}"
DIR="$(mktemp -d)"
EXEC=()
if [ "$(id -u)" = 0 ]; then chown postgres "$DIR"; EXEC=(runuser -u postgres --); fi
arreter() { "${EXEC[@]}" "$BIN/pg_ctl" -D "$DIR/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"; }
trap arreter EXIT
"${EXEC[@]}" "$BIN/initdb" -D "$DIR/data" -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
"${EXEC[@]}" "$BIN/pg_ctl" -D "$DIR/data" -w -o "-k $DIR -c listen_addresses='' -c timezone=UTC" -l "$DIR/log" start >/dev/null

# Ordre d'exécution documenté dans les en-têtes des scripts. Les deux scripts « notification » demandent pg_net et ne sont pas rejoués.
SCRIPTS=(schema 2026-09-08-activation-automatique 2026-09-08-multi-espaces 2026-09-08-nda-hebergement 2026-09-08-role-developpeur 2026-09-09-cycle-du-don
  2026-09-09-retirer-acces 2026-09-30-profils 2026-11-27-recits 2026-12-02-recits-participation 2026-12-02-recits-relecture-modification 2026-12-02-annonces-audits 2026-12-02-benevoles 2026-12-14-recits-traductions)

base() { # $1 : nom ; suite : fichiers
  local nom="$1"; shift
  "${EXEC[@]}" "$BIN/createdb" -h "$DIR" -U postgres "$nom"
  for f in "$@"; do
    "${EXEC[@]}" "$BIN/psql" -h "$DIR" -U postgres -d "$nom" -v ON_ERROR_STOP=1 -q -o /dev/null < "$f" 2> "$DIR/sortie" || { grep -v '^NOTICE:  ok' "$DIR/sortie"; echo "Échec : $f ($nom)"; exit 1; }
    grep -oE 'ok : .*' "$DIR/sortie" || true
  done
}
EN_SERVICE=("${SCRIPTS[@]/#/supabase/}"); EN_SERVICE=("${EN_SERVICE[@]/%/.sql}")
echo "== Scripts en service"
base en_service tests/sql/doublure-supabase.sql "${EN_SERVICE[@]}" tests/sql/outils.sql tests/sql/commun.sql tests/sql/constats.sql
echo "== Avec la proposition de durcissement (rejouée deux fois)"
"${EXEC[@]}" "$BIN/psql" -h "$DIR" -U postgres -q -c 'drop database en_service' -c 'drop role anon, authenticated, service_role' >/dev/null
P=supabase/2026-12-27-durcissement.sql
base proposition tests/sql/doublure-supabase.sql "${EN_SERVICE[@]}" tests/sql/outils.sql tests/sql/commun.sql "$P" "$P" tests/sql/commun.sql tests/sql/proposition.sql
echo "Base : toutes les vérifications sont passées."
