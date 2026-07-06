/**
 * VIEWMODEL — filtres multi-critères de la liste des salaires
 * (src/pages/FO/Salaire.vue).
 *
 * Représente l'état des champs de filtre saisis par l'utilisateur. Toutes les
 * valeurs sont des chaînes (liées directement aux <input>) : un champ vide =
 * critère non appliqué. La logique de filtrage vit dans `useSalaires`.
 */
export type EtatFiltre = 'tous' | 'paye' | 'attente'

export type SalaireFiltres = {
  /** Ref = id du salaire (recherche « contient »). */
  ref: string
  libelle: string
  /** Bornes sur la date de début (format input AAAA-MM-JJ), inclusives. */
  dateDebutDu: string
  dateDebutAu: string
  /** Bornes sur la date de fin (format input AAAA-MM-JJ), inclusives. */
  dateFinDu: string
  dateFinAu: string
  /** Nom du salarié (recherche « contient »). */
  salarie: string
  /** Bornes de montant (chaînes ; vide = pas de borne). */
  montantMin: string
  montantMax: string
  etat: EtatFiltre
}

/** Filtres vides (aucun critère appliqué). */
export function filtresVides(): SalaireFiltres {
  return {
    ref: '',
    libelle: '',
    dateDebutDu: '',
    dateDebutAu: '',
    dateFinDu: '',
    dateFinAu: '',
    salarie: '',
    montantMin: '',
    montantMax: '',
    etat: 'tous',
  }
}
