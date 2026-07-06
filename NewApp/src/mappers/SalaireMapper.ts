import type { DolibarrSalaire } from '@/types/DolibarrSalaire'
import type { Salaire } from '@/models/Salaire'
import type { SalaireListItem } from '@/view-models/SalaireListItem'
import type { SalaireListItemWithSalarie } from '@/view-models/SalaireListItemWithSalarie'
import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'

/**
 * Mapper des salaires Dolibarr.
 *
 * Transforme la donnée BRUTE (`DolibarrSalaire`, miroir du retour /salaries)
 * vers le model métier `Salaire`, puis vers les viewmodels dérivés. Gère aussi
 * le sens « formulaire → payload Dolibarr POST ». Seul endroit qui connaît les
 * noms de champs Dolibarr et leurs conversions de type.
 */

type CreateDolibarrSalairePayload = {
  fk_user: string
  label: string
  amount: string
  datesp: number
  dateep: number
  // NB : à la CRÉATION, Salary::create ne persiste que le champ `note` (nom de
  // la colonne) — un note_private envoyé ici serait ignoré. À la lecture, l'API
  // renvoie cette colonne sous le nom note_private.
  note: string
  paye: string
}

/**
 * Body PUT /salaries/{id}. Identique à la création moins `paye` : on ne veut
 * pas réinitialiser l'état « payé » d'un salaire lors d'une simple édition de
 * ses champs (libellé, montant, dates, salarié, commentaires).
 */
type UpdateDolibarrSalairePayload = Omit<CreateDolibarrSalairePayload, 'paye'>

function toNullableNumber(value: string | number | null | undefined): number | null {
  return value === null || value === undefined ? null : Number(value)
}

function dateInputToTimestamp(date: string): number {
  return Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000)
}

function timestampToInputDate(timestamp: string | number | null | undefined): string {
  if (!timestamp) {
    return ''
  }

  const date = new Date(Number(timestamp) * 1000)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

/** Donnée brute Dolibarr → model métier global. */
export function mapDolibarrSalaireToSalaire(salaire: DolibarrSalaire): Salaire {
  return {
    id: Number(salaire.id ?? 0),
    ref: String(salaire.ref ?? ''),
    salarieId: Number(salaire.fk_user ?? 0),
    libelle: salaire.label ?? '',
    montant: Number(salaire.amount ?? 0),
    dateDebut: timestampToInputDate(salaire.datesp),
    dateFin: timestampToInputDate(salaire.dateep),
    commentaires: salaire.note_private ?? null,
    estPaye: String(salaire.paye) === '1',
    status: toNullableNumber(salaire.status),
    typePaiement: toNullableNumber(salaire.type_payment),
    typePaiementCode: salaire.type_payment_code ?? '',
  }
}

/** Model métier → viewmodel de ligne de tableau (liste des salaires). */
export function mapSalaireToListItem(salaire: Salaire): SalaireListItem {
  return {
    id: salaire.id,
    libelle: salaire.libelle,
    salarieId: salaire.salarieId,
    montant: salaire.montant,
    dateDebut: salaire.dateDebut,
    dateFin: salaire.dateFin,
    estPaye: salaire.estPaye,
  }
}

/**
 * Model métier → viewmodel de ligne ENRICHIE du nom du salarié.
 *
 * Le mapper reste PUR : il ne va rien chercher, on lui passe la table de
 * correspondance `id du salarié → nom` (construite en amont, dans le
 * composable, à partir des users déjà chargés).
 */
export function mapSalaireToListItemWithSalarie(
  salaire: Salaire,
  nomsParSalarieId: Map<number, string>,
): SalaireListItemWithSalarie {
  return {
    ...mapSalaireToListItem(salaire),
    salarieNom: nomsParSalarieId.get(salaire.salarieId) ?? '',
  }
}

/** Viewmodel de formulaire → payload Dolibarr POST /salaries. */
export function mapSalaireFormToDolibarrPayload(
  payload: SalaireFormPayload,
): CreateDolibarrSalairePayload {
  return {
    fk_user: payload.salarie,
    label: payload.libelle,
    amount: payload.montant,
    datesp: dateInputToTimestamp(payload.dateDebut),
    dateep: dateInputToTimestamp(payload.dateFin),
    note: payload.commentaires,
    paye: '0',
  }
}

/** Viewmodel de formulaire → payload Dolibarr PUT /salaries/{id} (sans `paye`). */
export function mapSalaireFormToUpdatePayload(
  payload: SalaireFormPayload,
): UpdateDolibarrSalairePayload {
  return {
    fk_user: payload.salarie,
    label: payload.libelle,
    amount: payload.montant,
    datesp: dateInputToTimestamp(payload.dateDebut),
    dateep: dateInputToTimestamp(payload.dateFin),
    note: payload.commentaires,
  }
}
