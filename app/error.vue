<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { t } = useI18n()
const localePath = useLocalePath()
const notFound = computed(() => props.error.statusCode === 404)
// app.vue is not rendered on error pages, so the language, title and icon are set here too.
const head = useLocaleHead()
useHead(() => ({
  htmlAttrs: head.value.htmlAttrs,
  link: [{ rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }],
  title: `${t(notFound.value ? 'error.notFound' : 'error.generic')} · ${t('site.name')}`,
}))
</script>

<template>
  <main class="wrap py-20 text-center">
    <h1 class="text-3xl">{{ t(notFound ? 'error.notFound' : 'error.generic') }}</h1>
    <p class="mt-6"><a :href="localePath('home')" class="btn-brand">{{ t('error.back') }}</a></p>
  </main>
</template>
