import type { Salarie } from '@/models/Salarie'

type DolibarrUser = {
  lastname?: string | null
  fullname?: string | null
  gender?: string | null
  login?: string | null
  weeklyhours?: number | string | null
}

export function mapDolibarrUserToSalarie(user: DolibarrUser): Salarie {
  return {
    nom: user.lastname ?? user.fullname ?? '',
    genre: user.gender ?? '',
    identifiant: user.login ?? '',
    heureTravailSemaine: Number(user.weeklyhours ?? 0),
  }
}
