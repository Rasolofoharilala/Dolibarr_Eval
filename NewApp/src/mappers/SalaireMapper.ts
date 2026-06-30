import type { Salaire } from '@/models/Salaire'

export type DolibarrSalaireResponse = {
  id?: string | number
  ref?: string | number
  fk_user?: string | number | null
  amount?: string | number | null
  label?: string | null
  datesp?: string | number | null
  dateep?: string | number | null
  note_private?: string | null
  paye?: string | number | null
  status?: string | number | null
  type_payment?: string | number | null
}

export type SalaireFormPayload = {
  salarie: string
  libelle: string
  dateDebut: string
  dateFin: string
  montant: string
  commentaires: string
}

type CreateDolibarrSalairePayload = {
  fk_user: string
  label: string
  amount: string
  datesp: number
  dateep: number
  note_private: string
  paye: string
}

function dateInputToTimestamp(date: string): number {
  return Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000)
}

function timestampToInputDate(timestamp: string | number | null | undefined): string {
  if (!timestamp) {
    return ''
  }

  const date = new Date(Number(timestamp) * 1000)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function mapDolibarrSalaireToSalaire(
  salaire: DolibarrSalaireResponse
): Salaire {
  return {
    id: Number(salaire.id ?? 0),
    salarieId: Number(salaire.fk_user ?? 0),
    libelle: salaire.label ?? '',
    montant: Number(salaire.amount ?? 0),
    dateDebut: timestampToInputDate(salaire.datesp),
    dateFin: timestampToInputDate(salaire.dateep),
    commentaires: salaire.note_private ?? null,
    estPaye: String(salaire.paye) === '1',
    status: salaire.status !== null && salaire.status !== undefined
      ? Number(salaire.status)
      : null,
    typePaiement: salaire.type_payment !== null && salaire.type_payment !== undefined
      ? Number(salaire.type_payment)
      : null,
  }
}

export function mapSalaireFormToDolibarrPayload(
  payload: SalaireFormPayload
): CreateDolibarrSalairePayload {
  return {
    fk_user: payload.salarie,
    label: payload.libelle,
    amount: payload.montant,
    datesp: dateInputToTimestamp(payload.dateDebut),
    dateep: dateInputToTimestamp(payload.dateFin),
    note_private: payload.commentaires,
    paye: '0',
  }
}