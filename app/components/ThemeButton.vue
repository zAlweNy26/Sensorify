<script setup lang="ts">
const colorMode = useColorMode()
const { t } = useI18n()

const nextTheme = computed(() =>
  colorMode.value === 'dark'
    ? 'light'
    : 'dark',
)

function switchTheme() {
  colorMode.preference = nextTheme.value
}

function startViewTransition(event: MouseEvent) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (!document.startViewTransition || reducedMotion) {
    switchTheme()
    return
  }

  const x = event.clientX
  const y = event.clientY
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  )

  const transition = document.startViewTransition(() => {
    switchTheme()
  })

  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${endRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 600,
        easing: 'cubic-bezier(.76,.32,.29,.99)',
        pseudoElement: '::view-transition-new(root)',
      },
    )
  })
}
</script>

<template>
  <UButton
    type="button"
    color="neutral"
    variant="outline"
    square
    size="md"
    class="size-9 justify-center rounded-[10px] p-0 text-muted hover:text-default"
    :ui="{ leadingIcon: 'size-4' }"
    :icon="nextTheme === 'dark' ? 'i-ph-moon' : 'i-ph-sun'"
    :aria-label="t('theme.toggle')"
    :title="t(`theme.${nextTheme}`)"
    @click="startViewTransition"
  />
</template>

<style>
::view-transition-old(root),
::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

::view-transition-new(root) {
  z-index: 9999;
}

::view-transition-old(root) {
  z-index: 1;
}
</style>
