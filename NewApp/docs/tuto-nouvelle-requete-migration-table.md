# Tuto — ajouter une requête, une migration, une table

Ce guide décrit **où mettre quoi** pour trois besoins courants, en suivant
l'architecture réelle de NewApp. Le fil rouge est la table `jours_feries` (voir
[base-sqlite.md](base-sqlite.md)).

## L'architecture, de la base jusqu'au store

Le front (Vue, dans le navigateur) **ne peut pas** ouvrir SQLite directement. Il
passe par une petite API HTTP Node ([server/index.ts](../server/index.ts)). La
donnée traverse donc ces couches :

```
                 BACKEND (Node)                          FRONT (navigateur / Vue)
┌───────────────────────────────────────┐   ┌────────────────────────────────────────────┐
 SQLite                                       fetch()
   │                                            │
 queries.ts   ← les requêtes SQL (chaînes)    services/xxxService.ts  ← appelle l'API, mappe
   │                                            │
 gateway.ts   ← fonctions typées (exécutent)  mappers/XxxMapper.ts    ← API brut ↔ model
   │                                            │
 server/index.ts ← routes HTTP (CRUD REST)    stores/xxxStore.ts      ← état + actions Pinia
                                                │
                                              pages/**/*.vue          ← ne parle qu'au store
```

Règle d'or : **chaque couche ne parle qu'à la couche voisine**. Une page ne
`fetch` jamais, elle appelle le store ; le store appelle le service ; le service
appelle l'API ; l'API appelle le gateway ; le gateway exécute une requête.

Correspondance des types au fil des couches :

| Couche | Type | Fichier |
| --- | --- | --- |
| Ligne SQLite (snake_case) | `JourFerieRow` | [gateway.ts](../src/db/gateway.ts) |
| JSON brut renvoyé par l'API | `ApiJourFerie` | [types/ApiJourFerie.ts](../src/types/ApiJourFerie.ts) |
| Model métier (camelCase) | `JourFerie` | [models/JourFerie.ts](../src/models/JourFerie.ts) |
| Formulaire (saisie) | `JourFerieForm` | [models/JourFerie.ts](../src/models/JourFerie.ts) |

---

## 1. Ajouter une nouvelle requête (du SQL jusqu'au store)

Exemple : ajouter **« récupérer les jours fériés d'une année »** (`GET /jours-feries?annee=YYYY`).

Il faut toucher, dans l'ordre, **6 fichiers** (backend → front).

### Étape 1 — la requête SQL — [src/db/queries.ts](../src/db/queries.ts)

On ajoute une constante. Les valeurs variables sont des `?` (requêtes préparées,
jamais de concaténation de chaîne).

```ts
export const SELECT_JOURS_FERIES_BY_ANNEE = `
  SELECT id, libelle, date, date_debut, date_fin, date_creation
  FROM jours_feries
  WHERE strftime('%Y', date) = ?
  ORDER BY date ASC
`
```

### Étape 2 — la fonction gateway — [src/db/gateway.ts](../src/db/gateway.ts)

On importe la constante et on écrit la fonction typée qui l'exécute. `.all(...)`
pour une liste, `.get(...)` pour une ligne, `.run(...)` pour une écriture.

```ts
import { SELECT_JOURS_FERIES_BY_ANNEE } from './queries'

export function getJoursFeriesByAnnee(annee: string): JourFerieRow[] {
  return db.prepare(SELECT_JOURS_FERIES_BY_ANNEE).all(annee) as JourFerieRow[]
}
```

### Étape 3 — la route HTTP — [server/index.ts](../server/index.ts)

On expose la fonction dans le routeur. Ici, on branche un nouveau paramètre
`?annee=` sur la route existante `GET /jours-feries` :

```ts
// dans les imports du gateway
import { getJoursFeriesByAnnee } from '../src/db/gateway'

// dans le bloc `if (method === 'GET' && id === null) { ... }`
const annee = url.searchParams.get('annee')
if (annee && !mois) {
  sendJson(res, 200, getJoursFeriesByAnnee(annee))
  return
}
```

> Un nouvel **endpoint** (ex. `/statistiques`) plutôt qu'un paramètre ? On ajoute
> un bloc `if (segments[0] === '...')` en haut du `createServer`, comme
> `reinitialisation` (ligne 82).

### Étape 4 — le service front — [src/services/jourFerieService.ts](../src/services/jourFerieService.ts)

C'est ici (et seulement ici) qu'on fait `fetch`. Le service applique le mapper
et renvoie des **models**, jamais du brut API.

```ts
/** GET /jours-feries?annee=YYYY → jours fériés d'une année (model). */
export async function getJoursFeriesByAnnee(annee: string): Promise<JourFerie[]> {
  const response = await fetch(`${baseUrl()}?annee=${annee}`, {
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) {
    throw new Error(`Erreur API : ${response.status}`)
  }
  const data: ApiJourFerie[] = await response.json()
  return data.map(mapApiJourFerieToJourFerie)
}
```

### Étape 5 — le store Pinia — [src/stores/jourFerieStore.ts](../src/stores/jourFerieStore.ts)

Le store porte l'état (`loading`, `error`, …) et l'action. Une **lecture ciblée**
peut renvoyer directement le résultat sans écraser la liste globale (comme
`getJoursFeriesByMois`) :

```ts
import { getJoursFeriesByAnnee as getByAnneeApi } from '@/services/jourFerieService'

async function getJoursFeriesByAnnee(annee: string): Promise<JourFerie[]> {
  try {
    return await getByAnneeApi(annee)
  } catch (err) {
    error.value = 'Impossible de charger les jours fériés'
    console.error(err)
    return []
  }
}

// puis l'exposer dans le `return { ... }` du store
return { /* … */ getJoursFeriesByAnnee }
```

### Étape 6 — la page

La page appelle **uniquement** le store :

```ts
const store = useJourFerieStore()
const jours = await store.getJoursFeriesByAnnee('2024')
```

### Récap étape par étape

| # | Fichier | Ce qu'on ajoute |
| --- | --- | --- |
| 1 | [queries.ts](../src/db/queries.ts) | constante SQL avec des `?` |
| 2 | [gateway.ts](../src/db/gateway.ts) | fonction typée qui exécute la requête |
| 3 | [server/index.ts](../server/index.ts) | route / paramètre HTTP |
| 4 | [jourFerieService.ts](../src/services/jourFerieService.ts) | `fetch` + mapper |
| 5 | [jourFerieStore.ts](../src/stores/jourFerieStore.ts) | action + état |
| 6 | page `.vue` | appel au store |

> Écriture (POST/PUT) et non lecture ? Même chaîne, mais l'action du store
> **recharge la liste** après coup (`await loadJoursFeries()`) — voir
> `createJourFerie` dans le store.

---

## 2. Ajouter une migration

Une migration fait évoluer une table **déjà créée** sans détruire les données
(ajout de colonne, index, backfill). Tout se passe dans
[src/db/migrations.ts](../src/db/migrations.ts).

**Contrainte absolue : la migration est rejouée à CHAQUE démarrage.** Elle doit
donc être **idempotente** (relançable sans erreur ni double effet).

Exemple : ajouter une colonne `actif` (booléen, 0/1) qui vaut 1 par défaut.

```ts
export function runMigrations() {
  // … migrations existantes …

  // --- jours_feries : ajout d'un indicateur `actif`.
  if (!columnExists('jours_feries', 'actif')) {
    db.exec(`ALTER TABLE jours_feries ADD COLUMN actif INTEGER DEFAULT 1`)
  }
  // Backfill des lignes existantes qui n'auraient pas de valeur.
  db.exec(`UPDATE jours_feries SET actif = 1 WHERE actif IS NULL`)
}
```

Les deux garde-fous d'idempotence, déjà utilisés dans le fichier :

- **Ajout de colonne** → protégé par `columnExists('table', 'colonne')` (helper
  présent en haut de [migrations.ts](../src/db/migrations.ts)).
- **Backfill** → une clause `WHERE … IS NULL` (ne réécrit pas ce qui est déjà fait).

Après un `ADD COLUMN`, pense à répercuter la colonne partout où la ligne est
décrite : `JourFerieRow` (gateway), `ApiJourFerie` (type), et les requêtes
`SELECT`/`INSERT`/`UPDATE` de [queries.ts](../src/db/queries.ts) si la colonne
doit remonter jusqu'au front.

> **`schema.ts` vs `migrations.ts`** : `createTables()` ne s'exécute que sur une
> base **vierge**. Sur une base existante, il ne fait rien. Pour faire évoluer une
> base qui contient déjà des données, c'est **toujours** une migration. Garde
> aussi le `CREATE TABLE` de `schema.ts` à jour (colonne incluse) pour les
> nouvelles installations.

---

## 3. Ajouter une nouvelle table

Exemple : une table `services` (libellé + taux horaire).

### Étape 1 — créer la table — [src/db/schema.ts](../src/db/schema.ts)

On ajoute un `CREATE TABLE IF NOT EXISTS` dans `createTables()` :

```ts
export function createTables() {
  // … jours_feries …

  db.exec(`
    CREATE TABLE IF NOT EXISTS services (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      libelle       TEXT NOT NULL,
      taux_horaire  REAL NOT NULL,
      date_creation TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `)
}
```

`createTables()` est déjà appelé au démarrage ([init.ts](../src/db/init.ts) et
[server/index.ts](../server/index.ts)) : rien à câbler de plus.

### Étape 2 — les requêtes — [src/db/queries.ts](../src/db/queries.ts)

```ts
export const INSERT_SERVICE = `
  INSERT INTO services (libelle, taux_horaire) VALUES (?, ?)
`
export const SELECT_ALL_SERVICES = `
  SELECT id, libelle, taux_horaire, date_creation FROM services ORDER BY libelle ASC
`
export const SELECT_SERVICE_BY_ID = `
  SELECT id, libelle, taux_horaire, date_creation FROM services WHERE id = ?
`
```

### Étape 3 — le gateway — [src/db/gateway.ts](../src/db/gateway.ts)

Le type de ligne + les fonctions typées :

```ts
export type ServiceRow = {
  id: number
  libelle: string
  taux_horaire: number
  date_creation: string
}
export type ServiceInput = { libelle: string; tauxHoraire: number }

export function getAllServices(): ServiceRow[] {
  return db.prepare(SELECT_ALL_SERVICES).all() as ServiceRow[]
}
export function getServiceById(id: number): ServiceRow | undefined {
  return db.prepare(SELECT_SERVICE_BY_ID).get(id) as ServiceRow | undefined
}
export function createService(input: ServiceInput): ServiceRow {
  const result = db.prepare(INSERT_SERVICE).run(input.libelle, input.tauxHoraire)
  return getServiceById(Number(result.lastInsertRowid))!
}
```

> Cette table doit être vidée par `resetDatabase()` ? Ajoute un
> `DELETE FROM services` et l'entrée `sqlite_sequence` correspondante (voir
> `DELETE_ALL_JOURS_FERIES` / `RESET_SEQUENCES` dans [queries.ts](../src/db/queries.ts),
> et la transaction `resetDatabase` dans [gateway.ts](../src/db/gateway.ts)).

### Étape 4 — la route HTTP — [server/index.ts](../server/index.ts)

Nouvelle ressource → nouveau bloc de routage. On importe les fonctions gateway,
puis on branche `segments[0] === 'services'` :

```ts
import { getAllServices, createService } from '../src/db/gateway'

// dans le createServer, avant le `if (segments[0] !== 'jours-feries')` :
if (segments[0] === 'services') {
  const id = segments[1] ? Number(segments[1]) : null
  if (method === 'GET' && id === null) {
    sendJson(res, 200, getAllServices())
    return
  }
  if (method === 'POST' && id === null) {
    const body = (await readBody(req)) as Record<string, unknown>
    sendJson(res, 201, createService({
      libelle: String(body.libelle ?? ''),
      tauxHoraire: Number(body.tauxHoraire ?? 0),
    }))
    return
  }
  sendJson(res, 405, { error: 'Méthode non autorisée' })
  return
}
```

### Étape 5 — front : type, model, mapper

Miroir de la ligne + model métier + conversion. Nouveaux fichiers, sur le modèle
de jours fériés :

- `src/types/ApiService.ts` → `ApiService` (miroir des colonnes, snake_case).
- `src/models/Service.ts` → `Service` (camelCase) + `ServiceForm` (saisie).
- `src/mappers/ServiceMapper.ts` → `mapApiServiceToService` + `mapServiceFormToPayload`.

```ts
// mappers/ServiceMapper.ts
export function mapApiServiceToService(raw: ApiService): Service {
  return {
    id: raw.id,
    libelle: raw.libelle,
    tauxHoraire: raw.taux_horaire,
    dateCreation: raw.date_creation,
  }
}
```

### Étape 6 — le service front — `src/services/serviceService.ts`

Copie de [jourFerieService.ts](../src/services/jourFerieService.ts) : `baseUrl()`
avec `ENDPOINT = '/services'`, `fetch`, puis mapper.

### Étape 7 — le store Pinia — `src/stores/serviceStore.ts`

Copie de [jourFerieStore.ts](../src/stores/jourFerieStore.ts) : `defineStore('service', …)`,
état (`items`, `loading`, `saving`, `error`), actions CRUD qui rechargent la
liste après écriture.

### Récap — nouvelle table

| # | Fichier | Ce qu'on ajoute |
| --- | --- | --- |
| 1 | [schema.ts](../src/db/schema.ts) | `CREATE TABLE IF NOT EXISTS` |
| 2 | [queries.ts](../src/db/queries.ts) | requêtes SQL |
| 3 | [gateway.ts](../src/db/gateway.ts) | `XxxRow`, `XxxInput`, fonctions |
| 4 | [server/index.ts](../server/index.ts) | bloc de routage `segments[0] === '...'` |
| 5 | `types/` + `models/` + `mappers/` | `ApiXxx`, `Xxx`/`XxxForm`, mapper |
| 6 | `services/xxxService.ts` | `fetch` + mapper |
| 7 | `stores/xxxStore.ts` | état + actions Pinia |
| (8) | `pages/**/*.vue` | UI qui appelle le store |

---

## Rappels transverses

- **Requêtes préparées uniquement** : valeurs en `?`, jamais de concaténation.
- **Le front ne touche pas SQLite** : tout passe par l'API HTTP.
- **Une page ne parle qu'au store** ; le store au service ; le service à l'API.
- **snake_case en base**, **camelCase en model** : la conversion est le rôle du mapper.
- **Migrations idempotentes** : `columnExists(...)` + `WHERE … IS NULL`.
- **CORS** : le serveur autorise déjà toutes origines ([server/index.ts:31](../server/index.ts#L31)) — rien à faire côté nouvelle route.
