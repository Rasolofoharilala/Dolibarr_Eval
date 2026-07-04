import type { ApiJourFerie } from '@/types/ApiJourFerie'
import type { JourFerie, JourFerieForm } from '@/models/JourFerie'

/** Payload envoyé à l'API (create/update). */
export type ApiJourFeriePayload = {
  libelle: string
  dateDebut: string
  dateFin: string
  remunere: number
}

/** Donnée brute API → model métier. */
export function mapApiJourFerieToJourFerie(raw: ApiJourFerie): JourFerie {
  return {
    id: raw.id,
    libelle: raw.libelle,
    dateDebut: raw.date_debut,
    dateFin: raw.date_fin,
    remunere: Number(raw.remunere) === 1,
    dateCreation: raw.date_creation,
  }
}

/** Viewmodel de formulaire → payload API. */
export function mapJourFerieFormToPayload(form: JourFerieForm): ApiJourFeriePayload {
  return {
    libelle: form.libelle,
    dateDebut: form.dateDebut,
    dateFin: form.dateFin,
    remunere: form.remunere ? 1 : 0,
  }
}
