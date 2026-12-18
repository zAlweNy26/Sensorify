<script setup lang="ts">
const { reading, disabled = false } = defineProps<{
  title: string
  /** Called on tap, so it captures the values of that moment. */
  reading: () => ShareReading
  disabled?: boolean
}>()

const { t, localeProperties } = useI18n()
const { demo } = usePreferences()
const toast = useToast()

const supported = canShare()
const sharing = ref(false)

function toCard(title: string, { rows, time, demo: isDemo, ...rest }: ShareReading): ShareCard {
  return {
    ...rest,
    title,
    rows: rows
      .map(row => ({
        label: row.label,
        value: cleanValue(row.value),
      }))
      .filter(row => row.value !== '—'),
    time: new Intl.DateTimeFormat(localeProperties.value.language, {
      dateStyle: 'medium',
      timeStyle: 'medium',
    }).format(time),
    badge: isDemo || demo.value
      ? t('sensor.preview')
      : undefined,
  }
}

async function share(title: string) {
  sharing.value = true
  try {
    await shareCard(toCard(title, reading()), t('common.share'))
  }
  catch (cause) {
    console.error('Sharing failed', cause)
    toast.add({
      title: t('common.shareFailed'),
      color: 'error',
      icon: 'i-ph-warning-circle',
      closeIcon: 'i-ph-x',
    })
  }
  finally {
    sharing.value = false
  }
}
</script>

<template>
  <UButton
    v-if="supported"
    type="button"
    color="neutral"
    variant="outline"
    square
    size="md"
    class="size-11 shrink-0 justify-center rounded-lg p-0 text-muted hover:text-default"
    :ui="{ leadingIcon: 'size-4' }"
    icon="i-ph-share-network"
    :disabled="disabled || sharing"
    :aria-label="t('common.share')"
    @click="share(title)"
  />
</template>
