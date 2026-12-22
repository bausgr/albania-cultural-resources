<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { data, error } = await useFetch(`/api/monuments/${encodeURIComponent(String(route.params.monumentSlug))}`, { query: { lang: locale.value } })
// A malformed address (400 from the API) is simply a page that does not exist.
const status = error.value?.statusCode
if (error.value || !data.value) throw createError({ statusCode: !status || status === 400 ? 404 : status, fatal: true })

// Short lines without final punctuation are sub-headings in the original texts.
const blocks = computed(() =>
  (data.value?.text ?? '')
    .split('\n')
    .filter(Boolean)
    .map((text) => ({ text, heading: text.length < 40 && !/[.:;,]$/.test(text) })),
)
const facts = computed(() =>
  [
    ['fact.category', data.value?.category.title],
    ['fact.period', data.value?.period],
    ['fact.district', data.value?.district],
    ['fact.metropolis', data.value?.metropolis],
  ].filter((f): f is [string, string] => Boolean(f[1])),
)
const points = computed(() => (data.value?.position ? [{ id: data.value.slug, title: data.value.title, ...data.value.position }] : []))
useSeoMeta({ title: () => data.value?.title ?? '', description: () => (data.value?.text ?? '').replace(/\s+/g, ' ').slice(0, 160) })
</script>

<template>
  <article v-if="data" class="wrap pt-10">
    <nav :aria-label="t('nav.breadcrumb')" class="flex flex-wrap items-center gap-2 text-sm">
      <NuxtLink :to="localePath('home')">{{ t('nav.home') }}</NuxtLink> <span aria-hidden="true">/</span>
      <NuxtLink :to="localePath({ name: 'categories-categorySlug', params: { categorySlug: data.category.slug } })">{{ data.category.title }}</NuxtLink>
      <span aria-hidden="true">/</span> <span aria-current="page">{{ data.title }}</span>
    </nav>
    <p class="eyebrow mt-6">{{ data.subcategory }}</p>
    <h1 class="mt-2 text-4xl sm:text-5xl">{{ data.title }}</h1>
    <div class="mt-8 grid gap-10 lg:grid-cols-[minmax(0,530px)_1fr]">
      <div>
        <PhotoGallery :title="data.title" :photos="data.photos" />
        <dl class="card mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 p-5">
          <template v-for="[label, value] in facts" :key="label">
            <dt class="font-semibold">{{ t(label) }}</dt>
            <dd>{{ value }}</dd>
          </template>
        </dl>
        <template v-if="data.position">
          <MonumentMap :points="points" :zoom="9" :label="t('map.position', { title: data.title })" class="mt-6 h-64" />
          <p v-if="data.position.approximate" class="mt-2 text-sm text-muted">{{ t('map.approximate') }}</p>
        </template>
      </div>
      <div class="max-w-prose">
        <template v-for="(block, i) in blocks" :key="i">
          <h2 v-if="block.heading" class="mt-8 text-2xl">{{ block.text }}</h2>
          <p v-else class="mt-4 first:mt-0">{{ block.text }}</p>
        </template>
      </div>
    </div>
  </article>
</template>
