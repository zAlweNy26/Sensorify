// Xcode can't read package.json, so copy its version into MARKETING_VERSION (runs before every `cap sync`).
import { version } from '../package.json'

const pbxproj = Bun.file('ios/App/App.xcodeproj/project.pbxproj')
const source = await pbxproj.text()
if (!/MARKETING_VERSION = [^;]+;/.test(source))
  throw new Error(`MARKETING_VERSION not found in ${pbxproj.name}`)
await Bun.write(pbxproj, source.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${version};`))
