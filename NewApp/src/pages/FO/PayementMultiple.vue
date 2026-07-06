<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaireMultiple } from '@/composables/useSalaireMultiple'
import { useSalaireJour } from '@/composables/useSalaireJour'
import { useJourFerieStore } from '@/stores/jourFerieStore'

import { usePaymentStore } from '@/stores/paymentStore'
import { usePayments } from '@/composables/usePayments'
import { EPSILON } from '@/utils/statutSalaire'
import type { PaymentFormPayload } from '@/view-models/PaymentFormPayload'

defineOptions({ name: 'FoSalaireJourPage' })

const paymentStore = usePaymentStore()
const { payments } = storeToRefs(paymentStore)
const { resteAPayerSalaire, sumPayementDejaPayer, listItemsByIdSalary } = usePayments(payments)

const userStore = useUserStore()
const { users, loading: usersLoading, error: usersError } = storeToRefs(userStore)

const salaireStore = useSalaireStore()
const { salaires, saving: salaireSaving } = storeToRefs(salaireStore)

const jourFerieStore = useJourFerieStore()

// Logique métier de génération « au jour » (pure, testable isolément).
const { salairesDuMois } = useSalaireJour()

// Composable : filtre de sélection des salariés (poste, genre, heures).
const { filtres, postes, salariesFiltres, reinitialiserFiltres } = useSalaireMultiple(users)

// Salariés exclus manuellement de la génération (par id). Le filtre les garde
// dans la liste, mais on ignore leur paiement au moment de générer.
const exclus = ref<Set<number>>(new Set())

function estExclu(id: number): boolean {
  return exclus.value.has(id)
}

function basculerExclusion(id: number) {
  // Recrée le Set pour déclencher la réactivité Vue.
  const suivant = new Set(exclus.value)
  if (suivant.has(id)) {
    suivant.delete(id)
  } else {
    suivant.add(id)
  }
  exclus.value = suivant
}

// Salariés réellement retenus : filtrés ET non exclus. C'est cette liste qui
// sert de base à la génération et au compteur du bouton.
const salariesRetenus = computed(() =>
  salariesFiltres.value.filter((salarie) => !exclus.value.has(salarie.id)),
)

// Champs de génération du salaire.
const MoisAnnees = ref('')
const PostePrioritaire = ref('')
const MontantDistribue = ref('')

// Retour après génération.
const message = ref<string | null>(null)
const generation = ref(false)

const posteParSalarieId = computed(() => {
  const table = new Map<number, string>()
  for (const salarie of users.value) {
    table.set(salarie.id, salarie.poste)
  }
  return table
})

// Premier traitement: recuperation selons la date
const salairesDuMoisSaisie = computed(() => {
  if (!MoisAnnees.value) {
    return []
  }
  const [anneeStr, moisStr] = MoisAnnees.value.split('-')
  const annee = Number(anneeStr)
  const mois = Number(moisStr)

  const liste = salariesRetenus.value.flatMap((salarie) =>
    salairesDuMois(salaires.value, salarie.id, annee, mois),
  )

  return [...liste].sort((a, b) => {
    const aPrio =
      PostePrioritaire.value !== '' &&
      posteParSalarieId.value.get(a.salarieId) === PostePrioritaire.value
    const bPrio =
      PostePrioritaire.value !== '' &&
      posteParSalarieId.value.get(b.salarieId) === PostePrioritaire.value

    if (aPrio !== bPrio) {
      return Number(bPrio) - Number(aPrio)
    }
    return b.dateDebut.localeCompare(a.dateDebut)
  })
})

async function distribuerPaiements() {
  message.value = null

  let budget = Number(MontantDistribue.value || 0)
  if (budget <= 0) {
    message.value = 'Veuillez saisir un montant à distribuer.'
    return
  }

  generation.value = true
  // Snapshot des paiements AVANT l'opération, pour n'afficher ensuite que ceux
  // créés par cette distribution.
  idsPaiementsAvant.value = new Set(payments.value.map((p) => p.id))
  const aujourdhui = new Date().toISOString().slice(0, 10) // AAAA-MM-JJ
  let payes = 0

  for (const salaire of salairesDuMoisSaisie.value) {
    if (budget <= EPSILON) {
      break // budget épuisé → on arrête la boucle
    }

    const reste = resteAPayerSalaire(salaire.id, salaire.montant)
    if (reste <= EPSILON) {
      continue // salaire déjà soldé → on passe au suivant
    }

    const aPayer = Math.min(reste, budget)

    const payload: PaymentFormPayload = {
      salaireId: salaire.id,
      typePaiement: '4', // 4 = LIQ (espèces). À adapter si besoin.
      datePaiement: aujourdhui,
      montant: String(aPayer),
    }

    const ok = await paymentStore.createPayment(payload)
    if (ok) {
      budget -= aPayer
      payes += 1
    }
  }

  generation.value = false
  message.value = `Distribution terminée : ${payes} paiement(s). Reste non distribué : ${budget.toFixed(2)}.`
}

// Recuperation selo
// const salaireDuMoisSaisie_PostePrio = computed(() => {

// })
// Total des salaires affichés (liste du mois, poste prioritaire d'abord).
const totalMontant = computed(() =>
  salairesDuMoisSaisie.value.reduce((somme, s) => somme + s.montant, 0),
)
// Total déjà réglé (tous paiements confondus) sur ces salaires.
const totalPaye = computed(() =>
  salairesDuMoisSaisie.value.reduce((somme, s) => somme + sumPayementDejaPayer(s.id), 0),
)

// Formatage monétaire commun (2 décimales, format fr-FR).
function formatMontant(valeur: number): string {
  return valeur.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// Nom du salarié par id (les salaires ne portent que salarieId).
function nomSalarie(salarieId: number): string {
  const salarie = users.value.find((u) => u.id === salarieId)
  return salarie ? salarie.nomComplet || salarie.nom : String(salarieId)
}

// Paiements effectués PENDANT cette opération de distribution (snapshot).
// On mémorise les ids des paiements existants AVANT de distribuer ; après, tout
// paiement dont l'id n'était pas dans ce snapshot a été créé par l'opération.
const idsPaiementsAvant = ref<Set<number>>(new Set())

const paiementsDeCetteOperation = computed(() =>
  payments.value.filter((p) => !idsPaiementsAvant.value.has(p.id)),
)

// Total des paiements effectués lors de cette opération.
const totalPaiementsOperation = computed(() =>
  paiementsDeCetteOperation.value.reduce((somme, p) => somme + p.montant, 0),
)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
  jourFerieStore.loadJoursFeries()
  paymentStore.loadPayments()
})

/**
 * Génère le salaire « au jour » de TOUS les salariés retenus, pour le mois
 * choisi. Pour chaque salarié :
 *   1. on récupère ses salaires existants qui touchent le mois ;
 *   2. on calcule les intervalles NON couverts (les « trous ») ;
 *   3. on crée UN salaire par trou, montant = nb jours × salaire/jour, avec
 *      majoration sur les jours fériés du mois.
 */
// async function genererSalaire() {
//   message.value = null

//   if (salariesRetenus.value.length === 0) {
//     message.value = 'Aucun salarié retenu (tous filtrés ou exclus).'
//     return
//   }
//   if (!MoisAnnees.value) {
//     message.value = "Veuillez renseigner le mois et l'année."
//     return
//   }
//   if (!salaireParJour.value) {
//     message.value = 'Veuillez saisir le salaire par jour.'
//     return
//   }

//   const [annee, mois] = MoisAnnees.value.split('-').map(Number)
//   const salaire = Number(salaireParJour.value)
//   const majoration = Number(MajorationSalaireFeriee.value || 0)

//   generation.value = true

//   // Jours fériés du mois choisi (une seule requête, réutilisée pour tous).
//   const joursFeriesDuMois = await jourFerieStore.getJoursFeriesByMois(MoisAnnees.value)

//   let crees = 0
//   let echecs = 0

//   for (const salarieRow of salariesRetenus.value) {
//     const payloads = genererPayloadsPourSalarie({
//       salarieId: salarieRow.id,
//       annee,
//       mois,
//       salaireParJour: salaire,
//       majorationPct: majoration,
//       salaires: salaires.value,
//       joursFeries: joursFeriesDuMois,
//     })

//     for (const payload of payloads) {
//       const ok = await salaireStore.createSalaire(payload)
//       if (ok) {
//         crees += 1
//       } else {
//         echecs += 1
//       }
//     }
//   }

//   generation.value = false
//   message.value = `Génération terminée : ${crees} salaire(s) créé(s)${
//     echecs > 0 ? `, ${echecs} échec(s)` : ''
//   }.`
// }

// async function ajouterPaiement(salaireId: number, montantSalaire: number) {
//   const form = getForm(salaireId)

//   if (!form.montant || Number(form.montant) <= 0) {
//     return
//   }

//   // Protection : le montant saisi ne doit pas dépasser le reste à payer,
//   // sinon on créerait un « déjà payé » supérieur au salaire (reste négatif).
//   const reste = resteAPayerSalaire(salaireId, montantSalaire)
//   if (Number(form.montant) > reste + EPSILON) {
//     window.alert(
//       `Le montant saisi (${formatMontant(Number(form.montant))}) dépasse le reste à payer (${formatMontant(reste)}).`,
//     )
//     return
//   }

//   const payload: PaymentFormPayload = {
//     salaireId,
//     typePaiement: form.typePaiement,
//     datePaiement: form.datePaiement,
//     montant: form.montant,
//   }

//   const ok = await paymentStore.createPayment(payload)
//   if (ok) {
//     // Réinitialise le montant, garde le type et la date pour un saisie rapide.
//     form.montant = ''
//   }
// }

function affiche() {
  console.log('Poste prioritaire: ' + PostePrioritaire.value)
  console.log('Mois Annee: ' + MoisAnnees.value)
  console.log('Montant Distribue: ' + MontantDistribue.value)
  console.log('Salaire du mois Saisie:', salairesDuMoisSaisie.value)
}
</script>

<template>
  <FoNavbar />

  <main class="page">
    <h1>Payement Multiple:</h1>

    <p v-if="usersLoading" class="state">Chargement des salariés...</p>
    <p v-else-if="usersError" class="state state-error">{{ usersError }}</p>

    <template v-else>
      <!-- Filtre de sélection des salariés -->
      <!-- <section class="card">
        <h2>Filtre des salariés</h2>

        <div class="filters">
          <label class="field">
            <span>Poste</span>
            <select v-model="filtres.poste">
              <option value="">Tous</option>
              <option v-for="poste in postes" :key="poste" :value="poste">{{ poste }}</option>
            </select>
          </label>

          <label class="field">
            <span>Genre</span>
            <select v-model="filtres.genre">
              <option value="">Tous</option>
              <option value="man">Homme</option>
              <option value="woman">Femme</option>
            </select>
          </label>

          <div class="field range">
            <span>Heures / semaine</span>
            <div class="range-inputs">
              <input
                v-model="filtres.heuresMin"
                type="number"
                min="0"
                placeholder="Min"
                aria-label="Heures min"
              />
              <input
                v-model="filtres.heuresMax"
                type="number"
                min="0"
                placeholder="Max"
                aria-label="Heures max"
              />
            </div>
          </div>

          <button type="button" class="reset-btn" @click="reinitialiserFiltres">
            Réinitialiser
          </button>
        </div>
      </section> -->

      <!-- Salariés sélectionnés par le filtre -->
      <section class="card">
        <h2>Salariés sélectionnés ({{ salariesRetenus.length }} / {{ salariesFiltres.length }})</h2>

        <p v-if="salariesFiltres.length === 0" class="state">
          Aucun salarié ne correspond au filtre.
        </p>

        <div v-else class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Poste</th>
                <th>Genre</th>
                <th>Heures / semaine</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="salarie in salariesFiltres"
                :key="salarie.id"
                :class="{ excluded: estExclu(salarie.id) }"
              >
                <td>{{ salarie.nomComplet || salarie.nom }}</td>
                <td>{{ salarie.poste || '—' }}</td>
                <td>{{ salarie.genre || '—' }}</td>
                <td>{{ salarie.heureTravailSemaine }}</td>
                <td>
                  <button
                    type="button"
                    class="exclude-btn"
                    :class="{ 'is-excluded': estExclu(salarie.id) }"
                    @click="basculerExclusion(salarie.id)"
                  >
                    {{ estExclu(salarie.id) ? 'Réintégrer' : 'Exclure' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Génération du salaire -->
      <section class="card">
        <h2>Payement Multiple:</h2>

        <div class="generate-fields">
          <label class="field">
            <span>Mois - Annee salaire: </span>
            <input v-model="MoisAnnees" type="month" />
          </label>

          <label class="field">
            <span>Poste</span>
            <select v-model="PostePrioritaire">
              <option value="">Tous</option>
              <option v-for="poste in postes" :key="poste" :value="poste">{{ poste }}</option>
            </select>
          </label>

          <label class="field">
            <span>Montant: </span>
            <input v-model="MontantDistribue" type="number" />
          </label>
        </div>

        <button
          type="button"
          class="generate-btn"
          :disabled="salaireSaving || generation || salariesRetenus.length === 0"
          @click="distribuerPaiements"
        >
          {{ generation ? 'Génération…' : `Générer salaire (${salariesRetenus.length})` }}
        </button>

        <!-- <section>
            <h2>Liste des salaires pour le mois selectionner: </h2>
            <p></p>
            <ul>
              <li v-for="list in salairesDuMoisSaisie" :key="salairesDuMoisSaisie.id" >
                  {{ list }}
              </li>
            </ul>
        </section> -->

        <!-- <p>Liste des salaires pour le mois: </p>
        <pre>{{ salairesDuMoisSaisie }}</pre>
        
        <p>Liste des salaires avec users: </p>
        <pre>{{ listItemsWithSalarie }}</pre> -->

        <p v-if="message" class="message">{{ message }}</p>
      </section>

      <!-- Récap : salaires du mois + paiements de l'opération, côte à côte -->
      <div class="recap-wrapper">
        <!-- Gauche : nom, salaire, paiement associé -->
        <section class="card recap-card">
          <h2>Salaires du mois ({{ salairesDuMoisSaisie.length }})</h2>
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Salarié</th>
                  <th>Salaire</th>
                  <th>Déjà réglé</th>
                  <th>Reste</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="s in salairesDuMoisSaisie" :key="s.id">
                  <td>{{ nomSalarie(s.salarieId) }}</td>
                  <td>{{ formatMontant(s.montant) }}</td>
                  <td>{{ formatMontant(sumPayementDejaPayer(s.id)) }}</td>
                  <td>{{ formatMontant(resteAPayerSalaire(s.id, s.montant)) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td><strong>Total</strong></td>
                  <td>
                    <strong>{{ formatMontant(totalMontant) }}</strong>
                  </td>
                  <td>
                    <strong>{{ formatMontant(totalPaye) }}</strong>
                  </td>
                  <td>
                    <strong>{{ formatMontant(totalMontant - totalPaye) }}</strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        <!-- Droite : paiements effectués lors de cette opération -->
        <section class="card recap-card">
          <h2>Paiements de cette opération ({{ paiementsDeCetteOperation.length }})</h2>
          <p v-if="paiementsDeCetteOperation.length === 0" class="state">
            Aucun paiement pour l'instant.
          </p>
          <div v-else class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Salaire</th>
                  <th>Montant</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="p in paiementsDeCetteOperation" :key="p.id">
                  <td>{{ p.salaireId }}</td>
                  <td>{{ formatMontant(p.montant) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td><strong>Total</strong></td>
                  <td>
                    <strong>{{ formatMontant(totalPaiementsOperation) }}</strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>
    </template>
  </main>
</template>

<style scoped>
.page {
  padding: 24px 16px;
  color: #1f1f1f;
  font-family: Arial, Helvetica, sans-serif;
}

.page h1 {
  margin: 0 0 20px;
  font-size: 24px;
}

.state {
  margin: 8px 0;
  color: #555555;
}

.state-error {
  color: #b42318;
}

/* Les deux récaps (salaires / paiements de l'opération) côte à côte. */
.recap-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: flex-start;
}

.recap-card {
  flex: 1 1 340px;
  max-width: none;
}

.recap-card tfoot td {
  border-top: 2px solid #cccccc;
}

.card {
  max-width: 720px;
  margin-bottom: 20px;
  padding: 16px 20px;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  background: #ffffff;
}

.card h2 {
  margin: 0 0 14px;
  font-size: 18px;
}

.filters,
.generate-fields {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 14px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: #444444;
}

.field > span {
  font-weight: 600;
}

.field input,
.field select {
  height: 34px;
  padding: 4px 8px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #ffffff;
  color: #333333;
  font-size: 14px;
}

.range-inputs {
  display: flex;
  gap: 6px;
}

.range-inputs input {
  width: 90px;
}

.reset-btn {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #7560b3;
  border-radius: 6px;
  background: #ffffff;
  color: #7560b3;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.reset-btn:hover {
  background: #f3effc;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 8px 12px;
  border-bottom: 1px solid #eeeeee;
  text-align: left;
  font-size: 14px;
}

th {
  font-weight: 600;
  color: #444444;
}

/* Ligne d'un salarié exclu : grisée et barrée pour la distinguer d'un coup d'œil. */
.excluded td {
  color: #999999;
  text-decoration: line-through;
  background: #fafafa;
}

.excluded td:last-child {
  text-decoration: none;
}

.exclude-btn {
  padding: 4px 12px;
  border: 1px solid #b42318;
  border-radius: 6px;
  background: #ffffff;
  color: #b42318;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.exclude-btn:hover {
  background: #fef2f2;
}

.exclude-btn.is-excluded {
  border-color: #166534;
  color: #166534;
}

.exclude-btn.is-excluded:hover {
  background: #f0fdf4;
}

.generate-btn {
  margin-top: 16px;
  padding: 10px 18px;
  border: 0;
  border-radius: 6px;
  background: #7560b3;
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.generate-btn:hover:not(:disabled) {
  background: #6652a4;
}

.generate-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.message {
  margin: 12px 0 0;
  color: #166534;
  font-size: 14px;
}
</style>
