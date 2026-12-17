export function useChartWindows() {
  const { t, n } = useI18n()

  return computed(() => PREFERENCES.chartWindow.values.map(value => ({
    value,
    label: value < 60_000
      ? `${n(value / 1000, 'integer')} ${t('units.secShort')}`
      : `${n(value / 60_000, 'integer')} ${t('units.minShort')}`,
  })))
}
