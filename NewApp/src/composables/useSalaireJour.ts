import {
  NombreDeJourDansIntervalles,
  ajouterJours,
  calculerIntervallesLibres,
  type Intervalle,
} from '@/utils/dateIntervalles'
import type { Salaire } from '@/models/Salaire'
import type { JourFerie } from '@/models/JourFerie'
import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'

/**
 * Composable — génération d'un salaire « au jour » pour un mois donné.
 *
 * Logique métier PURE (aucun store, aucune I/O) : on lui passe les données
 * (salaires existants, jours fériés) et les paramètres (salaire/jour,
 * majoration), il renvoie les payloads de salaire à créer. Chaque fonction est
 * isolée et testable indépendamment.
 */
export function useSalaireJour() {
  /**
   * Filtre les salaires d'UN salarié qui touchent le mois/année demandé.
   *
   * Un salaire est retenu dès que son intervalle [dateDebut, dateFin] chevauche
   * le mois (même partiellement). Les bornes seront clampées plus tard.
   */
  function salairesDuMois(
    salaires: Salaire[],
    salarieId: number,
    annee: number,
    mois: number,
  ): Salaire[] {
    const prefixeMois = `${annee}-${String(mois).padStart(2, '0')}`
    const debutMois = `${prefixeMois}-01`
    // Dernier jour : on compare en ISO, borne haute = fin du mois.
    const finMois = `${prefixeMois}-31`

    return salaires
      .filter((s) => s.salarieId === salarieId)
      .filter((s) => s.dateDebut <= finMois && s.dateFin >= debutMois)
      .sort((a, b) => a.dateDebut.localeCompare(b.dateDebut))
  }

  /** Salaires (models) → intervalles occupés (juste les dates). */
  function versIntervalles(salaires: Salaire[]): Intervalle[] {
    return salaires.map((s) => ({ dateDebut: s.dateDebut, dateFin: s.dateFin }))
  }

  /**
   * Ensemble des dates fériées (ISO `YYYY-MM-DD`) pour recherche O(1).
   *
   * Le model `JourFerie` porte maintenant une date UNIQUE. Par compatibilité, on
   * lit `date` si présent, sinon on retombe sur `dateDebut`.
   */
  function ensembleDatesFeriees(joursFeries: JourFerie[]): Set<string> {
    const set = new Set<string>()
    for (const jf of joursFeries) {
      const date = (jf as JourFerie & { date?: string }).date ?? jf.dateDebut
      if (date) {
        set.add(date)
      }
    }
    return set
  }

  /**
   * Montant d'un intervalle : somme jour par jour.
   *   - jour normal → salaireParJour
   *   - jour férié  → salaireParJour × (1 + majorationPct / 100)
   *
   * Ex : salaire=10, majoration=100 %, 4 jours normaux + 1 férié
   *      = 40 + 20 = 60.
   */
  function montantIntervalle(
    intervalle: Intervalle,
    datesFeriees: Set<string>,
    salaireParJour: number,
    majorationPct: number,
  ): number {
    const nbJours = NombreDeJourDansIntervalles(intervalle.dateDebut, intervalle.dateFin)
    const facteurFerie = 1 + majorationPct / 100

    let total = 0
    for (let i = 0; i < nbJours; i++) {
      const jour = ajouterJours(intervalle.dateDebut, i)
      total += datesFeriees.has(jour) ? salaireParJour * facteurFerie : salaireParJour
    }
    return total
  }

  /**
   * Génère les payloads de salaire pour UN salarié sur un mois.
   *
   * Enchaîne : salaires du mois → intervalles occupés → intervalles LIBRES
   * (trous) → un payload par trou, montant majoré sur les jours fériés.
   */
  function genererPayloadsPourSalarie(params: {
    salarieId: number
    annee: number
    mois: number
    salaireParJour: number
    majorationPct: number
    salaires: Salaire[]
    joursFeries: JourFerie[]
  }): SalaireFormPayload[] {
    const { salarieId, annee, mois, salaireParJour, majorationPct, salaires, joursFeries } = params

    const occupes = versIntervalles(salairesDuMois(salaires, salarieId, annee, mois))
    const trous = calculerIntervallesLibres(annee, mois, occupes)
    const datesFeriees = ensembleDatesFeriees(joursFeries)

    return trous.map((trou) => {
      const montant = montantIntervalle(trou, datesFeriees, salaireParJour, majorationPct)
      return {
        salarie: String(salarieId),
        libelle: `Salaire du ${trou.dateDebut} au ${trou.dateFin}`,
        dateDebut: trou.dateDebut,
        dateFin: trou.dateFin,
        montant: String(montant),
        commentaires: '',
      }
    })
  }

  return {
    salairesDuMois,
    versIntervalles,
    ensembleDatesFeriees,
    montantIntervalle,
    genererPayloadsPourSalarie,
  }
}
