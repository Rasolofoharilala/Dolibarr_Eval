# Génération du salaire « au jour » — Explications

> Fonctionnalité : générer automatiquement des salaires pour plusieurs salariés,
> sur un mois donné, en payant **uniquement les jours pas encore couverts** par un
> salaire existant, avec majoration sur les jours fériés.

---

## 1. Vue d'ensemble

L'architecture est en 3 couches bien séparées :

```
SalaireJour.vue  →  useSalaireJour.ts  →  dateIntervalles.ts
   (UI / écran)      (logique métier)      (calcul de dates pur)
```

- **`SalaireJour.vue`** : l'écran. Filtres, sélection des salariés, saisie du mois/salaire/majoration, bouton « Générer ».
- **`useSalaireJour.ts`** : la logique métier pure (aucun store, aucune I/O). On lui passe les données, il renvoie les salaires à créer.
- **`dateIntervalles.ts`** : les calculs de dates purs (chaînes ISO `YYYY-MM-DD`, sans heure ni fuseau).

---

## 2. Le workflow, étape par étape

### 2.1 L'écran — `SalaireJour.vue`

À l'ouverture (`onMounted`), la page charge 3 sources :
- les salariés (`userStore`),
- les salaires existants (`salaireStore`),
- les jours fériés (`jourFerieStore`).

L'utilisateur :
1. **Filtre** les salariés (poste, genre, heures/semaine) via `useSalaireMultiple`.
2. **Exclut** manuellement certains salariés au clic (le `Set exclus` est recréé à chaque bascule pour la réactivité Vue).
3. La liste finale = `salariesRetenus` = *filtrés ET non exclus*.
4. Saisit le **mois/année**, le **salaire par jour** et la **majoration %** pour les fériés.

### 2.2 La génération — `genererSalaire()`

Après validation des champs :
- Récupère **une seule fois** les jours fériés du mois, réutilisés pour tous les salariés.
- Boucle sur chaque salarié retenu → appelle `genererPayloadsPourSalarie(...)` → puis crée chaque payload via `salaireStore.createSalaire`.
- Compte les succès/échecs et affiche un message bilan.

### 2.3 La logique métier — `useSalaireJour.ts`

Pour un salarié, `genererPayloadsPourSalarie` enchaîne :

1. **`salairesDuMois`** — filtre les salaires de CE salarié qui chevauchent le mois.
2. **`versIntervalles`** — convertit ces salaires en simples intervalles `{dateDebut, dateFin}` = les périodes **occupées**.
3. **`calculerIntervallesLibres`** — calcule les **trous** (jours du mois non couverts).
4. Pour chaque trou → **`montantIntervalle`** = somme jour par jour
   (jour normal = `salaireParJour` ; jour férié = `salaireParJour × (1 + majoration/100)`).
5. Retourne un **payload de salaire par trou**, avec libellé `Salaire du X au Y`.

---

## 3. De l'input `type="month"` aux bornes du mois

### 3.1 Ce que renvoie l'input

```html
<input v-model="MoisAnnees" type="month" />
```

L'input renvoie une chaîne **sans jour**, juste `YYYY-MM` (ex. `"2026-03"`). Puis :

```js
const [annee, mois] = MoisAnnees.value.split('-').map(Number)
// annee = 2026, mois = 3   (des NOMBRES, pas des chaînes)
```

### 3.2 Le premier jour du mois — trivial

```js
export function premierJourDuMois(annee: number, mois: number): string {
  return `${annee}-${String(mois).padStart(2, '0')}-01`
}
```

On colle juste `-01` à la fin. `padStart(2, '0')` garantit que mars = `03` et non `3`
→ `"2026-03-01"`. C'est de la **construction de chaîne**, aucun calcul.

### 3.3 Le dernier jour du mois — l'astuce

```js
export function dernierJourDuMois(annee: number, mois: number): string {
  const dernier = new Date(Date.UTC(annee, mois, 0, 12))
  return formatISO(dernier)
}
```

L'astuce tient dans `Date.UTC(annee, mois, 0)`. Deux choses à comprendre :

- **Les mois de `Date` sont indexés à partir de 0** (janvier = 0, décembre = 11).
  Donc si `mois = 3` (mars pour un humain), pour l'objet `Date` c'est **avril**.
- **Le jour `0`** d'un mois = *le jour juste avant le 1er* = **le dernier jour du mois précédent**.

Donc `Date.UTC(2026, 3, 0)` = « jour 0 d'avril » = **le dernier jour de mars** = 31 mars.

Le décalage +1 sur le mois et le jour `0` se compensent. Et comme `Date` connaît les
années bissextiles, `Date.UTC(2024, 2, 0)` donne bien le **29** février 2024.
Le `12` (midi UTC) évite tout décalage de fuseau.

### 3.4 Le chaînage complet

```
input type="month"  →  "2026-03"
   .split('-').map(Number)  →  annee=2026, mois=3
   premierJourDuMois        →  "2026-03-01"
   dernierJourDuMois        →  "2026-03-31"  (via l'astuce du jour 0)
```

---

## 4. Comment on trouve les « trous » entre les salaires existants

Tout se passe dans `calculerIntervallesLibres`. L'idée est volontairement simple :
**plutôt que de comparer des intervalles entre eux (compliqué), on raisonne jour par jour.**

### L'image à retenir : colorier un calendrier

Prends le calendrier de mars (31 cases, une par jour).

Le salarié a déjà été payé **du 2 au 10** et **du 15 au 26**.

1. **Colorie en noir les jours déjà payés :**

```
1  [2 3 4 5 6 7 8 9 10]  11 12 13 14  [15 16 ... 26]  27 28 29 30 31
   └──── payé ────────┘               └─── payé ───┘
```

2. **Regarde ce qui est resté blanc** → ce sont les jours pas encore payés :

```
1           →  le jour 1 tout seul
11 12 13 14 →  du 11 au 14
27 ... 31   →  du 27 au 31
```

**Et voilà les trous.** Le programme fait exactement ce que tu ferais avec un crayon
sur un calendrier papier.

### Étape 1 — La liste « tout à NON »

```js
// Un booléen « couvert » par jour du mois (index 0 = 1er du mois).
const couvert = new Array<boolean>(nbJours).fill(false)
```

- `new Array(nbJours)` → crée une liste de 31 cases (pour mars).
- `.fill(false)` → remplit **toutes** les cases avec `false`.

`false` = **NON, pas encore payé**. L'**index 0 = le 1er du mois**, index 1 = le 2, etc.

```
jour :  1     2     3   ...  31
        false false false ... false     ← tout à NON
```

### Étape 2 — Mettre à OUI les jours payés

```js
for (const occ of occupes) {                 // pour chaque salaire déjà existant
  const debut = occ.dateDebut < debutMois ? debutMois : occ.dateDebut   // clamp
  const fin   = occ.dateFin   > finMois   ? finMois   : occ.dateFin
  if (debut > fin) {
    continue                                 // ce salaire ne touche pas le mois → ignoré
  }

  const idxDebut = NombreDeJourDansIntervalles(debutMois, debut) - 1    // ex. le 2 → case 1
  const idxFin   = NombreDeJourDansIntervalles(debutMois, fin) - 1      // ex. le 10 → case 9

  for (let i = idxDebut; i <= idxFin; i++) {
    couvert[i] = true                        // ← ICI le OUI : jour payé
  }
}
```

La ligne qui fait vraiment le « OUI » est **une seule** : `couvert[i] = true`.

Deux points importants :

- **Le clamp** : un salaire peut déborder du mois (ex. du 25 février au 5 mars).
  Comme on ne s'occupe que de mars, on **coupe ce qui dépasse** : on ne garde que
  « du 1er au 5 mars ». Si après clamp `debut > fin`, le salaire ne touche pas le mois → ignoré.
- **Les chevauchements** ne posent aucun problème : remettre `true` sur une case déjà
  `true` est sans effet.

Après ce passage :

```
jour :  1     2    ... 10    11    ... 15   ... 26    27  ... 31
        false true ... true  false ... true ... true false ... false
        NON   OUI      OUI   NON       OUI     OUI    NON      NON
```

### Étape 3 — Regrouper les « NON » consécutifs en trous

```js
const trous: Intervalle[] = []
let debutTrou: number | null = null

for (let i = 0; i < nbJours; i++) {
  if (!couvert[i] && debutTrou === null) {
    debutTrou = i                       // on OUVRE un trou
  }
  const finDeSerie = i === nbJours - 1 || couvert[i + 1]
  if (debutTrou !== null && !couvert[i] && finDeSerie) {
    trous.push({                        // on FERME le trou
      dateDebut: ajouterJours(debutMois, debutTrou),
      dateFin:   ajouterJours(debutMois, i),
    })
    debutTrou = null
  }
}
```

Balayage de gauche à droite :
- Dès qu'on tombe sur un jour **non couvert** alors qu'aucun trou n'est ouvert → on **ouvre** un trou (`debutTrou`).
- On **ferme** le trou dès que la série de NON s'arrête : soit le jour suivant est couvert (`couvert[i + 1]`), soit on est sur le dernier jour du mois (`i === nbJours - 1`).
- À la fermeture, on reconvertit les **index en dates** avec `ajouterJours(debutMois, index)`
  (index 0 → 1er du mois, index 10 → le 11, etc.).

### Résumé du « NON » et du « OUI »

| Ce qu'on fait                | Ligne de code                    |
|------------------------------|----------------------------------|
| Créer la liste **tout à NON**| `new Array(nbJours).fill(false)` |
| Mettre un jour à **OUI**     | `couvert[i] = true`              |

Ce ne sont pas deux fonctions séparées, mais deux instructions dans la même fonction
`calculerIntervallesLibres`.

---

## 5. Exemple concret complet

Salarié déjà payé **du 2 au 10** et **du 15 au 26** en mars (31 jours).

Tableau `couvert` (`.` = false/libre, `X` = true/occupé) :

```
jour :  1  2 .. 10  11 12 13 14  15 .. 26  27 28 29 30 31
        .  X  X   X   .  .  .  .   X  X   X   .  .  .  .  .
index:  0  1      9  10 11 12 13  14     25  26          30
```

Le balayage produit **trois trous** :
- index 0 seul → **1 au 1**
- index 10-13 → **11 au 14**
- index 26-30 → **27 au 31**

Chaque trou devient un payload de salaire, avec le montant calculé jour par jour
(majoré sur les jours fériés).

---

## 6. Pourquoi cette approche ?

Comparer des intervalles deux à deux (fusionner, trier, soustraire) est classique mais
bourré de cas limites : chevauchements partiels, intervalles inclus dans un autre,
adjacence. Ici, en **projetant tout sur une grille de jours**, tous ces cas
disparaissent — le tableau de booléens les absorbe naturellement. Le prix à payer est
négligeable : un mois fait au plus 31 cases.
