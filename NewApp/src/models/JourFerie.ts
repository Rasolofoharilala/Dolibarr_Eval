/**
 * Model métier d'un jour férié.
 *
 * Version propre du type brut `ApiJourFerie` : noms camelCase.
 */
export type JourFerie = {
  id: number
  libelle: string
  dateDebut: string
  dateFin: string
  dateCreation: string
}

/**
 * VIEWMODEL de formulaire — création / édition d'un jour férié.
 *
 * Champs saisis dans le formulaire (pas d'id ni de date de création : gérés par
 * la base). Mappé vers le payload API par le mapper.
 */
export type JourFerieForm = {
  libelle: string
  dateDebut: string
  dateFin: string
}
