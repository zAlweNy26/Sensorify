<script setup lang="ts">
defineProps<{
  status: 'loading' | 'ready' | 'error'
  error?: string
  onRetry: () => void
}>()

const { t } = useI18n()
</script>

<template>
  <div>
    <slot v-if="status === 'loading'" name="loading">
      <div class="space-y-2">
        <USkeleton class="h-3 w-1/4" />
        <USkeleton v-for="index in 3" :key="index" class="h-9 w-full" />
      </div>
    </slot>

    <StatePanel
      v-else-if="status === 'error'"
      icon="i-ph-warning-circle"
      tone="error"
      :title="t('common.errorTitle')"
      :description="error"
      @retry="onRetry"
    />

    <slot v-else />
  </div>
</template>
