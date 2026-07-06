/**
 * Référence LISIBLE à partir d'une référence Dolibarr.
 *
 * Dolibarr expose des ID techniques (rowid auto-incrémentés) qui ne repartent
 * jamais de 1 : après suppressions / réinitialisations, le premier salaire
 * affiché peut porter l'id 38. C'est normal (l'auto-increment SQL ne se remet
 * pas à zéro) et on n'y touche pas — l'id réel reste utilisé pour les appels API
 * (fetch, POST, DELETE) et les relations entre objets.
 *
 * Ces helpers ne servent QU'À L'AFFICHAGE : ils transforment l'id réel en un
 * numéro séquentiel 1, 2, 3… selon la position de l'objet dans la liste triée
 * par id croissant. Aucun impact sur l'insertion ni la donnée persistée.
 */

/**
 * Transforme un id Dolibarr en référence lisible (1-based) d'après sa position
 * dans une liste d'ids triée par ordre croissant.
 *
 * @param refDolibarr Id technique de l'objet (ex. 38).
 * @param tousLesIds  Ensemble des ids de la liste concernée (non trié requis).
 * @returns Le rang de l'id (1, 2, 3…), ou l'id d'origine s'il est introuvable.
 *
 * @example refDollibarToRefLisible(38, [38, 39, 41]) // → 1
 * @example refDollibarToRefLisible(41, [38, 39, 41]) // → 3
 */
export function refDollibarToRefLisible(refDolibarr: number, tousLesIds: number[]): number {
  const tries = [...tousLesIds].sort((a, b) => a - b)
  const position = tries.indexOf(refDolibarr)

  // Id absent de la liste : on renvoie l'id brut plutôt qu'un 0 trompeur.
  return position === -1 ? refDolibarr : position + 1
}

/**
 * Variante pratique : extrait les ids d'une liste d'objets possédant `id`,
 * puis délègue à `refDollibarToRefLisible`. Évite de recalculer les ids dans
 * chaque composant.
 *
 * @example refLisibleDansListe(salaire.id, salaires) // → rang de ce salaire
 */
export function refLisibleDansListe(refDolibarr: number, objets: Array<{ id: number }>): number {
  return refDollibarToRefLisible(
    refDolibarr,
    objets.map((objet) => objet.id),
  )
}
