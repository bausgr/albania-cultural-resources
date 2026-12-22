<script setup lang="ts">
defineProps<{ to: string, cover: string | null, title: string, meta?: string | null }>()
</script>

<template>
  <NuxtLink :to="to" class="card-link group h-full">
    <img v-if="cover" :src="`/photos/${cover}`" alt="" loading="lazy" width="530" height="397" class="photo">
    <span class="block p-4">
      <span class="block font-serif text-lg font-semibold group-hover:text-brand">{{ title }}</span>
      <span v-if="meta" class="mt-1 block text-sm text-muted">{{ meta }}</span>
    </span>
  </NuxtLink>
</template>
