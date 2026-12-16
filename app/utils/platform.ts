import { Capacitor } from '@capacitor/core'

export type AppPlatform = 'android' | 'ios' | 'web'

export function getAppPlatform(): AppPlatform {
  const platform = Capacitor.getPlatform()
  if (platform === 'android' || platform === 'ios')
    return platform
  return 'web'
}
