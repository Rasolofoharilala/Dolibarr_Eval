import type { ApiJourFerie } from '@/types/ApiJourFerie'
import type { JourFerie, JourFerieForm } from '@/models/JourFerie'

/** Payload envoyé à l'API (create/update). */
export type ApiJourFeriePayload = {
  libelle: string
  date: string
}

/** Donnée brute API → model métier. */
export function mapApiJourFerieToJourFerie(raw: ApiJourFerie): JourFerie {
  return {
    id: raw.id,
    libelle: raw.libelle,
    // Compat : si `date` absent (ancienne donnée), retombe sur date_debut.
    date: raw.date ?? raw.date_debut,
    dateDebut: raw.date_debut,
    dateFin: raw.date_fin,
    dateCreation: raw.date_creation,
  }
}

/** Viewmodel de formulaire → payload API. */
export function mapJourFerieFormToPayload(form: JourFerieForm): ApiJourFeriePayload {
  return {
    libelle: form.libelle,
    date: form.date,
  }
}
