<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { data, error } = await useFetch('/api/map', { query: { lang: locale.value } })
if (error.value) throw createError({ statusCode: error.value.statusCode ?? 500, fatal: true })

const category = ref('')
const selected = ref<string>()
const shown = computed(() => (data.value?.pins ?? []).filter((p) => !category.value || p.categoryId === category.value))
const monumentPath = (slug: string) => localePath({ name: 'monuments-monumentSlug', params: { monumentSlug: slug } })
const points = computed(() => shown.value.map((p) => ({ ...p, href: monumentPath(p.slug) })))
watch(category, () => (selected.value = undefined))

async function select(id: string) {
  selected.value = undefined
  await nextTick()
  selected.value = id
  if (window.innerWidth < 1024) document.getElementById('map-box')?.scrollIntoView({ block: 'center' })
}
useHead({ title: () => t('map.title') })
</script>

<template>
  <div class="wrap pt-10">
    <h1 class="text-4xl">{{ t('map.title') }}</h1>
    <p class="mt-2 text-muted">{{ t('map.help') }}</p>
    <div class="mt-6 flex flex-wrap gap-2" role="group" :aria-label="t('map.filter')">
      <button type="button" class="chip" :aria-pressed="category === ''" @click="category = ''">{{ t('filter.all') }}</button>
      <button v-for="c in data?.categories" :key="c.id" type="button" class="chip" :aria-pressed="category === c.id" @click="category = c.id">{{ c.title }}</button>
    </div>
    <p class="mt-4 font-semibold" role="status">{{ t('count.onMap', shown.length) }}</p>
    <div class="mt-3 grid gap-5 lg:grid-cols-[2fr_3fr]">
      <ul class="card order-2 max-h-[70svh] divide-y divide-line overflow-y-auto lg:order-1" :aria-label="t('map.list')">
        <li v-for="pin in shown" :key="pin.id" class="flex items-center">
          <button type="button" class="flex min-h-14 flex-1 items-center gap-3 px-3 py-2 text-left hover:bg-brand-tint focus-visible:-outline-offset-4" @click="select(pin.id)">
            <img v-if="pin.cover" :src="`/photos/${pin.cover}`" alt="" loading="lazy" width="64" height="48" class="h-12 w-16 rounded-md object-cover">
            <span><span class="block font-semibold">{{ pin.title }}</span><span class="block text-sm text-muted">{{ pin.district }}</span></span>
          </button>
          <NuxtLink :to="monumentPath(pin.slug)" class="flex min-h-11 min-w-11 items-center justify-center px-3 focus-visible:-outline-offset-4" :aria-label="t('map.openNamed', { title: pin.title })">&#8594;</NuxtLink>
        </li>
      </ul>
      <div id="map-box" class="order-1 lg:order-2">
        <MonumentMap :points="points" :selected="selected" :label="t('map.region')" class="h-[60svh] lg:h-[70svh]" />
      </div>
    </div>
  </div>
</template>
