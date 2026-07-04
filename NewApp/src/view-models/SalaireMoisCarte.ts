import type { SalaireListItem } from '@/view-models/SalaireListItem'

/**
 * VIEWMODEL — carte d'un utilisateur, page « Salaire par mois ».
 *
 * Un utilisateur peut avoir plusieurs salaires sur le mois : une carte regroupe
 * l'utilisateur et SES salaires du mois (réutilise le viewmodel de ligne
 * `SalaireListItem` pour la liste).
 */
export type SalaireMoisCarte = {
  idUser: number
  nomComplet: string
  salaires: SalaireListItem[]
  total: number
}
