<script setup lang="ts">
const { t } = useI18n()
const capsules = [
  { file: '60A.jpg', alt: 'capsules.gorica', size: 'h-56 sm:h-80' },
  { file: '64A.jpg', alt: 'capsules.castle', size: 'h-48 sm:h-72 mt-6' },
  { file: '14A.jpg', alt: 'capsules.church', size: 'h-56 sm:h-80' },
  { file: '76S.jpg', alt: 'capsules.town', size: 'h-40 sm:h-60 mt-14' },
  { file: '24A.jpg', alt: 'capsules.prespa', size: 'h-52 sm:h-76 mt-9' },
]
</script>

<template>
  <ul class="flex items-start justify-center gap-2 sm:gap-4" :aria-label="t('capsules.label')">
    <li v-for="item in capsules" :key="item.file" class="w-1/5 max-w-36" :class="item.size">
      <img :src="`/photos/${item.file}`" :alt="t(item.alt)" class="size-full rounded-2xl border-4 border-white object-cover shadow-lg">
    </li>
  </ul>
</template>
