# Building the Android APK (full web app)

The **entire Body Health web app** runs inside an Android app (WebView) so you can install it as an APK and use it the same way as in the browser. This uses [Capacitor](https://capacitorjs.com/).

## Quick start

1. **Build the web app and sync to Android**
   ```bash
   npm run cap:sync
   ```
   This runs `npm run build` and copies the built files into `android-app/`.

2. **Open the Android project and run**
   - Open the **`android-app`** folder in **Android Studio** (File → Open → select `android-app`).
   - Wait for Gradle sync.
   - Connect a device or start an emulator (API 22+).
   - Run the app (Run → Run 'app' or the green play button).

   Or from the project root:
   ```bash
   npm run android
   ```
   This opens the `android-app` project in Android Studio.

3. **Build the APK to install on phones**

   With JDK 17, the Android SDK and `ANDROID_HOME` set (the SDK needs `platforms;android-34` and `build-tools;34.0.0`), one command builds the web app, syncs it and builds the signed release APK:
   ```bash
   npm run android:release
   ```
   APK: `android-app/app/build/outputs/apk/release/app-release.apk`. The command prints its path and SHA-256. It needs the signing file described in [Signing a release APK](#signing-a-release-apk); without it the build stops and says where the file should be.

   `npm run android:debug` builds `android-app/app/build/outputs/apk/debug/app-debug.apk` instead, signed with this computer's Android debug key. Use the release APK for phones.

## What runs in the APK

- The **same React app** as in the browser: Dashboard, Weight, Exercise, Nutrition, Personal, etc.
- Data is stored in the WebView’s local storage (same as in the browser), so it’s per-device. Uninstalling the app deletes it.
- **Export all data** (Personal → Backup & migrate data) opens the phone's save screen, so you choose where the backup file goes (for example Downloads or Drive). **Import from file** opens the phone's file picker.
- **Google Fit** “Connect & sync steps” works in the WebView (OAuth in an in-app browser).
- Routing uses **HashRouter** inside the app so navigation works when loaded from the device.

## Project layout

| Folder / file        | Purpose |
|----------------------|--------|
| **`android-app/`**  | Capacitor Android project: wraps the built web app in a WebView. This is what you open in Android Studio to build the APK. |
| **`android/`**      | Separate minimal app that only reads steps from Health Connect (see [android/README.md](android/README.md)). Not the full app. |
| **`capacitor.config.json`** | Capacitor config: app id, name, `webDir: dist`, Android path `android-app`. |
| **`dist/`**          | Output of `npm run build`; Capacitor copies this into `android-app` when you run `cap:sync`. |

## Workflow after code changes

1. Rebuild and sync:
   ```bash
   npm run cap:sync
   ```
2. In Android Studio, run the app again (or build a new APK).

You can also use **Live Reload** during development (see [Capacitor docs](https://capacitorjs.com/docs/guides/live-reload)).

## Requirements

- **Node**: to run `npm run build` and `npm run cap:sync`.
- **Android Studio** (or Android SDK + Gradle): to build and run the Android project.
- **Device or emulator**: API 22+ (Capacitor default).

## Signing a release APK

Release builds are signed with a key kept **outside the project**, so neither the key nor its password is ever committed. The build reads a properties file at:

- `~/.body-health-app/signing/release-signing.properties` (on Windows, `%USERPROFILE%\.body-health-app\signing\release-signing.properties`), or
- the path in the `BODY_HEALTH_SIGNING` environment variable, if set.

The file looks like this (`storeFile` is relative to the file's own folder unless it is a full path; write Windows paths with forward slashes, such as `C:/keys/release.p12`, because a backslash is an escape character in `.properties` files):

```properties
storeFile=release.p12
storePassword=<the key's password>
keyAlias=body-health
keyPassword=<the same password for a .p12 key>
```

To make a key on a new computer, run `keytool` from JDK 17 in that folder and type a password when it asks (don't pass it on the command line):

```bash
keytool -genkeypair -keystore release.p12 -storetype PKCS12 -alias body-health -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Body Health"
```

The name in `-dname` is readable by anyone who has the APK, so keep personal names out of it.

**Back up the key and the properties file together.** Phones only install an update over the top when it is signed with the same key. A different key means uninstalling the app first, which deletes its data.

If the file is missing, `assembleRelease` and `bundleRelease` stop with a message instead of producing an unsigned APK. Android Studio's **Build → Generate Signed Bundle / APK** still works with a key you pick there. The project's `.gitignore` files ignore `*.jks`, `*.keystore`, `*.p12` and `release-signing.properties` as a second guard.

## Versions

The app's version comes from `version` in `package.json` (shown in Android's app info), and the Android version code is worked out from it: `1.5.1` becomes `10501`. Android refuses to install a lower version code over a higher one, so raise the version in `package.json` (and add a Changelog entry) before each release. Minor and patch numbers must stay below 100.

## Installing on a phone

1. Send `app-release.apk` to the phone (email, a cloud drive or a USB cable) and open it.
2. Android asks once to **allow installs from** the app that opened it (Files, Chrome, Gmail…). Every APK installed from outside Google Play gets this step, signed or not; only an app store install skips it.
3. Google Play Protect may then show **App scan recommended**, because it has not seen this app before, and it can ask again for each new version. Choose **Scan app** (this sends the APK to Google to check), or **More details → Install without scanning**. **Don't install app** cancels the install.
4. Later versions signed with the same key install over the top and keep the app's data.

## Moving from the earlier debug APK

The release APK is signed with a different key from a debug APK, so Android will not install it over the debug app. To keep the data saved in the debug app:

1. On the computer whose debug key built the debug app already on the phone, run `npm run android:debug` and install that `app-debug.apk` over the top. It keeps the data and adds a working **Export all data**.
2. In the app: Personal → Backup & migrate data → **Export all data**, and save the file (Downloads is fine). Wait for **Export saved.** under the buttons; if it does not show, press Export again.
3. Uninstall the debug app.
4. Install `app-release.apk`, then on the first screen choose **Import from file** and pick the saved file.

Exports contain health data: delete the file once it is imported, or keep it somewhere private.
