<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <div>
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:z-[2000] focus:rounded focus:bg-white focus:p-3 focus:text-brand-dark">{{ t('nav.skip') }}</a>
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
