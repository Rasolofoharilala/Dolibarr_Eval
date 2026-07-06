import type { Payment } from '@/models/Payment'

/**
 * SOURCE UNIQUE du statut de paiement d'un salaire.
 *
 * Tout affichage de statut (liste des salaires, page paiements, écrans BO…)
 * DOIT passer par ici : aucune page ni composable ne recalcule le statut de son
 * côté. On repart toujours des PAIEMENTS réels, jamais du drapeau figé `paye`
 * de Dolibarr (qui ne se met pas à jour quand on modifie le montant d'un
 * salaire ou un paiement).
 *
 * Le calcul est PUR (aucune dépendance à Vue, au store ou à l'API) : il prend
 * la liste des paiements + le salaire, et rend les trois chiffres dérivés. On
 * peut donc le tester unitairement et le réutiliser partout à l'identique.
 */

/** Les trois états de paiement d'un salaire (comme Dolibarr). */
export type StatutPaiement = 'paye' | 'partiel' | 'non_paye'

/** Détail chiffré du paiement d'un salaire. */
export type StatutSalaire = {
  /** Somme des paiements rattachés au salaire. */
  dejaPaye: number
  /** Montant du salaire − déjà payé (peut être négatif en cas de trop-perçu). */
  resteAPayer: number
  /** État à 3 valeurs déduit des deux montants ci-dessus. */
  statut: StatutPaiement
}

// Tolérance pour absorber les arrondis flottants (ex: 999.9999998 vs 1000).
export const EPSILON = 0.001

/** Somme des montants déjà payés pour un salaire (filtre sur `salaireId`). */
export function calculeDejaPaye(payments: Payment[], salaireId: number): number {
  return payments
    .filter((payment) => payment.salaireId === salaireId)
    .reduce((total, payment) => total + payment.montant, 0)
}

/**
 * getStatutSalaire — LE calcul central.
 *
 * @param payments      Tous les paiements connus (la fonction filtre elle-même
 *                      ceux du salaire concerné).
 * @param salaireId     Id du salaire.
 * @param montantSalaire Montant dû du salaire (vient de la liste déjà chargée).
 * @returns `{ dejaPaye, resteAPayer, statut }`.
 *
 * Règle des 3 états :
 *  - `paye`     : reste à payer ≤ 0 (le déjà-réglé couvre le montant)
 *  - `partiel`  : un montant a été payé mais il reste à payer
 *  - `non_paye` : rien n'a encore été payé
 * L'EPSILON absorbe les arrondis flottants (évite un faux « partiel »).
 */
export function getStatutSalaire(
  payments: Payment[],
  salaireId: number,
  montantSalaire: number,
): StatutSalaire {
  const dejaPaye = calculeDejaPaye(payments, salaireId)
  const resteAPayer = montantSalaire - dejaPaye

  let statut: StatutPaiement
  if (resteAPayer <= EPSILON) {
    statut = 'paye'
  } else if (dejaPaye > EPSILON) {
    statut = 'partiel'
  } else {
    statut = 'non_paye'
  }

  return { dejaPaye, resteAPayer, statut }
}

/** Libellés d'affichage des 3 états (source unique pour toutes les pages). */
export const LIBELLES_STATUT: Record<StatutPaiement, string> = {
  paye: 'Payé',
  partiel: 'Paiement partiel',
  non_paye: 'En attente',
}
