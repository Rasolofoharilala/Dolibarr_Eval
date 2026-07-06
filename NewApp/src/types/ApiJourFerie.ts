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
  // Date UNIQUE du jour férié (référence). date_debut/date_fin conservés pour
  // compatibilité avec l'ancien schéma d'intervalle.
  date: string
  date_debut: string
  date_fin: string
  date_creation: string
}
