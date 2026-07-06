import { computed, reactive, ref, type Ref } from 'vue'

import type { Salaire } from '@/models/Salaire'
import type { User } from '@/models/User'
import { mapSalaireToListItem, mapSalaireToListItemWithSalarie } from '@/mappers/SalaireMapper'
import type { SalaireListItemWithSalarie } from '@/view-models/SalaireListItemWithSalarie'
import { filtresVides, type SalaireFiltres } from '@/view-models/SalaireFiltres'

/**
 * Composable PARAMÉTRÉ — logique métier salaires.
 *
 * On lui DONNE les données (`salaires`) au lieu qu'il aille les chercher dans
 * le store : il fonctionne avec n'importe quelle source et se teste sans store.
 * Il ne gère que la logique (dérivation de viewmodels, recherche) ; le
 * chargement / loading / error restent la responsabilité du store, géré par la
 * page.
 *
 * @param salaires   Référence réactive vers la liste des `Salaire`.
 * @param users      (Optionnel) Référence vers les `User` déjà chargés, pour
 *                   joindre le nom du salarié à chaque ligne (colonne venant de
 *                   la foreign key `fk_user`). Sans users, `listItemsWithSalarie`
 *                   renvoie un nom vide.
 * @param estPayeReel (Optionnel) Prédicat `(salaireId, montant) => booléen`
 *                   donnant l'état payé RÉEL, recalculé depuis les paiements. Le
 *                   filtre « État » l'utilise en priorité ; sans lui, il retombe
 *                   sur le drapeau figé `estPaye` de Dolibarr. À fournir dès que
 *                   la page connaît les paiements, pour un filtre juste après
 *                   toute mise à jour.
 */
export function useSalaires(
  salaires: Ref<Salaire[]>,
  users?: Ref<User[]>,
  estPayeReel?: (salaireId: number, montant: number) => boolean,
) {
  const search = ref('')

  /** Table de correspondance `id du salarié → nom`, pour la jointure. */
  const nomsParSalarieId = computed(() => {
    const table = new Map<number, string>()

    for (const user of users?.value ?? []) {
      table.set(user.id, user.nomComplet || user.nom)
    }

    return table
  })

  /** Viewmodels de ligne (tableau des salaires). */
  const listItems = computed(() => salaires.value.map(mapSalaireToListItem))

  /** Viewmodels de ligne enrichis du nom du salarié (jointure FK). */
  const listItemsWithSalarie = computed(() =>
    salaires.value.map((salaire) =>
      mapSalaireToListItemWithSalarie(salaire, nomsParSalarieId.value),
    ),
  )

  /** Y a-t-il au moins un salaire ? */
  const hasSalaires = computed(() => salaires.value.length > 0)

  /** Liste filtrée par la recherche (libellé). */
  const filteredListItems = computed(() => {
    const value = search.value.trim().toLowerCase()

    if (!value) {
      return listItems.value
    }

    return listItems.value.filter((item) => item.libelle.toLowerCase().includes(value))
  })

  /** Salaires (models) d'un salarié donné, via `fk_user` → `salarieId`. */
  function salairesBySalarie(salarieId: number): Salaire[] {
    return salaires.value.filter((salaire) => salaire.salarieId === salarieId)
  }

  // ── Filtre multi-critères ──────────────────────────────────────────────────
  // État des champs de filtre (liés aux <input> de la page).
  const filtres = reactive<SalaireFiltres>(filtresVides())

  /** `contains` insensible à la casse ; un critère vide passe toujours. */
  function contient(valeur: string, critere: string): boolean {
    const c = critere.trim().toLowerCase()
    return c === '' || valeur.toLowerCase().includes(c)
  }

  /** `valeur` dans [min, max] ; une borne vide est ignorée (dates ISO ou nombres). */
  function dansBornes(valeur: string, min: string, max: string): boolean {
    if (min && valeur < min) {
      return false
    }
    if (max && valeur > max) {
      return false
    }
    return true
  }

  function montantDansBornes(montant: number, min: string, max: string): boolean {
    if (min.trim() !== '' && montant < Number(min)) {
      return false
    }
    if (max.trim() !== '' && montant > Number(max)) {
      return false
    }
    return true
  }

  /**
   * Le salaire passe-t-il le filtre « État » ?
   *
   * Utilise l'état payé RÉEL (recalculé depuis les paiements) si un prédicat a
   * été fourni au composable ; sinon retombe sur le drapeau figé `estPaye`.
   */
  function passeEtat(item: SalaireListItemWithSalarie): boolean {
    if (filtres.etat === 'tous') {
      return true
    }

    const estPaye = estPayeReel ? estPayeReel(item.id, item.montant) : item.estPaye

    if (filtres.etat === 'paye') {
      return estPaye
    }
    if (filtres.etat === 'attente') {
      return !estPaye
    }
    return true
  }

  /**
   * Liste (enrichie du nom du salarié) filtrée par tous les critères. Un critère
   * vide n'exclut rien : les filtres se combinent en ET.
   */
  const salairesFiltres = computed<SalaireListItemWithSalarie[]>(() =>
    listItemsWithSalarie.value.filter(
      (item) =>
        contient(String(item.id), filtres.ref) &&
        contient(item.libelle, filtres.libelle) &&
        contient(item.salarieNom || String(item.salarieId), filtres.salarie) &&
        dansBornes(item.dateDebut, filtres.dateDebutDu, filtres.dateDebutAu) &&
        dansBornes(item.dateFin, filtres.dateFinDu, filtres.dateFinAu) &&
        montantDansBornes(item.montant, filtres.montantMin, filtres.montantMax) &&
        passeEtat(item),
    ),
  )

  /** Remet tous les filtres à zéro. */
  function reinitialiserFiltres() {
    Object.assign(filtres, filtresVides())
  }

  return {
    search,
    listItems,
    listItemsWithSalarie,
    filteredListItems,
    hasSalaires,
    salairesBySalarie,
    filtres,
    salairesFiltres,
    reinitialiserFiltres,
  }
}
