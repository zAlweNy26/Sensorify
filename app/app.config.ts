export default defineAppConfig({
  ui: {
    colors: {
      primary: 'brand',
      neutral: 'slate',
    },
    badge: {
      variants: {
        size: {
          sm: { base: 'rounded-full px-2 py-0.5 text-xs' },
          md: { base: 'rounded-full' },
          lg: { base: 'rounded-full px-2.5 py-1 text-sm' },
        },
      },
      compoundVariants: [
        {
          color: 'neutral',
          variant: 'outline',
          class: 'text-muted ring-muted',
        },
      ],
      defaultVariants: {
        color: 'neutral',
        variant: 'outline',
      },
    },
    switch: {
      slots: {
        root: 'flex-row-reverse justify-between gap-4',
        container: 'mt-0.5',
        wrapper: 'ms-0',
        label: 'text-sm',
        description: 'mt-1 text-xs',
      },
      defaultVariants: {
        size: 'xl',
      },
    },
  },
})
