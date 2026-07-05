/**
 * Models métier des données d'IMPORT (fichiers CSV → objets prêts à envoyer).
 *
 * Contrairement aux types bruts `RawEmploye` / `RawSalaire`
 * (src/types/ImportRaw.ts), ces models ont des noms clairs et des types
 * normalisés (nombres castés, dates ISO). Ce sont eux que consomment le store
 * et le service d'import.
 */

/** Employé prêt à être créé côté Dolibarr (POST /users). */
export type EmployeImport = {
  refEmploye: number
  nom: string
  genre: string
  identifiant: string
  mdp: string
  heuresSemaine: number
  poste: string
}

/** Un paiement extrait du champ `paiement` du CSV. */
export type PaiementImport = {
  /** Date ISO (AAAA-MM-JJ). */
  date: string
  montant: number
}

/** Salaire prêt à être créé côté Dolibarr, avec ses paiements. */
export type SalaireImport = {
  refSalaire: number
  refEmploye: number
  /** Dates ISO (AAAA-MM-JJ). */
  dateDebut: string
  dateFin: string
  montant: number
  paiements: PaiementImport[]
}
