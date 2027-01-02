<script setup lang="ts">
import type { Row } from '../contract'
defineProps<{ rows: Row[] }>()
</script>

<template>
  <div>
    <div v-for="row in rows" :key="row.id">
      <span>{{ row.id }}</span
      ><span>{{ row.label }}</span>
    </div>
  </div>
</template>
