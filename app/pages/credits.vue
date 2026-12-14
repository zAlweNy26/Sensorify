<script setup lang="ts">
const { t } = useI18n()
const runtimeConfig = useRuntimeConfig()

const version = computed(() => String(runtimeConfig.public.appVersion ?? ''))

const stack = [
  { name: 'Nuxt', role: 'MIT' },
  { name: 'Nuxt UI', role: 'MIT' },
  { name: 'Tailwind CSS', role: 'MIT' },
  { name: 'Phosphor Icons', role: 'MIT' },
  { name: 'IBM Plex', role: 'SIL OFL 1.1' },
  { name: 'Capacitor', role: 'MIT' },
]

const plugins = [
  'Sensors',
  'Battery',
  'Connection',
  'System Info',
]
</script>

<template>
  <div class="mx-auto max-w-[65ch] space-y-7 px-4 pb-6 pt-4">
    <header>
      <div class="flex items-center gap-2.5">
        <SvgoLogo filled class="h-8 w-auto" />
        <div>
          <p class="text-[15px] font-semibold text-highlighted">
            Sensorify
          </p>
          <p class="num text-[11px] text-muted">
            {{ version }}
          </p>
        </div>
      </div>
      <p class="mt-3 text-[12.5px] leading-relaxed text-muted">
        {{ t('credits.tagline') }}
      </p>
    </header>

    <section>
      <h2 class="text-[13px] font-semibold text-highlighted">
        {{ t('credits.builtWith') }}
      </h2>
      <div class="mt-1.5">
        <div
          v-for="item in stack"
          :key="item.name"
          class="flex items-center justify-between gap-3 border-b border-muted py-2 text-[13px] last:border-b-0"
        >
          <span class="text-default">{{ item.name }}</span>
          <span class="num text-[11px] text-muted">{{ item.role }}</span>
        </div>
      </div>
    </section>

    <section>
      <h2 class="text-[13px] font-semibold text-highlighted">
        {{ t('credits.plugins') }}
      </h2>
      <p class="mt-1.5 text-[12.5px] leading-relaxed text-muted">
        {{ t('credits.pluginsNote') }}
      </p>
      <div class="mt-1.5 flex flex-wrap gap-1.5">
        <UBadge
          v-for="plugin in plugins"
          :key="plugin"
          color="neutral"
          variant="outline"
          size="sm"
          class="rounded-full px-2 py-0.5 text-[11px] text-muted ring-muted"
        >
          {{ plugin }}
        </UBadge>
      </div>
    </section>

    <section>
      <h2 class="text-[13px] font-semibold text-highlighted">
        {{ t('credits.author') }}
      </h2>
      <p class="mt-1.5 text-[12.5px] leading-relaxed text-muted">
        {{ t('credits.authorNote') }}
      </p>
    </section>

    <section>
      <h2 class="text-[13px] font-semibold text-highlighted">
        {{ t('credits.thanks') }}
      </h2>
      <p class="mt-1.5 text-[12.5px] leading-relaxed text-muted">
        {{ t('credits.thanksNote') }}
      </p>
    </section>
  </div>
</template>
