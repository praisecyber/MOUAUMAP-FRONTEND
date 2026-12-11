# Firebase and MongoDB setup

MongoDB is the backend's primary database for places and push tokens. Firebase
provides authentication, Analytics, Cloud Messaging, and the campus assistant
identity. The web app config is set for Firebase project `mouau-map`; backend
credentials and the backend URL still need to be configured to enable the
backend-backed features.

## Firebase Console

1. In Firebase Console, create or select the MOUAU project.
2. **Email/Password** and **Google** sign-in are enabled for `mouau-map`.
   The authorized domains include `localhost`, Firebase's default domains,
   and `mouaumap-phi.vercel.app`. Add each new production hostname here.
3. The registered Web app's Firebase config is already in `dist/index.html`
   under `window.MOUAU_FIREBASE_CONFIG`. If you switch Firebase projects,
   replace it with the new Web app config. The Firebase web API key and app
   config are public client settings; do not put service-account keys or other
   private credentials in this file.
4. Under **Analytics**, enable Google Analytics for the project if you want
   Firebase Analytics events.
5. The Web Push public key has been generated and set in
   `window.MOUAU_VAPID_KEY` in `dist/index.html`. Web push requires HTTPS in
   production (localhost is allowed for development).
6. The Android app uses package name `com.mouau.campusmap`, and its
   `google-services.json` is at `android/app/google-services.json`. The debug
   SHA-1 and SHA-256 fingerprints are registered, and the file was refreshed
   after enabling Google sign-in. Before production Android sign-in, add the
   release keystore's SHA-1 and SHA-256 fingerprints under
   **Project settings > Your apps**, then download and replace the config file
   again. This file is git-ignored.

After adding the Android file, sync Capacitor so the Firebase plugins are
registered in the generated Android project. The Android Gradle project already
has the Google Services plugin dependency and applies it when that JSON file is
present. From `frontend`, run:

```powershell
npm exec --yes --package=node@24 -- cap sync android
```

This copies the already-built `dist/` files and updates native plugin
registration. The project's Android `google-services.json` is present and is
processed by the Google Services Gradle plugin.

## Frontend configuration

In `dist/index.html`, `window.MOUAU_FIREBASE_CONFIG` and
`window.MOUAU_VAPID_KEY` are already set for project `mouau-map`. If using
another Firebase project, replace them with that project's web app config and
VAPID public key.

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

- `MONGODB_URI`: MongoDB Atlas connection URI (required; backend only).
- `MONGODB_DB`: database name (optional; defaults to `mouau_campus_map`).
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

Campus places and push tokens are stored in MongoDB collections named
`places` and `push_tokens`. After configuring MongoDB, run
`npm run seed:places` from `backend` to import the bundled campus directory
before connecting the frontend. The backend exposes `/ready` to verify its
MongoDB connection. The frontend uses MongoDB as its online directory source
and keeps its bundled directory as an offline fallback.
