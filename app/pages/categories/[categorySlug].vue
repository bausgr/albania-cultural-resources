<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { data, error } = await useFetch(`/api/categories/${encodeURIComponent(String(route.params.categorySlug))}`, { query: { lang: locale.value } })
// A malformed address (400 from the API) is simply a page that does not exist.
const status = error.value?.statusCode
if (error.value || !data.value) throw createError({ statusCode: !status || status === 400 ? 404 : status, fatal: true })

const subcategory = ref('')
const district = ref('')
const groups = computed(() =>
  (data.value?.subcategories ?? [])
    .filter((s) => !subcategory.value || s.id === subcategory.value)
    .map((s) => ({ ...s, monuments: s.monuments.filter((m) => !district.value || m.district === district.value) }))
    .filter((s) => s.monuments.length || (!district.value && s.intro)),
)
const count = computed(() => groups.value.reduce((sum, s) => sum + s.monuments.length, 0))
const monumentPath = (slug: string) => localePath({ name: 'monuments-monumentSlug', params: { monumentSlug: slug } })
useHead({ title: () => data.value?.title ?? '' })
</script>

<template>
  <div v-if="data" class="wrap pt-10">
    <nav :aria-label="t('nav.breadcrumb')" class="flex flex-wrap items-center gap-2 text-sm">
      <NuxtLink :to="localePath('home')">{{ t('nav.home') }}</NuxtLink> <span aria-hidden="true">/</span> <span aria-current="page">{{ data.title }}</span>
    </nav>
    <h1 class="mt-3 text-4xl">{{ data.title }}</h1>
    <form class="card mt-6 grid gap-4 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end" @submit.prevent>
      <label class="font-semibold">{{ t('filter.subcategory') }}
        <select v-model="subcategory" class="mt-1 block min-h-11 w-full rounded-lg border border-muted bg-white px-3 font-normal">
          <option value="">{{ t('filter.all') }}</option>
          <option v-for="s in data.subcategories" :key="s.id" :value="s.id">{{ s.title }}</option>
        </select>
      </label>
      <label class="font-semibold">{{ t('filter.district') }}
        <select v-model="district" class="mt-1 block min-h-11 w-full rounded-lg border border-muted bg-white px-3 font-normal">
          <option value="">{{ t('filter.all') }}</option>
          <option v-for="name in data.districts" :key="name" :value="name">{{ name }}</option>
        </select>
      </label>
      <p role="status" class="min-h-11 content-center font-semibold">{{ t('count.monuments', count) }}</p>
    </form>
    <p v-if="!groups.length" class="mt-10">{{ t('filter.empty') }}</p>
    <section v-for="group in groups" :key="group.id" class="mt-12">
      <h2 class="text-2xl">{{ group.title }}</h2>
      <details v-if="group.intro" class="mt-3 max-w-prose">
        <summary class="flex min-h-11 items-center font-semibold text-brand">{{ t('category.intro') }}</summary>
        <p class="text-muted">{{ group.intro.excerpt }}</p>
        <p class="mt-2"><NuxtLink :to="monumentPath(group.intro.slug)">{{ t('category.readIntro') }}</NuxtLink></p>
      </details>
      <ul class="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <li v-for="monument in group.monuments" :key="monument.id">
          <CardLink :to="monumentPath(monument.slug)" :cover="monument.cover" :title="monument.title" :meta="monument.district" />
        </li>
      </ul>
    </section>
  </div>
</template>
