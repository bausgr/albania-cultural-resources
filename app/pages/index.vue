<script setup lang="ts">
definePageMeta({ i18n: false, layout: false })
const localePath = useLocalePath()
useHead({ htmlAttrs: { lang: 'el' }, title: 'Γλώσσα · Gjuha' })
</script>

<template>
  <main class="on-brand relative flex min-h-svh flex-col items-center justify-center overflow-hidden bg-brand px-4 py-10 text-center text-white">
    <WavePattern />
    <div class="relative w-full max-w-3xl">
      <img src="/logo.svg" alt="" width="96" height="96" class="mx-auto rounded-lg">
      <h1 class="mt-6 grid gap-4 sm:grid-cols-2">
        <span class="text-2xl sm:text-3xl">Πολιτιστικοί Πόροι<br><span class="text-xl font-normal">της Αλβανίας</span></span>
        <span class="text-2xl sm:text-3xl" lang="sq">Resurset Kulturore<br><span class="text-xl font-normal">të Shqipërisë</span></span>
      </h1>
      <div class="mt-8"><PhotoCapsules /></div>
      <div class="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <NuxtLink :to="localePath('home', 'el')" class="btn-light text-lg">Ελληνικά</NuxtLink>
        <NuxtLink :to="localePath('home', 'sq')" class="btn-light text-lg" lang="sq">Shqip</NuxtLink>
      </div>
    </div>
  </main>
</template>
