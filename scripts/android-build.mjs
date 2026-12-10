// Builds the Android app file in one step: web build, Capacitor sync, then Gradle.
// Usage: node scripts/android-build.mjs release|debug   (npm run android:release / android:debug)
// Needs JDK 17 and the Android SDK; a release build also needs the signing file (ANDROID_APK.md).
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const buildType = process.argv[2] ?? 'release'
if (buildType !== 'release' && buildType !== 'debug') {
  console.error('Usage: node scripts/android-build.mjs release|debug')
  process.exit(2)
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const androidDir = join(root, 'android-app')
const onWindows = process.platform === 'win32'

function run(command, args, cwd) {
  // npm and gradlew are .cmd/.bat files on Windows, which only start through a shell.
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: onWindows })
  if (result.error) console.error(`Could not run ${command}: ${result.error.message}`)
  if (result.status !== 0) process.exit(result.status ?? 1)
}

run('npm', ['run', 'cap:sync'], root)
const gradleTask = buildType === 'release' ? 'assembleRelease' : 'assembleDebug'
if (onWindows) {
  // A full, quoted path: cmd.exe may be set not to look in the current folder
  // (NoDefaultCurrentDirectoryInExePath), and the project path may contain spaces.
  run(`"${join(androidDir, 'gradlew.bat')}"`, [gradleTask], androidDir)
} else {
  // gradlew is committed without its executable bit, so start it through sh.
  run('sh', ['gradlew', gradleTask], androidDir)
}

const apk = join(androidDir, 'app', 'build', 'outputs', 'apk', buildType, `app-${buildType}.apk`)
if (!existsSync(apk)) {
  console.error(`The build finished but ${apk} is missing.`)
  process.exit(1)
}
const sha256 = createHash('sha256').update(readFileSync(apk)).digest('hex')
console.log(`\nAndroid ${buildType} app file: ${apk}\nSHA-256: ${sha256}`)
