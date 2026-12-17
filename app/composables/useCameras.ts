import type { CameraDevice } from '@danyalwe/capacitor-camera'
import { CameraInfo } from '@danyalwe/capacitor-camera'

export function useCameras() {
  const cameras = ref<CameraDevice[]>([])

  const device = useDeviceData({
    loadDemo() {
      cameras.value = demoCameraInfos().cameras
    },
    async load() {
      cameras.value = (await CameraInfo.getInfos()).cameras
    },
  })

  return { cameras, ...device }
}
