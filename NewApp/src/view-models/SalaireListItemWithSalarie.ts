import type { SalaireListItem } from '@/view-models/SalaireListItem'

/**
 * VIEWMODEL — ligne de salaire ENRICHIE du nom du salarié.
 *
 * Cas « colonne venant d'une foreign key » : `SalaireListItem` ne connaît que
 * `salarieId` (le `fk_user` brut). Le nom du salarié appartient à une AUTRE
 * entité (User). On ne modifie pas `SalaireListItem` — on crée ce viewmodel qui
 * l'étend avec la donnée jointe.
 *
 * La jointure (aller chercher le nom via l'id) est faite en amont, dans le
 * composable, car les users et les salaires sont déjà chargés en mémoire.
 */
export type SalaireListItemWithSalarie = SalaireListItem & {
  salarieNom: string
}
