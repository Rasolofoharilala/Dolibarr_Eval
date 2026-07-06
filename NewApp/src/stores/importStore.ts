import { defineStore } from 'pinia'
import { ref } from 'vue'

import { transformEmployes, transformSalaires } from '@/mappers/ImportMapper'
import {
  readTextFile,
  fileToBase64,
  getUsersLoginMap,
  createUser,
  uploadUserPhoto,
} from '@/services/importService'
import { createSalaire, getSalaires } from '@/services/salaireService'
import { createPayment } from '@/services/paymentService'

/** Type de paiement Dolibarr par défaut pour l'import (4 = Espèces/LIQ) : le
 * CSV ne précise pas la méthode de paiement. */
const TYPE_PAIEMENT_IMPORT = '4'

/** Marqueur d'idempotence écrit dans les commentaires du salaire créé. */
function marqueurImport(refSalaire: number): string {
  return `[import ref_salaire=${refSalaire}]`
}

/**
 * Fichiers choisis par l'utilisateur via les <input type="file"> de la page.
 * Tous optionnels : un import individuel n'a besoin que du fichier concerné.
 */
export type ImportFiles = {
  /** CSV employés (Feuille 1) — requis pour users / images / salaires. */
  employesCsv: File | null
  /** CSV salaires + paiements (Feuille 2) — requis pour l'import salaires. */
  salairesCsv: File | null
  /** Images {ref}.png — pour l'import des photos. */
  images: File[]
}

/**
 * Store d'import.
 *
 * Orchestre les trois imports dans l'ordre : users → images → salaires +
 * paiements. Chaque étape est aussi lançable individuellement : la
 * correspondance ref_employe → id Dolibarr est alors reconstruite via les
 * logins (les users doivent donc exister avant les images / salaires).
 *
 * Re-jouable : un login déjà présent est réutilisé (pas de doublon user), un
 * salaire portant le marqueur d'import est sauté (pas de doublon salaire).
 */
export const useImportStore = defineStore('import', () => {
  /** Étape en cours (null = repos). */
  const running = ref<null | 'users' | 'images' | 'salaires' | 'tout'>(null)
  const error = ref<string | null>(null)
  /** Journal lisible de l'import (une ligne par action). */
  const logs = ref<string[]>([])

  function log(message: string) {
    logs.value.push(message)
  }

  /** Employés lus depuis le CSV choisi (erreur claire si non fourni). */
  async function readEmployes(file: File | null) {
    if (!file) {
      throw new Error('Fichier employés (CSV) manquant — choisissez-le via l’input.')
    }
    return transformEmployes(await readTextFile(file))
  }

  /** Correspondance ref_employe (CSV) → id user Dolibarr, via les logins. */
  async function buildRefMap(employesFile: File | null): Promise<Map<number, number>> {
    const employes = await readEmployes(employesFile)
    const loginMap = await getUsersLoginMap()

    const map = new Map<number, number>()
    for (const employe of employes) {
      const id = loginMap.get(employe.identifiant)
      if (id !== undefined) {
        map.set(employe.refEmploye, id)
      }
    }
    return map
  }

  /** Import 1 : crée les users Dolibarr depuis le CSV employés. */
  async function runImportUsers(files: ImportFiles): Promise<boolean> {
    log('— Import des users —')
    const employes = await readEmployes(files.employesCsv)
    log(`${employes.length} employé(s) dans le fichier.`)

    const loginMap = await getUsersLoginMap()
    let ok = true

    for (const employe of employes) {
      try {
        const existant = loginMap.get(employe.identifiant)
        if (existant !== undefined) {
          log(`✓ ${employe.identifiant} : existe déjà (id ${existant}), réutilisé.`)
          continue
        }
        const id = await createUser(employe)
        log(`✓ ${employe.identifiant} : créé (id ${id}).`)
      } catch (err) {
        ok = false
        log(`✗ ${employe.identifiant} : ${err instanceof Error ? err.message : err}`)
      }
    }
    return ok
  }

  /** Import 2 : téléverse les photos {ref}.png (choisies) sur les users. */
  async function runImportImages(files: ImportFiles): Promise<boolean> {
    log('— Import des images —')

    if (files.images.length === 0) {
      log('• Aucune image sélectionnée.')
      return true
    }

    const refMap = await buildRefMap(files.employesCsv)
    // Index par ref_employe déduit du nom de fichier ({ref}.png).
    const imagesByRef = new Map<number, File>()
    for (const image of files.images) {
      const ref = Number(image.name.replace(/\.png$/i, ''))
      if (Number.isFinite(ref) && ref > 0) {
        imagesByRef.set(ref, image)
      } else {
        log(`• ${image.name} : nom non reconnu (attendu {ref}.png), ignoré.`)
      }
    }

    let ok = true
    for (const [refEmploye, image] of imagesByRef) {
      try {
        const userId = refMap.get(refEmploye)
        if (userId === undefined) {
          ok = false
          log(
            `✗ ${image.name} : employé ref ${refEmploye} introuvable (importer les users d'abord).`,
          )
          continue
        }
        const base64 = await fileToBase64(image)
        await uploadUserPhoto(userId, `${refEmploye}.png`, base64)
        log(`✓ ${image.name} : photo associée au user ${userId}.`)
      } catch (err) {
        ok = false
        log(`✗ ${image.name} : ${err instanceof Error ? err.message : err}`)
      }
    }
    return ok
  }

  /** Import 3 : crée les salaires puis leurs paiements. */
  async function runImportSalaires(files: ImportFiles): Promise<boolean> {
    log('— Import des salaires + paiements —')

    if (!files.salairesCsv) {
      throw new Error('Fichier salaires (CSV) manquant — choisissez-le via l’input.')
    }

    const refMap = await buildRefMap(files.employesCsv)
    const salaires = transformSalaires(await readTextFile(files.salairesCsv))
    log(`${salaires.length} salaire(s) dans le fichier.`)

    // Salaires déjà importés (marqueur dans les commentaires) → sautés.
    const existants = await getSalaires()
    let ok = true

    for (const salaire of salaires) {
      const marqueur = marqueurImport(salaire.refSalaire)
      try {
        const userId = refMap.get(salaire.refEmploye)
        if (userId === undefined) {
          ok = false
          log(
            `✗ salaire #${salaire.refSalaire} : employé ref ${salaire.refEmploye} introuvable (importer les users d'abord).`,
          )
          continue
        }

        if (existants.some((s) => s.commentaires?.includes(marqueur))) {
          log(`✓ salaire #${salaire.refSalaire} : déjà importé, sauté.`)
          continue
        }

        const salaireId = await createSalaire({
          salarie: String(userId),
          libelle: `Salaire du ${salaire.dateDebut} au ${salaire.dateFin}`,
          dateDebut: salaire.dateDebut,
          dateFin: salaire.dateFin,
          montant: String(salaire.montant),
          commentaires: marqueur,
        })
        log(`✓ salaire #${salaire.refSalaire} : créé (id ${salaireId}, user ${userId}).`)

        for (const paiement of salaire.paiements) {
          await createPayment({
            salaireId,
            typePaiement: TYPE_PAIEMENT_IMPORT,
            datePaiement: paiement.date,
            montant: String(paiement.montant),
          })
          log(`  ✓ paiement de ${paiement.montant} le ${paiement.date}.`)
        }
      } catch (err) {
        ok = false
        log(`✗ salaire #${salaire.refSalaire} : ${err instanceof Error ? err.message : err}`)
      }
    }
    return ok
  }

  /** Enrobe une étape : état running + gestion d'erreur globale. */
  async function execute(
    etape: 'users' | 'images' | 'salaires' | 'tout',
    action: () => Promise<boolean>,
  ): Promise<boolean> {
    if (running.value !== null) {
      return false
    }
    running.value = etape
    error.value = null

    try {
      return await action()
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Erreur inconnue'
      log(`✗ Erreur : ${error.value}`)
      console.error(err)
      return false
    } finally {
      running.value = null
    }
  }

  const importUsers = (files: ImportFiles) => execute('users', () => runImportUsers(files))
  const importImages = (files: ImportFiles) => execute('images', () => runImportImages(files))
  const importSalaires = (files: ImportFiles) => execute('salaires', () => runImportSalaires(files))

  /** Import global : users → images (sauf si exclues) → salaires + paiements. */
  function importAll(files: ImportFiles, sansImages: boolean) {
    return execute('tout', async () => {
      const okUsers = await runImportUsers(files)
      const okImages = sansImages ? true : await runImportImages(files)
      const okSalaires = await runImportSalaires(files)
      return okUsers && okImages && okSalaires
    })
  }

  function clearLogs() {
    logs.value = []
    error.value = null
  }

  return {
    running,
    error,
    logs,
    importUsers,
    importImages,
    importSalaires,
    importAll,
    clearLogs,
  }
})
