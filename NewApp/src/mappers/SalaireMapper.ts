import type { Salaire } from '@/models/Salaire'

export type SalaireFormPayload = {
  salarie: string
  libelle: string
  dateDebut: string
  dateFin: string
  montant: string
  commentaires: string
  enregistrerPaiement: boolean
  modeReglement: string
  datePaiement: string | null
  dateValeur: string | null
  classementAuto: boolean
}

export function mapSalaireFormToSalaire(
  payload: SalaireFormPayload
): Salaire {
  return {
    salarieId: Number(payload.salarie),
    libelle: payload.libelle,
    dateDebut: payload.dateDebut,
    dateFin: payload.dateFin,
    montant: Number(payload.montant),
    commentaires: payload.commentaires,
    enregistrerPaiement: payload.enregistrerPaiement,
    modeReglement: payload.modeReglement,
    datePaiement: payload.datePaiement,
    dateValeur: payload.dateValeur,
    classementAuto: payload.classementAuto,
  }
}