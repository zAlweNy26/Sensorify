<script setup lang="ts">
const {
  icon = 'i-ph-info',
  tone = 'muted',
} = defineProps<{
  icon?: string
  title: string
  description?: string
  tone?: 'muted' | 'error' | 'warning' | 'success'
  /** Shows a retry button when set. Usually passed as `@retry`. */
  onRetry?: () => void
}>()

const { t } = useI18n()

const toneClass = {
  muted: 'text-dimmed',
  error: 'text-app-danger',
  warning: 'text-app-warn',
  success: 'text-app-ok',
}
</script>

<template>
  <UEmpty
    variant="naked"
    :title="title"
    :description="description"
    :ui="{
      root: 'gap-2 px-6 py-10 sm:px-6 sm:py-10 lg:px-6 lg:py-10',
      header: 'max-w-none gap-2',
      title: 'text-base font-medium text-highlighted',
      description: 'max-w-sm text-base leading-relaxed text-muted',
      body: 'max-w-none gap-2',
      actions: 'mt-1',
    }"
  >
    <template #leading>
      <UIcon :name="icon" class="size-7" :class="toneClass[tone]" />
    </template>
    <template v-if="$slots.action || onRetry" #actions>
      <slot name="action">
        <UButton color="primary" size="sm" class="min-h-10" @click="onRetry?.()">
          {{ t('common.retry') }}
        </UButton>
      </slot>
    </template>
  </UEmpty>
</template>
