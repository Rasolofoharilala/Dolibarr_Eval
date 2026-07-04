/**
 * Type BRUT du retour Dolibarr `GET /users`.
 *
 * Miroir (volontairement large) de la réponse de l'API afin de ne pas avoir à
 * rouvrir le swagger à chaque fois. Beaucoup de champs sont inutiles pour le
 * projet : ils sont regroupés en fin de type et signalés comme tels.
 *
 * NE PAS consommer ce type directement dans les pages / stores : il représente
 * la donnée brute Dolibarr. Passer par un mapper (UserMapper) pour obtenir un
 * `User` (model) ou un viewmodel.
 *
 * Dolibarr renvoie la plupart des valeurs numériques sous forme de chaînes
 * (ex: "1", "999000.00000000"), d'où les unions `string | number`.
 */
export type DolibarrUser = {
  // --- Identité / champs métier utiles ---
  id: string | number
  entity: string | number | null
  ref: string | number | null
  ref_employee: string | null
  statut: string | number | null
  status: string | number | null

  login: string | null
  lastname: string | null
  firstname: string | null
  fullname: string | null
  gender: string | null
  civility_code: string | null
  birth: string | null

  employee: string | number | null
  admin: string | number | null
  job: string | null

  email: string | null
  personal_email: string | null
  office_phone: string | null
  office_fax: string | null
  user_mobile: string | null
  personal_mobile: string | null

  address: string | null
  zip: string | null
  town: string | null
  country_id: string | number | null
  country_code: string | null
  state_id: string | number | null

  // Rémunération
  salary: string | number | null
  salaryextra: string | number | null
  thm: string | number | null
  tjm: string | number | null
  weeklyhours: string | number | null
  dateemployment: string | null
  dateemploymentend: string | null

  // Liens
  fk_user: string | number | null
  fk_member: string | number | null
  socid: string | number | null
  fk_establishment: string | number | null
  label_establishment: string | null

  // Traçabilité
  datec: string | number | null
  datem: string | number | null
  datelastlogin: string | number | null
  datepreviouslogin: string | number | null
  user_creation_id: string | number | null
  user_modification_id: string | number | null

  // Droits (structure imbriquée Dolibarr)
  rights: Record<string, unknown> | null

  // --- Champs rarement utiles (miroir swagger, à ignorer côté métier) ---
  module?: string | null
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
  region_id?: string | number | null
  barcode_type?: string | number | null
  barcode_type_coder?: string | null
  mode_reglement_id?: string | number | null
  cond_reglement_id?: string | number | null
  demand_reason_id?: string | number | null
  transport_mode_id?: string | number | null
  shipping_method?: string | null
  fk_multicurrency?: string | number | null
  multicurrency_code?: string | null
  multicurrency_tx?: string | number | null
  multicurrency_total_ht?: string | number | null
  multicurrency_total_tva?: string | number | null
  multicurrency_total_localtax1?: string | number | null
  multicurrency_total_localtax2?: string | number | null
  multicurrency_total_ttc?: string | number | null
  last_main_doc?: string | null
  fk_account?: string | number | null
  note_public?: string | null
  note_private?: string | null
  actiontypecode?: string | null
  name?: string | null
  civility_id?: string | number | null
  date_creation?: string | number | null
  date_validation?: string | number | null
  date_modification?: string | number | null
  tms?: string | number | null
  date_cloture?: string | number | null
  user_validation_id?: string | number | null
  user_closing_id?: string | number | null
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
  email_oauth2?: string | null
  socialnetworks?: unknown[]
  signature?: string | null
  pass_crypted?: string | null
  fk_user_expense_validator?: string | number | null
  fk_user_holiday_validator?: string | number | null
  clicktodial_url?: string | null
  clicktodial_login?: string | null
  clicktodial_poste?: string | null
  datelastpassvalidation?: string | null
  flagdelsessionsbefore?: string | number | null
  iplastlogin?: string | null
  ippreviouslogin?: string | null
  datestartvalidity?: string | null
  dateendvalidity?: string | null
  photo?: string | null
  lang?: string | null
  user_group_list?: unknown | null
  conf?: Record<string, unknown>
  users?: unknown[]
  parentof?: unknown | null
  accountancy_code_user_general?: string | null
  accountancy_code?: string | null
  color?: string | null
  default_c_exp_tax_cat?: string | number | null
  national_registration_number?: string | null
  default_range?: string | number | null
  fk_warehouse?: string | number | null
  usergroup_entity?: unknown | null
  url?: string | null
}
