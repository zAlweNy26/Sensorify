<script setup lang="ts">
const { t, locales, locale, setLocale } = useI18n()
const colorMode = useColorMode()
const runtimeConfig = useRuntimeConfig()
const localeCookie = useCookie('i18n_redirected')

const reviewUrl = 'https://play.google.com/store/apps/details?id=it.alwe.sensorify'
const version = computed(() => String(runtimeConfig.public.appVersion ?? ''))

const appearance = computed(() => [
  {
    value: 'system',
    label: t('settings.system'),
    icon: 'i-ph-desktop',
  },
  {
    value: 'light',
    label: t('settings.light'),
    icon: 'i-ph-sun',
  },
  {
    value: 'dark',
    label: t('settings.dark'),
    icon: 'i-ph-moon',
  },
])

const languageOptions = computed(() => locales.value.map(item => ({
  value: item.code,
  label: item.name ?? item.code,
})))

function setAppearance(value: string | number) {
  colorMode.preference = String(value) as 'system' | 'light' | 'dark'
}

async function selectLocale(code: string) {
  localeCookie.value = code
  await setLocale(code as typeof locale.value)
}
</script>

<template>
  <div class="pb-6">
    <PageSection :title="t('settings.appearance')">
      <UTabs
        :model-value="colorMode.preference"
        :items="appearance"
        :content="false"
        size="sm"
        :ui="{
          root: 'mx-4 mt-1 w-auto',
          list: 'grid w-full grid-cols-3 gap-0.5 rounded-xl border border-muted bg-elevated p-1',
          indicator: 'inset-y-1 rounded-lg bg-accented shadow-none',
          trigger: 'justify-center rounded-lg px-0 py-2 text-sm data-[state=active]:text-highlighted',
          leadingIcon: 'size-3.5',
        }"
        @update:model-value="setAppearance"
      />
    </PageSection>

    <PageSection :title="t('settings.language')">
      <URadioGroup
        :model-value="locale"
        :items="languageOptions"
        indicator="hidden"
        :ui="{
          root: 'block w-full',
          fieldset: 'block',
          item: 'flex min-h-12 w-full items-center border-b border-muted text-base transition-colors last:border-b-0 hover:bg-elevated has-focus-visible:bg-elevated',
          wrapper: 'block w-full',
          label: 'flex min-h-12 w-full items-center justify-between px-4 text-left text-base font-normal text-default',
        }"
        @update:model-value="code => selectLocale(String(code))"
      >
        <template #label="{ item, modelValue }">
          <span>{{ item.label }}</span>
          <UIcon
            v-if="item.value === modelValue"
            name="i-ph-check-circle-fill"
            class="size-4 text-primary"
          />
        </template>
      </URadioGroup>
    </PageSection>

    <PageSection :title="t('settings.about')">
      <div>
        <div class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base">
          <span class="text-default">{{ t('settings.version') }}</span>
          <span class="font-mono text-sm tabular-nums text-muted">{{ version }}</span>
        </div>
        <a
          :href="reviewUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base text-default transition-colors hover:bg-elevated"
        >
          <span>{{ t('settings.review') }}</span>
          <UIcon name="i-ph-arrow-square-out" class="size-4 text-dimmed" />
        </a>
        <NuxtLink
          to="/credits"
          class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base text-default transition-colors hover:bg-elevated"
        >
          <span>{{ t('settings.credits') }}</span>
          <UIcon name="i-ph-caret-right" class="size-4 text-dimmed" />
        </NuxtLink>
        <NuxtLink
          to="/privacy"
          class="flex min-h-12 items-center justify-between border-b border-muted px-4 text-base text-default transition-colors last:border-b-0 hover:bg-elevated"
        >
          <span>{{ t('settings.privacy') }}</span>
          <UIcon name="i-ph-caret-right" class="size-4 text-dimmed" />
        </NuxtLink>
      </div>
    </PageSection>
  </div>
</template>
