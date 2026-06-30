export type Salaire = {
  id: number
  salarieId: number
  libelle: string
  montant: number
  dateDebut: string
  dateFin: string
  commentaires: string | null
  estPaye: boolean
  status: number | null
  typePaiement: number | null
}