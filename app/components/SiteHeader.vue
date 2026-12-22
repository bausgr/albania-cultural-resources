<script setup lang="ts">
const { t, locale, locales } = useI18n()
const localePath = useLocalePath()
const switchLocalePath = useSwitchLocalePath()
const links = useNavLinks()
const route = useRoute()
const open = ref(false)
watch(() => route.fullPath, () => (open.value = false))
// Which menu entry the visitor is in. Category and monument pages belong to the categories.
// The server never sees the #categories anchor, so it counts only once the page runs in the browser.
const routeBaseName = useRouteBaseName()
const mounted = ref(false)
onMounted(() => (mounted.value = true))
const current = computed(() => {
  const name = String(routeBaseName(route))
  if (name === 'categories-categorySlug' || name === 'monuments-monumentSlug') return 'categories'
  if (name === 'home' && mounted.value && route.hash === '#categories') return 'categories'
  return name
})
// A category or monument page is inside the section, not the page that the menu link opens.
const currentKind = computed(() => (String(routeBaseName(route)).includes('-') ? 'true' : 'page'))
</script>

<template>
  <header class="on-brand bg-brand text-white">
    <div class="wrap flex flex-wrap items-center gap-x-6 py-3">
      <NuxtLink :to="localePath('home')" class="flex min-h-11 items-center gap-3 no-underline">
        <img src="/logo.svg" alt="" width="48" height="48" class="rounded-md">
        <span class="font-serif text-lg leading-tight font-semibold">{{ t('site.titleTop') }}<br><span class="text-sm font-normal">{{ t('site.titleBottom') }}</span></span>
      </NuxtLink>
      <button type="button" class="ml-auto min-h-11 rounded-lg border border-white/60 px-4 font-semibold md:hidden" :aria-expanded="open" aria-controls="menu" @click="open = !open">
        {{ t('nav.menu') }}
      </button>
      <nav id="menu" :aria-label="t('nav.main')" class="w-full md:ml-auto md:block md:w-auto" :class="{ hidden: !open }">
        <ul class="flex flex-col md:flex-row md:items-center md:gap-1" @click="open = false">
          <li v-for="link in links" :key="link.label">
            <NuxtLink :to="link.to" class="flex min-h-11 items-center rounded-lg px-3 font-semibold no-underline" :class="current === link.name ? 'bg-white text-brand-dark' : 'hover:bg-brand-dark'" :aria-current="current === link.name ? currentKind : undefined">{{ link.label }}</NuxtLink>
          </li>
          <li class="flex items-center gap-1 md:ml-4 md:border-l md:border-white/40 md:pl-4">
            <template v-for="item in locales" :key="item.code">
              <span v-if="item.code === locale" :lang="item.code" aria-current="true" class="flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-bold text-brand-dark">{{ item.name }}</span>
              <NuxtLink v-else :to="switchLocalePath(item.code)" :lang="item.code" :hreflang="item.code" class="flex min-h-11 items-center rounded-full px-4 text-sm font-bold no-underline hover:bg-brand-dark">{{ item.name }}</NuxtLink>
            </template>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>
