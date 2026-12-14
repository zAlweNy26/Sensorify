<script setup lang="ts">
const { t } = useI18n()

const sections = computed(() => [
  {
    title: t('privacy.dataTitle'),
    body: t('privacy.dataBody'),
  },
  {
    title: t('privacy.permissionsTitle'),
    body: t('privacy.permissionsBody'),
  },
  {
    title: t('privacy.thirdPartiesTitle'),
    body: t('privacy.thirdPartiesBody'),
  },
  {
    title: t('privacy.changesTitle'),
    body: t('privacy.changesBody'),
  },
])
</script>

<template>
  <div class="mx-auto max-w-[65ch] px-4 pb-6 pt-4">
    <p class="text-[12.5px] leading-relaxed text-muted">
      {{ t('privacy.intro') }}
    </p>

    <section v-for="section in sections" :key="section.title" class="mt-5">
      <h2 class="text-[13px] font-semibold text-highlighted">
        {{ section.title }}
      </h2>
      <p class="mt-1.5 text-[12.5px] leading-relaxed text-muted">
        {{ section.body }}
      </p>
    </section>
  </div>
</template>
