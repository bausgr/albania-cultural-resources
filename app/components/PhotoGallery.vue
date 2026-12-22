<script setup lang="ts">
const props = defineProps<{ title: string, photos: { file: string, caption: string }[] }>()
const { t } = useI18n()
const index = ref(0)
const current = computed(() => props.photos[index.value])
const move = (step: number) => (index.value = (index.value + step + props.photos.length) % props.photos.length)
const alt = (caption: string) => (caption === props.title ? props.title : `${props.title}: ${caption}`)
</script>

<template>
  <div v-if="current">
    <figure class="card">
      <!-- A fixed frame: the whole photo shows, never larger than its real size. -->
      <div class="flex aspect-[4/3] items-center justify-center bg-paper">
        <img :src="`/photos/${current.file}`" :alt="alt(current.caption)" class="max-h-full max-w-full">
      </div>
      <figcaption class="flex items-center justify-between gap-3 p-3">
        <button type="button" class="chip" :aria-label="t('gallery.previous')" @click="move(-1)">&#8592;</button>
        <span class="text-center" aria-live="polite">
          <span class="block font-semibold">{{ current.caption }}</span>
          <span class="text-sm text-muted">{{ index + 1 }} / {{ photos.length }}</span>
        </span>
        <button type="button" class="chip" :aria-label="t('gallery.next')" @click="move(1)">&#8594;</button>
      </figcaption>
    </figure>
    <ul v-if="photos.length > 1" class="mt-3 grid grid-cols-4 gap-2">
      <li v-for="(item, i) in photos" :key="item.file">
        <button
          type="button"
          class="block w-full overflow-hidden rounded-lg border-[3px] border-transparent aria-pressed:border-brand"
          :aria-pressed="i === index"
          :aria-label="t('gallery.show', { number: i + 1, caption: item.caption })"
          @click="index = i"
        >
          <img :src="`/photos/${item.file}`" alt="" loading="lazy" class="photo">
        </button>
      </li>
    </ul>
  </div>
</template>
