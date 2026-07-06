#!/usr/bin/env bash
#
# DropDatabase.sh — recrée la base SQLite à ZÉRO, proprement.
#
# Ordre IMPORTANT : on arrête d'abord le serveur qui tient le fichier ouvert.
# Supprimer / recréer le .sqlite pendant qu'un serveur tourne laisse sa
# connexion pointer sur l'ancien fichier disparu → SQLite passe en lecture
# seule et renvoie « SQLITE_READONLY_DBMOVED » (erreurs 500 à l'écriture).
#
# Usage : ./DropDatabase.sh   (puis relancer « npm run server »)

set -euo pipefail

# Se placer dans le dossier du script, quel que soit l'endroit d'où on l'appelle.
cd "$(dirname "$0")"

DB_FILE="database/database.sqlite"

echo "→ Arrêt des serveurs en cours (tsx server/index.ts)…"
# `|| true` : aucun serveur lancé n'est pas une erreur.
pkill -f "tsx server/index.ts" || true
# Laisser le port 3001 se libérer avant de recréer la base.
sleep 1

echo "→ Suppression de $DB_FILE…"
rm -f "$DB_FILE"

echo "→ Recréation du schéma (npm run db:init)…"
npm run db:init

echo "✅ Base recréée. Lance maintenant : npm run server"
