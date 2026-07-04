/**
 * Model métier GLOBAL d'un salaire (versement de paie) Dolibarr.
 *
 * Contrairement au type brut `DolibarrSalaire` (src/types/DolibarrSalaire.ts),
 * ce model ne contient que les champs utiles au projet, avec des noms clairs et
 * des types normalisés (nombres castés, booléens, dates au format input).
 *
 * Les pages consomment en général un VIEWMODEL dérivé (src/view-models/)
 * plutôt que ce model complet.
 */
export type Salaire = {
  id: number
  ref: string
  salarieId: number
  libelle: string
  montant: number
  dateDebut: string
  dateFin: string
  commentaires: string | null
  estPaye: boolean
  status: number | null
  typePaiement: number | null
  typePaiementCode: string
}
