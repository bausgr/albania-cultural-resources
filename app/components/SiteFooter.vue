<script setup lang="ts">
const { t } = useI18n()
const links = useNavLinks()
</script>

<template>
  <footer class="on-brand mt-20 bg-brand-dark text-white">
    <div class="wrap flex flex-wrap items-center justify-between gap-4 py-8">
      <p class="font-serif">&copy; 2026 {{ t('site.name') }}</p>
      <nav :aria-label="t('nav.footer')">
        <ul class="flex flex-wrap gap-x-5">
          <li v-for="link in links" :key="link.label"><NuxtLink :to="link.to" class="flex min-h-11 items-center underline">{{ link.label }}</NuxtLink></li>
        </ul>
      </nav>
    </div>
  </footer>
</template>
