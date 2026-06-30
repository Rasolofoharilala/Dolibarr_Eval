<script setup lang="ts"></script>

<template>
  <RouterLink to="/fo/accueil" class="front-office-link">Front Office</RouterLink>
</template>

<style scoped>
.front-office-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 12px;
  border: 1px solid #d4d4d4;
  border-radius: 6px;
  background: #ffffff;
  color: #333333;
  font-size: 14px;
  text-decoration: none;
}

.front-office-link:hover {
  background: #f5f5f5;
}
</style>
