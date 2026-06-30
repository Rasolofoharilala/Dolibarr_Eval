export type Salaire = {
  id?: number
  salarieId: number
  libelle: string
  dateDebut: string
  dateFin: string
  montant: number
  commentaires: string
  enregistrerPaiement: boolean
  modeReglement: string
  datePaiement: string | null
  dateValeur: string | null
  classementAuto: boolean
}