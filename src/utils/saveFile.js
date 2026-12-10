import { Capacitor, registerPlugin } from '@capacitor/core'

// Native side: android-app/app/src/main/java/com/bodyhealthapp/app/SaveFilePlugin.java
const SaveFile = registerPlugin('SaveFile')

/**
 * Save text as a file the person keeps.
 *
 * The Android app's WebView ignores download links, so there the text goes to the phone's
 * own save screen instead.
 *
 * @returns {Promise<'downloaded' | 'saved' | 'cancelled'>} 'downloaded' when a browser took
 *   the file (browsers do not report whether it was kept), 'saved' or 'cancelled' from the
 *   phone's save screen.
 */
export async function saveTextFile(fileName, text, mimeType = 'application/json') {
  if (Capacitor.isNativePlatform()) {
    const { saved } = await SaveFile.saveText({ fileName, text, mimeType })
    return saved ? 'saved' : 'cancelled'
  }
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }))
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.click()
  URL.revokeObjectURL(url)
  return 'downloaded'
}
