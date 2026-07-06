import { describe, it, expect } from 'vitest'

import { NombreDeJourDansIntervalles, calculerIntervallesLibres } from '@/utils/dateIntervalles'
import { useSalaireJour } from '@/composables/useSalaireJour'
import type { Salaire } from '@/models/Salaire'
import type { JourFerie } from '@/models/JourFerie'

// Fabrique un Salaire minimal (seuls les champs utilisés au calcul comptent).
function salaire(salarieId: number, dateDebut: string, dateFin: string): Salaire {
  return {
    id: 0,
    ref: '',
    salarieId,
    libelle: '',
    montant: 0,
    dateDebut,
    dateFin,
    commentaires: null,
    estPaye: false,
    status: null,
    typePaiement: null,
    typePaiementCode: '',
  }
}

function jourFerie(date: string): JourFerie {
  return { id: 0, libelle: '', date, dateDebut: date, dateFin: date, dateCreation: '' }
}

describe('NombreDeJourDansIntervalles', () => {
  it('compte les bornes de façon inclusive', () => {
    expect(NombreDeJourDansIntervalles('2026-03-01', '2026-03-10')).toBe(10)
    expect(NombreDeJourDansIntervalles('2026-03-05', '2026-03-05')).toBe(1)
  })

  it('renvoie 0 pour un intervalle inversé', () => {
    expect(NombreDeJourDansIntervalles('2026-03-10', '2026-03-01')).toBe(0)
  })

  it('traverse correctement un changement de mois', () => {
    // 28 fév → 2 mars 2026 (février non bissextile) = 28,1,2 = 3 jours.
    expect(NombreDeJourDansIntervalles('2026-02-28', '2026-03-02')).toBe(3)
  })
})

describe('calculerIntervallesLibres', () => {
  it('rend tout le mois libre quand rien n’est occupé', () => {
    const libres = calculerIntervallesLibres(2026, 3, [])
    expect(libres).toEqual([{ dateDebut: '2026-03-01', dateFin: '2026-03-31' }])
  })

  it('gère un seul salaire au début : 1-10 occupé → 11-31 libre', () => {
    const libres = calculerIntervallesLibres(2026, 3, [
      { dateDebut: '2026-03-01', dateFin: '2026-03-10' },
    ])
    expect(libres).toEqual([{ dateDebut: '2026-03-11', dateFin: '2026-03-31' }])
  })

  it('gère les intervalles ESPACÉS : 2-10 et 15-26 → 1, 11-14, 27-31', () => {
    const libres = calculerIntervallesLibres(2026, 3, [
      { dateDebut: '2026-03-02', dateFin: '2026-03-10' },
      { dateDebut: '2026-03-15', dateFin: '2026-03-26' },
    ])
    expect(libres).toEqual([
      { dateDebut: '2026-03-01', dateFin: '2026-03-01' },
      { dateDebut: '2026-03-11', dateFin: '2026-03-14' },
      { dateDebut: '2026-03-27', dateFin: '2026-03-31' },
    ])
  })

  it('année BISSEXTILE : février 2024 va jusqu’au 29', () => {
    const libres = calculerIntervallesLibres(2024, 2, [])
    expect(libres).toEqual([{ dateDebut: '2024-02-01', dateFin: '2024-02-29' }])
  })

  it('année NON bissextile : février 2026 s’arrête au 28', () => {
    const libres = calculerIntervallesLibres(2026, 2, [])
    expect(libres).toEqual([{ dateDebut: '2026-02-01', dateFin: '2026-02-28' }])
  })

  it('clampe un salaire qui déborde du mois', () => {
    const libres = calculerIntervallesLibres(2026, 3, [
      { dateDebut: '2026-02-20', dateFin: '2026-03-05' },
    ])
    expect(libres).toEqual([{ dateDebut: '2026-03-06', dateFin: '2026-03-31' }])
  })
})

describe('useSalaireJour — montant et majoration', () => {
  const { montantIntervalle, ensembleDatesFeriees, genererPayloadsPourSalarie } = useSalaireJour()

  it('additionne les jours normaux au salaire/jour', () => {
    const montant = montantIntervalle(
      { dateDebut: '2026-03-01', dateFin: '2026-03-05' },
      new Set(),
      10,
      100,
    )
    expect(montant).toBe(50) // 5 jours × 10
  })

  it('majore un jour férié : salaire=10, majo=100% → jour férié vaut 20', () => {
    const feries = ensembleDatesFeriees([jourFerie('2026-03-03')])
    const montant = montantIntervalle(
      { dateDebut: '2026-03-01', dateFin: '2026-03-05' },
      feries,
      10,
      100,
    )
    // 4 jours normaux (40) + 1 férié majoré (20) = 60.
    expect(montant).toBe(60)
  })

  it('génère un payload par trou, avec montant majoré', () => {
    const salaires = [
      salaire(7, '2026-03-02', '2026-03-10'),
      salaire(7, '2026-03-15', '2026-03-26'),
    ]
    const payloads = genererPayloadsPourSalarie({
      salarieId: 7,
      annee: 2026,
      mois: 3,
      salaireParJour: 10,
      majorationPct: 100,
      salaires,
      joursFeries: [jourFerie('2026-03-12')], // dans le trou 11-14
    })

    expect(payloads.map((p) => [p.dateDebut, p.dateFin])).toEqual([
      ['2026-03-01', '2026-03-01'],
      ['2026-03-11', '2026-03-14'],
      ['2026-03-27', '2026-03-31'],
    ])
    // Trou 11-14 = 4 jours dont le 12 férié : 3×10 + 1×20 = 50.
    expect(payloads[1].montant).toBe('50')
    // Trou 1-1 = 1 jour normal = 10.
    expect(payloads[0].montant).toBe('10')
    // Trou 27-31 = 5 jours normaux = 50.
    expect(payloads[2].montant).toBe('50')
  })
})
