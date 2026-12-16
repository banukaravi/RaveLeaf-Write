# RaveLeaf Write for Android

Place the mobile and .github folders at the root of the RaveLeaf Write 0.1.0 repository. The mobile entry imports the existing desktop editor schema, academic ribbon and templates.

## Build on GitHub

Commit the two folders to the default branch. Under Actions choose Android debug APK, then Run workflow. Download RaveLeaf-Android-debug from a successful run and extract app-debug.apk. The debug key can change between hosted runs. Export important drafts before reinstalling.

## Build on Windows

Use Node 24, JDK 21, Android SDK command-line tools, platform 36 and build tools 36.0.0. Set JAVA_HOME and ANDROID_HOME. From the repository root run

~~~powershell
npm ci
npm install --prefix mobile
npm run android --prefix mobile
Set-Location mobile/android
.\gradlew.bat assembleDebug
adb install -r app/build/outputs/apk/debug/app-debug.apk
~~~

The build generates mobile/android and copies MainActivity.java into it. Keep native changes in mobile/MainActivity.java. Commit the mobile lockfile after the first successful dependency install.

## Browser check

After the root npm install, run npm run preview --prefix mobile and then run node check.mjs from mobile. Preview uses a browser download for the save button. Android uses the system document picker.

## Preview scope

Open native RaveLeaf files as copies. The folder button returns to the document list. Drafts use local WebView storage and can hit quota with pictures. Export independent files with the save icon. The editor reflows text to the screen. Review, desktop pagination, Word exchange, PDF printing and local Zotero desktop lookup are outside this mobile preview.
