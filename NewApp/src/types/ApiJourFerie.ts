/**
 * Type BRUT du jour férié tel que renvoyé par l'API locale (serveur Node +
 * SQLite). Miroir des colonnes de la table `jours_feries`.
 *
 * NE PAS consommer directement dans les pages : passer par le mapper
 * (JourFerieMapper) pour obtenir un `JourFerie` (model).
 */
export type ApiJourFerie = {
  id: number
  libelle: string
  date_debut: string
  date_fin: string
  remunere: number
  date_creation: string
}
