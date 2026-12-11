# Native app builds

The Android and Windows apps package the shared frontend in `dist`.

## Android

Requirements: Node.js 22+, Android SDK, and JDK 21.

1. Keep the app icon and splash source files in `assets/app-assets`.
2. Run `npm run android:assets` to generate Android launcher and splash resources from that folder.
3. Run `npm run android:apk` to build the APK; it regenerates Android assets before syncing and building.

The APK command builds the frontend, syncs Capacitor, then creates a debug-signed APK at `release/MOUAU-Campus-Map-1.0.0-debug.apk`. The Android app requests coarse/fine location permission when the user chooses their location. This debug APK can be sideloaded; use a private release keystore before publishing to an app store.

To generate just the branded Android assets, run `npm run android:assets`.

## Windows

`npm run build` syncs `assets/app-assets` into the PWA and creates `assets/icon.ico` for Electron. Run `npm run desktop:build` to create the NSIS installer at `release/MOUAU-Campus-Map-Setup-1.0.0.exe`. The Windows installer is unsigned unless a code-signing certificate is configured.

## Website downloads

After building both native apps, run `npm run downloads:stage` to copy the APK and Windows installer into `dist/downloads`, where the website's download page serves them. Repeat this step after rebuilding either native app. The native packaging scripts exclude these staged downloads from the app bundles.
