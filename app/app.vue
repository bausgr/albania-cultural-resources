<script setup lang="ts">
const { t } = useI18n()
const head = useLocaleHead()

useHead(() => ({
  htmlAttrs: head.value.htmlAttrs,
  link: [{ rel: 'icon', href: '/logo.svg', type: 'image/svg+xml' }, ...head.value.link],
  meta: head.value.meta,
  titleTemplate: (title) => (title ? `${title} · ${t('site.name')}` : t('site.name')),
}))
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
