<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const router = useRouter()

const isHome = computed(() => route.path === '/')

const title = computed(() => {
  if (route.name === 'index')
    return t('app.name')

  if (String(route.name).startsWith('sensor-')) {
    const key = String(route.params.id)
    return sensorByKey(key)
      ? t(`sensors.${key}.title`)
      : t('sensor.title')
  }

  const sections: Record<string, string> = {
    system: 'system.title',
    battery: 'battery.title',
    connection: 'connection.title',
    missing: 'missing.title',
    settings: 'settings.title',
    credits: 'credits.title',
    privacy: 'privacy.title',
  }

  return t(sections[String(route.name)] ?? 'app.name')
})

const backTarget = computed<string | null>(() => {
  const name = String(route.name)
  if (name.startsWith('sensor-'))
    return '/'

  if (name === 'credits' || name === 'privacy')
    return '/settings'

  if (name === 'system' || name === 'battery' || name === 'connection')
    return '/'

  return null
})

const showBack = computed(() => backTarget.value !== null)

useHead(() => ({
  title: title.value === t('app.name')
    ? title.value
    : `${title.value} · Sensorify`,
}))

function goBack() {
  if (backTarget.value)
    navigateTo(backTarget.value)

  else
    router.back()
}

const headerUi = {
  root: 'safe-t relative z-10 h-auto shrink-0 border-muted bg-default backdrop-blur-none',
  container: 'h-[54px] max-w-none gap-2 px-3 sm:px-3 lg:px-3',
  left: 'min-w-0 flex-1 gap-2',
  right: 'ml-auto flex-none gap-2',
}
</script>

<template>
  <UHeader :toggle="false" :ui="headerUi">
    <template #left>
      <template v-if="isHome">
        <NuxtLink
          to="/"
          class="flex items-center gap-2.5 rounded-md px-0.5 text-[15.5px] font-semibold tracking-[-0.005em] text-highlighted"
        >
          <SvgoLogo filled class="h-[22px] w-auto" />
          {{ t('app.name') }}
        </NuxtLink>
      </template>
      <template v-else>
        <UButton
          v-if="showBack"
          type="button"
          color="neutral"
          variant="outline"
          square
          size="md"
          class="size-9 shrink-0 justify-center rounded-[10px] p-0 text-muted hover:text-default"
          :ui="{ leadingIcon: 'size-4' }"
          icon="i-ph-caret-left"
          :aria-label="t('nav.back')"
          @click="goBack"
        />
        <h1
          class="min-w-0 truncate text-[15.5px] font-semibold tracking-[-0.005em] text-highlighted"
          :class="showBack ? '' : 'pl-1'"
        >
          {{ title }}
        </h1>
      </template>
    </template>

    <template #right>
      <ThemeButton />
    </template>
  </UHeader>
</template>
