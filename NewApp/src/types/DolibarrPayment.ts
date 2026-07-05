/**
 * Type BRUT du retour Dolibarr `GET /salaries/payments`.
 *
 * Miroir (volontairement large) de la réponse réelle de l'API, afin de ne pas
 * avoir à rouvrir le swagger à chaque fois. Beaucoup de champs sont inutiles
 * pour le projet : ils sont regroupés en fin de type et signalés comme tels.
 *
 * NE PAS consommer ce type directement dans les pages / stores : passer par un
 * mapper (PaymentMapper) pour obtenir un `Payment` (model) ou un viewmodel.
 *
 * Dolibarr renvoie la plupart des valeurs numériques sous forme de chaînes
 * (ex: "10", "1000.00000000"), d'où les unions `string | number`.
 */
export type DolibarrPayment = {
  // --- Champs métier utiles ---
  id: string | number
  ref: string | number | null

  // Salaire rattaché (clé étrangère servant à regrouper les paiements).
  fk_salary: string | number | null

  amount: string | number | null

  // Dates (timestamps Unix en secondes)
  datepaye: string | number | null
  datep: string | number | null
  datev: string | number | null
  datec: string | number | null

  // Type de paiement
  fk_typepayment: string | number | null
  type_code: string | null
  type_label: string | null

  num_payment: string | null
  fk_user_author: string | number | null

  // --- Champs rarement utiles (miroir du retour, à ignorer côté métier) ---
  module?: string | null
  entity?: string | number | null
  import_key?: string | null
  array_options?: unknown[]
  array_languages?: unknown | null
  contacts_ids?: unknown | null
  contacts_ids_internal?: unknown | null
  linkedObjectsIds?: unknown | null
  canvas?: string | null
  fk_project?: string | number | null
  contact_id?: string | number | null
  user?: unknown | null
  product?: unknown | null
  origin_type?: string | null
  origin_id?: string | number | null
  ref_ext?: string | number | null
  statut?: string | number | null
  status?: string | number | null
  country_id?: string | number | null
  country_code?: string | null
  state_id?: string | number | null
  region_id?: string | number | null
  barcode_type?: string | number | null
  barcode_type_coder?: string | null
  mode_reglement_id?: string | number | null
  cond_reglement_id?: string | number | null
  demand_reason_id?: string | number | null
  transport_mode_id?: string | number | null
  shipping_method_id?: string | number | null
  shipping_method?: string | null
  fk_multicurrency?: string | number | null
  multicurrency_code?: string | null
  multicurrency_tx?: string | number | null
  multicurrency_total_ht?: string | number | null
  multicurrency_total_tva?: string | number | null
  multicurrency_total_localtax1?: string | number | null
  multicurrency_total_localtax2?: string | number | null
  multicurrency_total_ttc?: string | number | null
  model_pdf?: string | null
  last_main_doc?: string | null
  fk_account?: string | number | null
  note_public?: string | null
  note_private?: string | null
  total_ht?: string | number | null
  total_tva?: string | number | null
  total_localtax1?: string | number | null
  total_localtax2?: string | number | null
  total_ttc?: string | number | null
  lines?: unknown | null
  actiontypecode?: string | null
  name?: string | null
  lastname?: string | null
  firstname?: string | null
  civility_id?: string | number | null
  civility_code?: string | null
  date_creation?: string | number | null
  date_validation?: string | number | null
  date_modification?: string | number | null
  tms?: string | number | null
  date_cloture?: string | number | null
  user_creation_id?: string | number | null
  user_validation_id?: string | number | null
  user_closing_id?: string | number | null
  user_modification_id?: string | number | null
  fk_user_creat?: string | number | null
  fk_user_modif?: string | number | null
  specimen?: number
  totalpaid?: string | number | null
  totalpaid_multicurrency?: string | number | null
  extraparams?: unknown[]
  cond_reglement_supplier_id?: string | number | null
  deposit_percent?: string | number | null
  retained_warranty_fk_cond_reglement?: string | number | null
  warehouse_id?: string | number | null
  chid?: string | number | null
  total?: string | number | null
  amounts?: unknown[]
  bank_line?: string | number | null
  bank_account?: string | number | null
}
