/**
 * VIEWMODEL de formulaire — création d'un salaire pour PLUSIEURS salariés.
 *
 * `salarie` = les ids des utilisateurs cochés (page SalaireMultipleSalaire).
 */
export type MultipleSalaireFormPayload = {
  salarie: number[]
  dateDebut: string
  dateFin: string
  montant: string
  libelle: string
  commentaires: string
}

export type UnitMultipleSalaireFormPayload = {
    salarie: number
  dateDebut: string
  dateFin: string
  montant: string
  libelle: string
  commentaires: string
}
