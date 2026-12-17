// Bumps the store build number on both platforms to one shared value: max(Android versionCode, iOS CURRENT_PROJECT_VERSION) + 1.
const gradleFile = Bun.file('android/app/build.gradle')
const pbxprojFile = Bun.file('ios/App/App.xcodeproj/project.pbxproj')
const [gradle, pbxproj] = await Promise.all([
  gradleFile.text(),
  pbxprojFile.text(),
])

const androidCode = gradle.match(/versionCode (\d+)/)?.[1]
const iosCodes = [
  ...pbxproj.matchAll(/CURRENT_PROJECT_VERSION = (\d+);/g),
].map(match => Number(match[1]))
if (!androidCode || iosCodes.length === 0)
  throw new Error(`Build number not found in ${androidCode ? pbxprojFile.name : gradleFile.name}`)

const next = Math.max(Number(androidCode), ...iosCodes) + 1
await Promise.all([
  Bun.write(gradleFile, gradle.replace(/versionCode \d+/, `versionCode ${next}`)),
  Bun.write(pbxprojFile, pbxproj.replace(/CURRENT_PROJECT_VERSION = \d+;/g, `CURRENT_PROJECT_VERSION = ${next};`)),
])
console.info(`Build number: ${next}`)

export {}
