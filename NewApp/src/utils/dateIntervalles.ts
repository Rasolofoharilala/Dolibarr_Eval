/**
 * Utilitaires de calcul sur des intervalles de dates (format ISO `YYYY-MM-DD`).
 *
 * Tout est PUR (pas d'état, pas d'I/O) et travaille sur des chaînes ISO à la
 * journée. On raisonne en « journées calendaires » : pas d'heure, pas de fuseau.
 * Les années bissextiles sont gérées nativement par l'objet `Date` (le 29
 * février existe la bonne année, et `new Date(annee, 2, 0)` donne le dernier
 * jour de février correct).
 */

/** Un intervalle inclusif [debut, fin] au format ISO `YYYY-MM-DD`. */
export type Intervalle = {
  dateDebut: string
  dateFin: string
}

const MS_PAR_JOUR = 24 * 60 * 60 * 1000

/** `YYYY-MM-DD` → objet Date à midi UTC (évite tout décalage de fuseau). */
function parseISO(dateISO: string): Date {
  const [annee, mois, jour] = dateISO.split('-').map(Number)
  return new Date(Date.UTC(annee, mois - 1, jour, 12))
}

/** Objet Date → `YYYY-MM-DD` (composantes UTC). */
function formatISO(date: Date): string {
  const annee = date.getUTCFullYear()
  const mois = String(date.getUTCMonth() + 1).padStart(2, '0')
  const jour = String(date.getUTCDate()).padStart(2, '0')
  return `${annee}-${mois}-${jour}`
}

/**
 * NombreDeJourDansIntervalles — nombre de jours de l'intervalle INCLUSIF
 * [dateDebut, dateFin].
 *
 * Ex : du 1 au 10 = 10 jours ; du 5 au 5 = 1 jour. Renvoie 0 si `dateFin` est
 * antérieure à `dateDebut` (intervalle vide). L'écart en millisecondes est
 * robuste aux changements de mois et aux années bissextiles.
 */
export function NombreDeJourDansIntervalles(dateDebut: string, dateFin: string): number {
  const debut = parseISO(dateDebut)
  const fin = parseISO(dateFin)

  const ecartJours = Math.round((fin.getTime() - debut.getTime()) / MS_PAR_JOUR)
  if (ecartJours < 0) {
    return 0
  }
  // +1 car l'intervalle est inclusif des deux bornes.
  return ecartJours + 1
}

/** Ajoute `n` jours à une date ISO (n peut être négatif). */
export function ajouterJours(dateISO: string, n: number): string {
  const date = parseISO(dateISO)
  date.setUTCDate(date.getUTCDate() + n)
  return formatISO(date)
}

/** Premier jour du mois (`YYYY-MM-01`) pour un couple mois/année. */
export function premierJourDuMois(annee: number, mois: number): string {
  return `${annee}-${String(mois).padStart(2, '0')}-01`
}

/**
 * Dernier jour du mois. `new Date(annee, mois, 0)` = jour 0 du mois SUIVANT =
 * dernier jour du mois courant → gère 28/29/30/31 (bissextile inclus).
 */
export function dernierJourDuMois(annee: number, mois: number): string {
  const dernier = new Date(Date.UTC(annee, mois, 0, 12))
  return formatISO(dernier)
}

/** Deux intervalles [a] et [b] se chevauchent-ils (bornes incluses) ? */
export function seChevauchent(a: Intervalle, b: Intervalle): boolean {
  return a.dateDebut <= b.dateFin && b.dateDebut <= a.dateFin
}

/**
 * Calcule les « trous » d'un mois : les intervalles de jours du mois NON couverts
 * par les intervalles déjà occupés (les salaires existants).
 *
 * On balaie le mois du premier au dernier jour. Dès qu'un jour n'est couvert par
 * aucun intervalle occupé, on ouvre un trou ; on le referme au premier jour
 * couvert rencontré. Gère naturellement :
 *   - les intervalles ESPACÉS (ex. 2-10 et 15-26 → trous 1-1, 11-14, 27-31),
 *   - les intervalles qui débordent du mois (bornes clampées au mois),
 *   - les chevauchements entre intervalles occupés.
 *
 * @param annee   Année (ex. 2026).
 * @param mois    Mois 1-12.
 * @param occupes Intervalles déjà pris (ISO). Peuvent déborder / se chevaucher.
 * @returns       Intervalles-trous inclusifs, triés par date croissante.
 */
export function calculerIntervallesLibres(
  annee: number,
  mois: number,
  occupes: Intervalle[],
): Intervalle[] {
  const debutMois = premierJourDuMois(annee, mois)
  const finMois = dernierJourDuMois(annee, mois)
  const nbJours = NombreDeJourDansIntervalles(debutMois, finMois)

  // Un booléen « couvert » par jour du mois (index 0 = 1er du mois).
  const couvert = new Array<boolean>(nbJours).fill(false)

  for (const occ of occupes) {
    // Clampe l'intervalle occupé aux bornes du mois.
    const debut = occ.dateDebut < debutMois ? debutMois : occ.dateDebut
    const fin = occ.dateFin > finMois ? finMois : occ.dateFin
    if (debut > fin) {
      continue // n'intersecte pas le mois
    }

    const idxDebut = NombreDeJourDansIntervalles(debutMois, debut) - 1
    const idxFin = NombreDeJourDansIntervalles(debutMois, fin) - 1
    for (let i = idxDebut; i <= idxFin; i++) {
      couvert[i] = true
    }
  }

  // Regroupe les jours non couverts consécutifs en intervalles.
  const trous: Intervalle[] = []
  let debutTrou: number | null = null

  for (let i = 0; i < nbJours; i++) {
    if (!couvert[i] && debutTrou === null) {
      debutTrou = i
    }
    const finDeSerie = i === nbJours - 1 || couvert[i + 1]
    if (debutTrou !== null && !couvert[i] && finDeSerie) {
      trous.push({
        dateDebut: ajouterJours(debutMois, debutTrou),
        dateFin: ajouterJours(debutMois, i),
      })
      debutTrou = null
    }
  }

  return trous
}
