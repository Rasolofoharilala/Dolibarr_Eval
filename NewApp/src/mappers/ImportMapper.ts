import { parseCsv } from '@/utils/csv'
import type { RawEmploye, RawSalaire } from '@/types/ImportRaw'
import type { EmployeImport, PaiementImport, SalaireImport } from '@/models/Import'

/**
 * Mapper des fichiers d'import CSV.
 *
 * Chaîne complète : texte brut → lignes brutes (Raw*) → models propres.
 *
 * Le découpage CSV générique (texte → objets ligne) est délégué à
 * `@/utils/csv` (`parseCsv`) ; ce fichier ne fait plus que le mapping métier.
 *
 * NB : malgré le nom « TSV » des fonctions (nom du cahier des charges), les
 * fichiers réels sont des CSV séparés par des VIRGULES avec champs entre
 * guillemets (ex: "677,56" pour un montant à virgule décimale française, ou le
 * champ paiement qui contient lui-même des virgules).
 */

/**
 * Date française → ISO (AAAA-MM-JJ).
 *
 * Gère les deux formats rencontrés : "01/03/2026" (année sur 4 chiffres) et
 * "08/03/26" (année sur 2 chiffres, interprétée 20xx).
 */
export function formatDateFrToISO(date: string): string {
  const match = date.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/)
  if (!match) {
    return ''
  }

  const [, jour = '', mois = '', annee = ''] = match
  const anneeComplete = annee.length === 2 ? `20${annee}` : annee

  return `${anneeComplete}-${mois.padStart(2, '0')}-${jour.padStart(2, '0')}`
}

/** Montant au format français ("677,56") → nombre (677.56). */
function parseMontantFr(montant: string): number {
  return Number(montant.replace(/\s/g, '').replace(',', '.') || 0)
}

// ── Fichier 1 : employés ─────────────────────────────────────────────────────

/** Lit les lignes et colonnes du fichier employés. */
export function parseEmployesTSV(text: string): RawEmploye[] {
  return parseCsv(text) as unknown as RawEmploye[]
}

/** Nettoie et renomme les champs d'une ligne brute. */
export function mapRawToEmploye(raw: RawEmploye): EmployeImport {
  return {
    refEmploye: Number(raw.ref_employe ?? 0),
    nom: (raw.nom ?? '').trim(),
    genre: (raw.genre ?? '').trim().toLowerCase(),
    identifiant: (raw.identifiant ?? '').trim(),
    mdp: raw.mdp ?? '',
    heuresSemaine: Number(raw.heure_travail_semaine ?? 0),
    poste: (raw.poste ?? '').trim(),
  }
}

/** Fonction finale : texte CSV → employés prêts à utiliser. */
export function transformEmployes(text: string): EmployeImport[] {
  return parseEmployesTSV(text).map(mapRawToEmploye)
}

// ── Fichier 2 : salaires + paiements ─────────────────────────────────────────

/** Transforme le texte brut en objets bruts. */
export function parseSalairesTSV(text: string): RawSalaire[] {
  return parseCsv(text) as unknown as RawSalaire[]
}

/**
 * Transforme le champ `paiement` en tableau propre.
 *
 * Format d'entrée : `{["08/03/26",480],["08/03/26",300]}` (après dé-quotage
 * CSV) ou chaîne vide (aucun paiement).
 */
export function parsePaiements(champ: string): PaiementImport[] {
  if (!champ || !champ.trim()) {
    return []
  }

  const paiements: PaiementImport[] = []
  const regex = /\[\s*"([^"]+)"\s*,\s*([0-9]+(?:[.,][0-9]+)?)\s*\]/g

  let match: RegExpExecArray | null
  while ((match = regex.exec(champ)) !== null) {
    paiements.push({
      date: formatDateFrToISO(match[1] ?? ''),
      montant: parseMontantFr(match[2] ?? ''),
    })
  }

  return paiements
}

/** Renomme, convertit les types, nettoie les données d'une ligne brute. */
export function mapRawToSalaire(raw: RawSalaire): SalaireImport {
  return {
    refSalaire: Number(raw.ref_salaire ?? 0),
    refEmploye: Number(raw.ref_employe ?? 0),
    dateDebut: formatDateFrToISO(raw.date_debut ?? ''),
    dateFin: formatDateFrToISO(raw.date_fin ?? ''),
    montant: parseMontantFr(raw.montant ?? ''),
    paiements: parsePaiements(raw.paiement ?? ''),
  }
}

/** Fonction finale qui combine tout : texte CSV → salaires + paiements. */
export function transformSalaires(text: string): SalaireImport[] {
  return parseSalairesTSV(text).map(mapRawToSalaire)
}
