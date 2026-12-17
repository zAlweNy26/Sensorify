<script setup lang="ts" generic="T extends string | number">
const { label, options } = defineProps<{
  label: string
  options: readonly { value: T, label: string, icon?: string }[]
}>()

const model = defineModel<T>({ required: true })

function select(value: string | number) {
  const option = options.find(item => item.value === value)
  if (option)
    model.value = option.value
}
</script>

<template>
  <div>
    <div class="mb-2 text-sm font-medium text-default">
      {{ label }}
    </div>
    <div role="group" :aria-label="label">
      <UTabs
        :model-value="model"
        :items="[...options]"
        :content="false"
        size="sm"
        :ui="{
          root: 'w-full',
          list: 'grid w-full auto-cols-fr grid-flow-col gap-0.5 rounded-xl border border-muted bg-elevated p-1',
          indicator: 'inset-y-1 rounded-lg bg-primary shadow-none',
          trigger: 'min-h-10 justify-center rounded-lg px-0 py-2 text-sm',
          leadingIcon: 'size-3.5',
        }"
        @update:model-value="select"
      />
    </div>
    <slot />
  </div>
</template>
