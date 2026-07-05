<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import FoNavbar from '@/components/layout/FO-Navbar.vue'
import { useUserStore } from '@/stores/userStore'

import type { MultipleSalaireFormPayload } from '@/view-models/SalaireMultiple'
import { useSalaireStore } from '@/stores/salaireStore'

const salaireStore = useSalaireStore()
const userStore = useUserStore()
const { users, loading, error } = storeToRefs(userStore)

const selectedUserId = ref<number[]>([])
const dateDebut = ref()
const dateFin = ref()
const montant = ref('')

function enregistrerMultiple(): boolean {
    if (selectedUserId.value.length === 0) {
        console.error('Veuillez sélectionner au moins un salarié')
        return false
    }
    if (!montant.value) {
        console.error('Veuillez saisir un montant')
        return false
    }

    const multipleSalairePayload: MultipleSalaireFormPayload = {
        salarie: selectedUserId.value,
        dateDebut: dateDebut.value,
        dateFin: dateFin.value,
        montant: montant.value,
        libelle: "Salaire multiple libelle",
        commentaires: "Salaire multiple commentaires"
    }

    console.log("Salaire multiple payload: ", multipleSalairePayload);
    
    for (let index = 0; index < (selectedUserId.value).length; index++) {
        const UnitPayload: UnitMultipleSalaireFormPayload = {
            salarie: (selectedUserId.value)[index],
            dateDebut: dateDebut.value,
            dateFin: dateFin.value,
            montant: montant.value,
            libelle: "Salaire multiple libelle",
            commentaires: "Salaire multiple commentaires"
        }
        console.log("Unite payload: ", UnitPayload);        
        salaireStore.createSalaire(UnitPayload)
    }
    
}

onMounted(() => {
  userStore.loadUsers()
})
</script>

<template>
  <FoNavbar />
  <h1>Salaire Multiple employer</h1>

  <form @submit.prevent="enregistrerMultiple">
    <p v-if="loading">Chargement...</p>
    <p v-else-if="error">{{ error }}</p>

    <span v-for="usersList in users" :key="usersList.id">
      <input type="checkbox" :value="usersList.id" v-model="selectedUserId" />
      {{ usersList.nom }}
    </span>

    <div>
      <label for="date-debut-multiple">Date debut: </label>
      <input type="date" name="" id="date-debut-multiple" v-model="dateDebut" />

      <label for="date-fin-multiple">Date fin: </label>
      <input type="date" name="" id="date-fin-multiple" v-model="dateFin" />
    </div>

    <div>
      <label for="">Montant: </label>
      <input type="number" name="" id="" v-model="montant" />
    </div>

    <button type="submit">ENREGISTRER</button>
  </form>
</template>
<style scoped></style>
