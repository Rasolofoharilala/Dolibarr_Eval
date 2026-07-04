/**
 * Type BRUT du retour Dolibarr `GET /salaries`.
 *
 * Miroir (volontairement large) de la réponse réelle de l'API. Le swagger
 * Dolibarr ne décrit pas cet objet (typé `array of string`), ce type est donc
 * construit à partir du JSON réellement renvoyé, pour ne pas avoir à le
 * réinspecter à chaque fois.
 *
 * NE PAS consommer ce type dans les pages / stores : passer par un mapper
 * (SalaireMapper) pour obtenir un `Salaire` (model) ou un viewmodel.
 *
 * Dolibarr renvoie la plupart des valeurs numériques sous forme de chaînes
 * (ex: "1", "111000.00000000"), d'où les unions `string | number`.
 */
export type DolibarrSalaire = {
  // --- Champs métier utiles ---
  id: string | number
  ref: string | number | null
  status: string | number | null
  statut: string | number | null

  fk_user: string | number | null
  fk_user_author: string | number | null

  label: string | null
  amount: string | number | null

  datesp: string | number | null
  dateep: string | number | null
  datep: string | number | null
  datev: string | number | null

  type_payment: string | number | null
  type_payment_code: string | null
  paye: string | number | null

  note_public: string | null
  note_private: string | null

  accountid: string | number | null
  fk_account: string | number | null
  fk_project: string | number | null

  totalpaid: string | number | null
  resteapayer: string | number | null
  tms: string | number | null

  // --- Champs rarement utiles (miroir du retour, à ignorer côté métier) ---
  module?: string | null
  import_key?: string | null
  array_options?: unknown[]
  array_languages?: unknown | null
  contacts_ids?: unknown | null
  contacts_ids_internal?: unknown | null
  linkedObjectsIds?: unknown | null
  canvas?: string | null
  contact_id?: string | number | null
  user?: unknown | null
  product?: unknown | null
  origin_type?: string | null
  origin_id?: string | number | null
  ref_ext?: string | number | null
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
  date_cloture?: string | number | null
  user_creation_id?: string | number | null
  user_validation_id?: string | number | null
  user_closing_id?: string | number | null
  user_modification_id?: string | number | null
  fk_user_creat?: string | number | null
  fk_user_modif?: string | number | null
  specimen?: number
  totalpaid_multicurrency?: string | number | null
  extraparams?: unknown[]
  cond_reglement_supplier_id?: string | number | null
  deposit_percent?: string | number | null
  retained_warranty_fk_cond_reglement?: string | number | null
  warehouse_id?: string | number | null
  salary?: string | number | null
}
