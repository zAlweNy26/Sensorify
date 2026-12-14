<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const { t, locale } = useI18n()

const isNotFound = computed(() => props.error.statusCode === 404)
const title = computed(() => isNotFound.value
  ? t('error.notFound')
  : t('error.title'))
const description = computed(() =>
  isNotFound.value
    ? t('error.notFoundHint')
    : (props.error.message || t('error.genericHint')),
)

useHead(() => ({
  title: `${title.value} · Sensorify`,
  htmlAttrs: {
    lang: locale.value,
  },
}))

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <UApp>
    <div class="flex min-h-dvh flex-col items-center justify-center gap-3 bg-default px-6 text-center">
      <SvgoLogo filled class="h-10 w-auto" />
      <p class="num mt-1 text-[12px] text-muted">
        {{ error.statusCode }}
      </p>
      <h1 class="text-[20px] font-semibold tracking-[-0.01em] text-highlighted">
        {{ title }}
      </h1>
      <p class="max-w-[46ch] text-[12.5px] leading-relaxed text-muted">
        {{ description }}
      </p>
      <UButton class="mt-2" color="primary" @click="goHome">
        {{ t('error.home') }}
      </UButton>
    </div>
  </UApp>
</template>
