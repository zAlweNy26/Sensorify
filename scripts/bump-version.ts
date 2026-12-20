// Store versions for both platforms. Xcode can't read package.json, so its version is copied into MARKETING_VERSION.
// The build number is one shared value: max(Android versionCode, iOS CURRENT_PROJECT_VERSION) + 1.
// `--sync-only` copies the version without a new build number; it runs before every `cap sync`.
import { version } from '../package.json'

const gradleFile = Bun.file('android/app/build.gradle')
const pbxprojFile = Bun.file('ios/App/App.xcodeproj/project.pbxproj')

function bumpBuild(gradle: string, pbxproj: string) {
  const androidCode = gradle.match(/versionCode (\d+)/)?.[1]
  const iosCodes = [
    ...pbxproj.matchAll(/CURRENT_PROJECT_VERSION = (\d+);/g),
  ].map(match => Number(match[1]))
  if (!androidCode || iosCodes.length === 0)
    throw new Error(`Build number not found in ${androidCode ? pbxprojFile.name : gradleFile.name}`)

  const next = Math.max(Number(androidCode), ...iosCodes) + 1
  return {
    next,
    gradle: gradle.replace(/versionCode \d+/, `versionCode ${next}`),
    pbxproj: pbxproj.replace(/CURRENT_PROJECT_VERSION = \d+;/g, `CURRENT_PROJECT_VERSION = ${next};`),
  }
}

function syncIosVersion(pbxproj: string): string {
  if (!/MARKETING_VERSION = [^;]+;/.test(pbxproj))
    throw new Error(`MARKETING_VERSION not found in ${pbxprojFile.name}`)
  return pbxproj.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`)
}

async function bumpVersion() {
  const [gradle, pbxproj] = await Promise.all([
    gradleFile.text(),
    pbxprojFile.text(),
  ])
  const bumped = bumpBuild(gradle, pbxproj)
  await Promise.all([
    Bun.write(gradleFile, bumped.gradle),
    Bun.write(pbxprojFile, syncIosVersion(bumped.pbxproj)),
  ])
  console.info(`Build number: ${bumped.next}`)
}

await bumpVersion()
