# Firebase setup

Firebase integration is wired into the MOUAU Campus Map, but it stays inactive
until the Firebase project configuration and backend credentials below are
added.

## Firebase Console

1. In Firebase Console, create or select the MOUAU project.
2. Under **Authentication > Sign-in method**, enable **Email/Password** and
   **Google**.
3. Add a Web app and copy its Firebase config into `dist/index.html`, replacing
   the `YOUR_...` placeholders in `window.MOUAU_FIREBASE_CONFIG`.
   The Firebase web API key and app config are public client settings; do not
   put service-account keys or other private credentials in this file.
4. Under **Analytics**, enable Google Analytics for the project if you want
   Firebase Analytics events.
5. Under **Cloud Messaging > Web configuration**, create a Web Push certificate
   and replace `YOUR_FIREBASE_WEB_PUSH_VAPID_PUBLIC_KEY` in
   `window.MOUAU_VAPID_KEY` with its public key. Web push requires HTTPS in
   production (localhost is allowed for development).
6. Add an Android app with package name `com.mouau.campusmap`. Add the
   development and release signing certificate fingerprints to the project,
   download `google-services.json`, and put it at
   `android/app/google-services.json`. This file is git-ignored.

After adding the Android file, sync Capacitor so the Firebase plugins are
registered in the generated Android project. The Android Gradle project already
has the Google Services plugin dependency and applies it when that JSON file is
present. From `frontend`, run:

```powershell
npm exec --yes --package=node@24 -- cap sync android
```

This copies the already-built `dist/` files and updates native plugin
registration. The Firebase integration itself cannot be exercised on Android
until the project-specific `google-services.json` is present.

## Frontend configuration

In `dist/index.html`, replace the placeholder values for:

- `apiKey`
- `authDomain`
- `projectId`
- `messagingSenderId`
- `appId`
- `measurementId` (when enabled for the project)
- `window.MOUAU_VAPID_KEY`

Also set `window.MOUAU_API_BASE` to the deployed backend origin, without a
trailing slash. The app uses that origin for Firebase ID-token verification,
assistant requests, and push-token registration. Do not put `ADMIN_API_KEY`,
service-account JSON, or an AI provider key in the frontend.

The existing offline service worker also initializes Firebase Messaging for
background web notifications. It receives the public web config from the
page when registered; the current cache/offline functionality remains in the
same worker.

## Backend configuration

Set these variables in the backend deployment environment:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: full service-account JSON as an environment
  variable, or use Google Application Default Credentials in the host.
- `FIREBASE_PROJECT_ID`: optional project ID override.
- `ADMIN_API_KEY`: existing secret used for admin place writes and sending
  push notifications.
- `AI_API_URL`: full HTTPS URL for an OpenAI-compatible chat-completions API.
- `AI_API_KEY`: provider key.
- `AI_MODEL`: model identifier supported by the provider.

Never commit service-account credentials, AI keys, or the admin key. If the
AI provider variables are missing, Firebase-authenticated assistant requests
return an explicit `503` rather than a fabricated answer.

## Features and request flow

- Email/password and Google sign-in are available in the account dialog.
- Firebase Analytics records sign-in and campus assistant events.
- Android push uses the Capacitor Firebase Messaging plugin; web push uses the
  Firebase Messaging SDK and the app's existing service worker.
- Push permission is requested only after the signed-in user chooses
  **Enable campus notifications**. The resulting token is registered against
  that user's verified Firebase UID.
- `/api/assistant` requires a Firebase ID token and accepts a bounded message,
  optional conversation history, and the current public campus directory.
  The backend gives the model a campus-only instruction and returns
  `{ "answer": "..." }`.
- `/api/push/send` requires `x-api-key` and sends to one supplied FCM token.
  The API does not include an unauthenticated broadcast route.

Push tokens are stored in `backend/data/push-tokens.json`, like the current
JSON-based place store. Use persistent storage for production deployments
whose local filesystem is reset on redeploy.
