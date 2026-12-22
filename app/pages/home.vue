<script setup lang="ts">
definePageMeta({ i18n: { paths: { el: '/', sq: '/' } } })
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { data: categories, error } = await useFetch('/api/categories', { query: { lang: locale.value } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 500, fatal: true })
const categoryNames = computed(() => categories.value?.map((c) => c.title).join(', ') ?? '')
useSeoMeta({ description: () => categoryNames.value })
</script>

<template>
  <div>
    <section class="on-brand relative overflow-hidden bg-brand pt-6 pb-16 text-white">
      <WavePattern />
      <div class="wrap relative grid items-center gap-10 lg:grid-cols-[5fr_6fr]">
        <div>
          <p class="text-sm font-semibold tracking-[0.12em] uppercase">{{ t('home.eyebrow') }}</p>
          <h1 class="mt-3 text-4xl sm:text-5xl">{{ t('home.title') }}</h1>
          <p class="mt-5 max-w-prose text-lg">{{ categoryNames }}</p>
          <div class="mt-8 flex flex-wrap gap-3">
            <NuxtLink :to="localePath('map')" class="btn-light">{{ t('home.openMap') }}</NuxtLink>
            <a href="#categories" class="btn border-2 border-white text-white hover:bg-brand-dark">{{ t('home.seeCategories') }}</a>
          </div>
        </div>
        <PhotoCapsules />
      </div>
    </section>
    <section id="categories" class="wrap pt-16">
      <p class="eyebrow">{{ t('home.browse') }}</p>
      <h2 class="mt-2 text-3xl">{{ t('nav.categories') }}</h2>
      <ul class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <li v-for="category in categories" :key="category.id">
          <CardLink
            :to="localePath({ name: 'categories-categorySlug', params: { categorySlug: category.slug } })"
            :cover="category.cover"
            :title="category.title"
            :meta="t('count.entries', category.count)"
          />
        </li>
        <li>
          <NuxtLink :to="localePath('map')" class="on-brand flex h-full min-h-40 flex-col items-center justify-center gap-4 rounded-2xl bg-brand p-6 text-center text-white no-underline hover:bg-brand-dark">
            <img src="/logo.svg" alt="" width="96" height="96" class="rounded-lg">
            <span class="text-xl font-bold">{{ t('home.mapTileText') }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>
