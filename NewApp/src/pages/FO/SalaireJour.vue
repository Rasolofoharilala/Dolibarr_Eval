<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'

import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'
import { useSalaireStore } from '@/stores/salaireStore'
import { useSalaireMultiple } from '@/composables/useSalaireMultiple'
import type { SalaireFormPayload } from '@/view-models/SalaireFormPayload'
import { useJourFerieStore } from '@/stores/jourFerieStore'
import type { JourFerie } from '@/models/JourFerie'

defineOptions({ name: 'FoSalaireMultiplePage' })

const userStore = useUserStore()
const { users, loading: usersLoading, error: usersError } = storeToRefs(userStore)

const salaireStore = useSalaireStore()
const { salaires, loadSalaires, saving: salaireSaving } = storeToRefs(salaireStore)

const jourFerieStore = useJourFerieStore()
const { joursFeries } = storeToRefs(jourFerieStore)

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
const salaireParJour = ref('')
const MajorationSalaireFeriee = ref('')

// Retour après génération.
const message = ref<string | null>(null)
const generation = ref(false)

onMounted(() => {
  userStore.loadUsers()
  salaireStore.loadSalaires()
  jourFerieStore.loadJoursFeries()
})

// 
    // function NombreDeJourDansIntervalles(dateFin: date, dateFin: date): number{    
        
    // }
function test(){
    console.log("Tafiditra");
    console.log("MoisAnnees: " + MoisAnnees.value);
    console.log("salaireParJour: " + salaireParJour.value);
    console.log("MajorationSalaireFeriee: " + MajorationSalaireFeriee.value);
    
    const a = jourFerieStore.getJoursFeriesByDate(MoisAnnees.value)
    console.log(a);
    
}

// 

/**
 * Génère le salaire de TOUS les salariés retenus par le filtre.
 * Un salaire est créé par salarié, avec les mêmes dates et montant.
 */
async function genererSalaire() {
  message.value = null

  if (salariesRetenus.value.length === 0) {
    message.value = 'Aucun salarié retenu (tous filtrés ou exclus).'
    return
  }
  if (!MoisAnnees.value) {
    message.value = 'Veuillez renseigner le mois et l\'année.'
    return
  }
  if (!salaireParJour.value) {
    message.value = 'Veuillez saisir le salaire par jour.'
    return
  }

  const [annee, mois] = MoisAnnees.value.split('-').map(Number)
  const debut = new Date(annee, mois - 1, 1)
  const fin = new Date(annee, mois, 0)
  const dateDebut = debut.toISOString().slice(0, 10)
  const dateFin = fin.toISOString().slice(0, 10)

  generation.value = true
  let crees = 0
  let echecs = 0

  for (const salarie of salariesRetenus.value) {
    const payload: SalaireFormPayload = {
      salarie: String(salarie.id),
      libelle: `Salaire du ${dateDebut} au ${dateFin}`,
      dateDebut,
      dateFin,
      montant: salaireParJour.value,
      commentaires: '',
    }

    const ok = await salaireStore.createSalaire(payload)
    if (ok) {
      crees += 1
    } else {
      echecs += 1
    }
  }

  generation.value = false
  message.value = `Génération terminée : ${crees} salaire(s) créé(s)${
    echecs > 0 ? `, ${echecs} échec(s)` : ''
  }.`
}
</script>

<template>
  <FoNavbar />

  <pre>{{ joursFeries }}</pre>

  <main class="page">
    <h1>Générer le salaire de plusieurs salariés</h1>

    <p v-if="usersLoading" class="state">Chargement des salariés...</p>
    <p v-else-if="usersError" class="state state-error">{{ usersError }}</p>

    <template v-else>
      <!-- Filtre de sélection des salariés -->
      <section class="card">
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
      </section>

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
        <h2>Générer salaire</h2>

        <div class="generate-fields">
          <label class="field">
            <span>Mois - Annee salaire: </span>
            <input v-model="MoisAnnees" type="month"/>
          </label>          

          <label class="field">
            <span>Salaire par jour</span>
            <input v-model="salaireParJour" type="number" step="0.01" min="0" placeholder="Montant" />
          </label>

          <label class="field">
            <span>Majoration (en pourcentage)</span>
            <input v-model="MajorationSalaireFeriee" type="number" />
          </label>
        </div>

        <button
          type="button"
          class="generate-btn"
          :disabled="salaireSaving || generation || salariesRetenus.length === 0"
          @click="test"
        >
          {{ generation ? 'Génération…' : `Générer salaire (${salariesRetenus.length})` }}
        </button>

        <p v-if="message" class="message">{{ message }}</p>
      </section>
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
