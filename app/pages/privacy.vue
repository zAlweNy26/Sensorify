<script setup lang="ts">
interface PolicySection {
  title: string
  body: string
  email?: string
}

definePageMeta({ titleKey: 'privacy.title', parent: '/settings' })

const contactEmail = 'alwe.dev@gmail.com'
const lastUpdated = '2026-12-19'

const { t, locale } = useI18n()

const appPlatform = getAppPlatform()
const storeKeys = {
  android: 'privacy.storeAndroid',
  ios: 'privacy.storeIos',
  web: 'privacy.storeWeb',
} as const

const dateLocale = computed(() =>
  locale.value === 'en'
    ? 'en-GB'
    : locale.value,
)
const lastUpdatedText = computed(() =>
  new Intl.DateTimeFormat(dateLocale.value, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(lastUpdated)),
)

const sections = computed<PolicySection[]>(() => [
  {
    title: t('privacy.controllerTitle'),
    body: t('privacy.controllerBody'),
    email: contactEmail,
  },
  {
    title: t('privacy.dataTitle'),
    body: t('privacy.dataBody'),
  },
  {
    title: t('privacy.localStorageTitle'),
    body: t('privacy.localStorageBody'),
  },
  {
    title: t('privacy.permissionsTitle'),
    body: t('privacy.permissionsBody'),
  },
  {
    title: t('privacy.legalBasesTitle'),
    body: t('privacy.legalBasesBody'),
  },
  {
    title: t('privacy.thirdPartiesTitle'),
    body: t('privacy.thirdPartiesBody', {
      store: t(storeKeys[appPlatform]),
    }),
  },
  {
    title: t('privacy.sharingTitle'),
    body: t('privacy.sharingBody'),
  },
  {
    title: t('privacy.retentionTitle'),
    body: t('privacy.retentionBody'),
  },
  {
    title: t('privacy.rightsTitle'),
    body: t('privacy.rightsBody'),
  },
  {
    title: t('privacy.childrenTitle'),
    body: t('privacy.childrenBody'),
  },
  {
    title: t('privacy.securityTitle'),
    body: t('privacy.securityBody'),
  },
  {
    title: t('privacy.changesTitle'),
    body: t('privacy.changesBody'),
  },
])
</script>

<template>
  <div class="max-w-prose">
    <p class="text-base leading-relaxed text-muted">
      {{ t('privacy.intro') }}
    </p>
    <p class="mt-2 text-sm leading-relaxed text-muted">
      {{ t('privacy.lastUpdated', { date: lastUpdatedText }) }}
    </p>

    <section v-for="section in sections" :key="section.title" class="mt-5">
      <h2 class="text-base font-semibold text-primary">
        {{ section.title }}
      </h2>
      <p class="mt-1.5 text-base leading-relaxed text-muted">
        {{ section.body }}
      </p>
      <p v-if="section.email" class="mt-1.5 text-base leading-relaxed text-muted">
        <ULink :href="`mailto:${section.email}`" class="break-all text-primary underline">
          {{ section.email }}
        </ULink>
      </p>
    </section>
  </div>
</template>
