<script setup lang="ts">
const { t } = useI18n()
useHead({ title: () => t('nav.credits') })
const roles = ['art', 'database', 'code', 'management']
</script>

<template>
  <div class="wrap max-w-3xl pt-10">
    <h1 class="text-4xl">{{ t('nav.credits') }}</h1>
    <p class="mt-4 text-lg">{{ t('credits.programme') }}</p>
    <h2 class="mt-10 text-2xl">{{ t('credits.implementers') }}</h2>
    <ul class="mt-4 grid gap-4">
      <li class="card flex items-start gap-4 p-5">
        <img src="/partners/foreis_img1.gif" alt="" width="103" height="46" class="shrink-0">
        <p>{{ t('credits.university') }}<br><span class="text-muted">{{ t('credits.universityPeople') }}</span></p>
      </li>
      <li class="card flex items-start gap-4 p-5">
        <img src="/partners/foreis_img2.gif" alt="" width="55" height="52" class="shrink-0">
        <p>{{ t('credits.foundation') }}<br><span class="text-muted">{{ t('credits.foundationPeople') }}</span></p>
      </li>
    </ul>
    <h2 class="mt-10 text-2xl">{{ t('credits.funderTitle') }}</h2>
    <p class="mt-3">{{ t('credits.funder') }}</p>
    <h2 class="mt-10 text-2xl">{{ t('credits.originalTitle') }}</h2>
    <dl class="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
      <template v-for="role in roles" :key="role">
        <dt class="font-semibold">{{ t(`credits.roles.${role}`) }}</dt>
        <dd>{{ t(`credits.people.${role}`) }}</dd>
      </template>
    </dl>
  </div>
</template>
