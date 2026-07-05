/**
 * Types BRUTS des fichiers d'import CSV (Dolibarr_Eval/Import).
 *
 * Miroir exact des colonnes des deux fichiers, valeurs en `string` telles que
 * lues dans le CSV (aucune conversion). Comme pour les types Dolibarr : ne pas
 * consommer ces types dans les pages / stores — passer par le mapper
 * (ImportMapper) pour obtenir les objets propres.
 */

/** Ligne brute du fichier employés (Feuille 1). */
export type RawEmploye = {
  ref_employe: string
  nom: string
  genre: string
  identifiant: string
  mdp: string
  heure_travail_semaine: string
  poste: string
}

/** Ligne brute du fichier salaires + paiements (Feuille 2). */
export type RawSalaire = {
  ref_salaire: string
  ref_employe: string
  date_debut: string
  date_fin: string
  montant: string
  /** Format spécial : `{["08/03/26",480],["08/03/26",300]}` (ou vide). */
  paiement: string
}
