# Base de données SQLite

Documentation de la base SQLite utilisée par le backend de NewApp.

## Vue d'ensemble

- **Moteur** : SQLite, via le driver [`better-sqlite3`](https://github.com/WiseLibs/better-sqlite3) (accès synchrone).
- **Fichier** : `./database/database.sqlite` (chemin relatif au dossier de lancement du serveur — voir [connection.ts](../src/db/connection.ts)).
- **Périmètre** : une seule table applicative, `jours_feries`. Ces jours fériés servent de référence pour la génération du salaire au jour (voir [explication-salaire-au-jour.md](explication-salaire-au-jour.md)).

## Organisation du code

Tout l'accès base vit dans [src/db/](../src/db/) :

| Fichier | Rôle |
| --- | --- |
| [connection.ts](../src/db/connection.ts) | Ouvre la connexion et exporte l'instance `db`. |
| [schema.ts](../src/db/schema.ts) | `createTables()` — crée la table si elle n'existe pas (`CREATE TABLE IF NOT EXISTS`). |
| [migrations.ts](../src/db/migrations.ts) | `runMigrations()` — fait évoluer une table déjà créée, de façon **idempotente**. |
| [init.ts](../src/db/init.ts) | Point d'entrée : appelle `createTables()` puis `runMigrations()` au démarrage. |
| [queries.ts](../src/db/queries.ts) | Toutes les requêtes SQL (CRUD + réinitialisation), sous forme de constantes. |
| [gateway.ts](../src/db/gateway.ts) | Couche d'accès : fonctions TypeScript qui exécutent les requêtes et typent les résultats. |

**Ordre au démarrage** ([init.ts](../src/db/init.ts)) :

1. `createTables()` — ne fait rien si la table existe déjà (base non vierge).
2. `runMigrations()` — s'exécute à **chaque** démarrage ; doit rester idempotent.

## Table `jours_feries`

Schéma SQL réel (issu de `.schema`) :

```sql
CREATE TABLE jours_feries (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  libelle       TEXT NOT NULL,
  date_debut    TEXT NOT NULL,
  date_fin      TEXT NOT NULL,
  date_creation TEXT DEFAULT CURRENT_TIMESTAMP,
  date          TEXT
);
```

### Colonnes

| Colonne | Type | Contraintes | Rôle |
| --- | --- | --- | --- |
| `id` | INTEGER | PK, AUTOINCREMENT | Identifiant unique de la ligne. |
| `libelle` | TEXT | NOT NULL | Nom du jour férié (ex. « Fête du travail »). |
| `date` | TEXT | (ajoutée par migration) | **Date de référence** du jour férié, format `YYYY-MM-DD`. C'est la colonne utilisée pour la génération de salaire au jour. |
| `date_debut` | TEXT | NOT NULL | Ancien modèle « intervalle ». Conservée pour compatibilité ; à défaut, recopie `date`. |
| `date_fin` | TEXT | NOT NULL | Ancien modèle « intervalle ». Conservée pour compatibilité ; à défaut, recopie `date`. |
| `date_creation` | TEXT | DEFAULT `CURRENT_TIMESTAMP` | Horodatage d'insertion de la ligne. |

> **Historique du modèle** — À l'origine, un jour férié était un **intervalle** (`date_debut` / `date_fin`). Le modèle est passé à une **date unique** (`date`). Les colonnes d'intervalle restent présentes pour ne pas casser les anciennes données ni l'ancien formulaire ; la colonne `date` fait désormais autorité.

### Format des dates

- `date`, `date_debut`, `date_fin` : chaîne `YYYY-MM-DD` (ex. `2024-02-14`).
- `date_creation` : horodatage SQLite `YYYY-MM-DD HH:MM:SS` (UTC, via `CURRENT_TIMESTAMP`).

### Index

Aucun index explicite n'est défini (hors la clé primaire `id`).

## Migration `date`

Définie dans [migrations.ts](../src/db/migrations.ts), rejouée à chaque démarrage :

1. Ajoute la colonne `date` si elle est absente (`ALTER TABLE … ADD COLUMN`).
2. Initialise `date = date_debut` pour toutes les lignes où `date` est `NULL` ou vide.

Idempotence assurée par le test `columnExists(...)` et par la clause `WHERE date IS NULL OR date = ''`.

## Requêtes disponibles

Constantes définies dans [queries.ts](../src/db/queries.ts), exposées via [gateway.ts](../src/db/gateway.ts) :

| Fonction (gateway) | Requête | Description |
| --- | --- | --- |
| `getAllJoursFeries()` | `SELECT_ALL_JOURS_FERIES` | Tous les jours fériés, triés par `date` croissante. |
| `getJourFerieById(id)` | `SELECT_JOUR_FERIE_BY_ID` | Un jour férié par `id`. |
| `getJoursFeriesByMoisAnnee(mois, annee)` | `SELECT_JOUR_FERIE_BY_MOIS_ANNEE` | Jours fériés d'un mois/année, filtrés via `strftime('%m'/'%Y', date)`. Paramètres : `'MM'` et `'YYYY'`. |
| `createJourFerie(input)` | `INSERT_JOUR_FERIE` | Insère une ligne. `dateDebut`/`dateFin` retombent sur `date` si absents. |
| `updateJourFerie(id, input)` | `UPDATE_JOUR_FERIE` | Met à jour libellé + dates d'une ligne. |
| `deleteJourFerie(id)` | `DELETE_JOUR_FERIE` | Supprime une ligne par `id`. |
| `resetDatabase()` | `DELETE_ALL_JOURS_FERIES` + `RESET_SEQUENCES` | Vide la table et remet le compteur AUTOINCREMENT à 0. Exécuté dans une **transaction**. |

### Types (gateway.ts)

```ts
type JourFerieRow = {
  id: number
  libelle: string
  date: string
  date_debut: string
  date_fin: string
  date_creation: string
}

type JourFerieInput = {
  libelle: string
  date: string
  dateDebut?: string   // défaut : date
  dateFin?: string     // défaut : date
}
```

## Réinitialisation

`resetDatabase()` ([gateway.ts](../src/db/gateway.ts)) :

- Supprime **toutes** les lignes de `jours_feries` (`DELETE`, la structure est conservée).
- Remet le compteur AUTOINCREMENT à zéro en supprimant l'entrée de `sqlite_sequence` (les prochains `id` repartent de 1).
- L'ensemble s'exécute dans une transaction : soit tout est vidé, soit rien.

## Inspecter la base à la main

```bash
# Depuis NewApp/
sqlite3 database/database.sqlite

# Utile en session sqlite3 :
.tables                              -- lister les tables
.schema jours_feries                 -- voir le schéma
SELECT * FROM jours_feries ORDER BY date;
```
