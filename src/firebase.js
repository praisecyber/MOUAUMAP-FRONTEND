import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as signOutWeb
} from 'firebase/auth';
import { getAnalytics, isSupported as isAnalyticsSupported, logEvent } from 'firebase/analytics';
import { deleteToken, getMessaging, getToken, isSupported as isMessagingSupported } from 'firebase/messaging';
import { Capacitor } from '@capacitor/core';
import { FirebaseAnalytics } from '@capacitor-firebase/analytics';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { FirebaseMessaging } from '@capacitor-firebase/messaging';

const config = window.MOUAU_FIREBASE_CONFIG || {};
const requiredConfigKeys = ['apiKey', 'authDomain', 'projectId', 'appId', 'messagingSenderId'];
const configured = requiredConfigKeys.every(key =>
  typeof config[key] === 'string' && config[key].trim() && !config[key].startsWith('YOUR_')
);
const native = Capacitor.isNativePlatform();
const app = configured ? (getApps().length ? getApp() : initializeApp(config)) : null;
const webAuth = app && !native ? getAuth(app) : null;
const pushTokenStorageKey = 'mouau-campus-map-fcm-token';
let nativePushTokenListener;
let nativePushTokenListenerPromise;

export function isFirebaseConfigured() {
  return configured;
}

export function subscribeToAuth(onUser, onError) {
  if (!configured) return () => {};
  if (!native) return onAuthStateChanged(webAuth, onUser, onError);

  let cancelled = false;
  let listener;
  const removeListener = () => {
    if (listener) {
      listener.remove().catch(error => console.error('Could not remove Firebase auth listener.', error));
      listener = null;
    }
  };
  void (async () => {
    listener = await FirebaseAuthentication.addListener('authStateChange', change => {
      if (!cancelled) onUser(change.user);
    });
    if (cancelled) {
      removeListener();
      return;
    }
    const result = await FirebaseAuthentication.getCurrentUser();
    if (!cancelled) onUser(result.user);
  })().catch(onError);

  return () => {
    cancelled = true;
    removeListener();
  };
}

export async function createEmailAccount(email, password) {
  if (!configured) throw new Error('Firebase is not configured. Add the web configuration first.');
  if (native) {
    const result = await FirebaseAuthentication.createUserWithEmailAndPassword({ email, password });
    return result.user;
  }
  const result = await createUserWithEmailAndPassword(webAuth, email, password);
  return result.user;
}

export async function signInWithEmail(email, password) {
  if (!configured) throw new Error('Firebase is not configured. Add the web configuration first.');
  if (native) {
    const result = await FirebaseAuthentication.signInWithEmailAndPassword({ email, password });
    return result.user;
  }
  const result = await signInWithEmailAndPassword(webAuth, email, password);
  return result.user;
}

export async function signInWithGoogle() {
  if (!configured) throw new Error('Firebase is not configured. Add the web configuration first.');
  if (native) {
    const result = await FirebaseAuthentication.signInWithGoogle();
    return result.user;
  }
  const result = await signInWithPopup(webAuth, new GoogleAuthProvider());
  return result.user;
}

export async function signOut() {
  if (!configured) return;
  if (native) {
    await FirebaseAuthentication.signOut();
    return;
  }
  await signOutWeb(webAuth);
}

export async function getFirebaseIdToken() {
  if (!configured) throw new Error('Firebase is not configured. Add the web configuration first.');
  if (native) {
    const result = await FirebaseAuthentication.getIdToken();
    if (!result.token) throw new Error('Sign in before using this feature.');
    return result.token;
  }
  const user = webAuth.currentUser;
  if (!user) throw new Error('Sign in before using this feature.');
  return user.getIdToken();
}

export async function logAppEvent(name, params = {}) {
  if (!configured) return;
  try {
    if (native) {
      await FirebaseAnalytics.logEvent({ name, params });
    } else if (await isAnalyticsSupported()) {
      logEvent(getAnalytics(app), name, params);
    }
  } catch (error) {
    console.error('Firebase Analytics event failed.', error);
  }
}

function getApiBase() {
  const base = window.MOUAU_API_BASE?.trim().replace(/\/$/, '');
  if (!base) throw new Error('Set MOUAU_API_BASE to the deployed MOUAU backend URL first.');
  return base;
}

async function authenticatedRequest(path, options = {}) {
  const token = await getFirebaseIdToken();
  const response = await fetch(getApiBase() + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });
  const responseText = await response.text();
  let payload = {};
  if (responseText) {
    try {
      payload = JSON.parse(responseText);
    } catch {
      throw new Error('The MOUAU backend returned an invalid response.');
    }
  }
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status}).`);
  return payload;
}

export async function enablePushNotifications() {
  if (!configured) throw new Error('Firebase is not configured. Add the web configuration first.');
  getApiBase();

  let token;
  if (native) {
    const permission = await FirebaseMessaging.requestPermissions();
    if (permission.receive !== 'granted') throw new Error('Notification permission was not granted.');
    const result = await FirebaseMessaging.getToken();
    token = result.token;
  } else {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      throw new Error('This browser does not support web push notifications.');
    }
    if (!window.MOUAU_VAPID_KEY || window.MOUAU_VAPID_KEY.startsWith('YOUR_')) {
      throw new Error('Add the Firebase Web Push VAPID public key first.');
    }
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new Error('Notification permission was not granted.');
    if (!(await isMessagingSupported())) throw new Error('Firebase Messaging is not supported in this browser.');
    const registration = await navigator.serviceWorker.ready;
    token = await getToken(getMessaging(app), {
      vapidKey: window.MOUAU_VAPID_KEY,
      serviceWorkerRegistration: registration
    });
  }

  if (!token) throw new Error('Firebase did not return a push notification token.');
  await authenticatedRequest('/api/push/tokens', {
    method: 'POST',
    body: JSON.stringify({ token, platform: native ? 'android' : 'web' })
  });
  window.localStorage.setItem(pushTokenStorageKey, token);
  if (native) {
    void watchNativePushTokenRefresh().catch(error =>
      console.error('Could not watch for Firebase push token changes.', error)
    );
  }
  return true;
}

export async function watchNativePushTokenRefresh() {
  if (!native || !window.localStorage.getItem(pushTokenStorageKey) || nativePushTokenListener) return;
  if (nativePushTokenListenerPromise) return nativePushTokenListenerPromise;
  nativePushTokenListenerPromise = FirebaseMessaging.addListener('tokenReceived', event => {
    void authenticatedRequest('/api/push/tokens', {
      method: 'POST',
      body: JSON.stringify({ token: event.token, platform: 'android' })
    }).then(() => {
      window.localStorage.setItem(pushTokenStorageKey, event.token);
    }).catch(error => {
      console.error('Could not update the registered Firebase push token.', error);
    });
  }).then(listener => {
    nativePushTokenListener = listener;
  });
  try {
    await nativePushTokenListenerPromise;
  } finally {
    nativePushTokenListenerPromise = null;
  }
}

export async function unregisterPushNotifications() {
  const token = window.localStorage.getItem(pushTokenStorageKey);
  if (!token) return;

  await authenticatedRequest('/api/push/tokens', {
    method: 'DELETE',
    body: JSON.stringify({ token })
  });
  if (nativePushTokenListenerPromise) await nativePushTokenListenerPromise;
  if (native) {
    await FirebaseMessaging.deleteToken();
  } else if (configured && await isMessagingSupported()) {
    await deleteToken(getMessaging(app));
  }
  if (nativePushTokenListener) {
    await nativePushTokenListener.remove();
    nativePushTokenListener = null;
  }
  window.localStorage.removeItem(pushTokenStorageKey);
}

export async function askCampusAssistant(message, history, places) {
  const safePlaces = [];
  let contextSize = 0;
  for (const place of places.slice(0, 100)) {
    const entry = {
      name: typeof place.name === 'string' ? place.name.slice(0, 120) : '',
      category: typeof place.category === 'string' ? place.category.slice(0, 80) : '',
      info: typeof place.info === 'string' ? place.info.slice(0, 180) : ''
    };
    if (!entry.name.trim() || !entry.category) continue;
    if (
      Array.isArray(place.point) &&
      place.point.length === 2 &&
      place.point.every(Number.isFinite)
    ) {
      entry.point = place.point;
    }
    const entrySize = entry.name.length + entry.category.length + entry.info.length;
    if (contextSize + entrySize > 19_000) break;
    contextSize += entrySize;
    safePlaces.push(entry);
  }
  return authenticatedRequest('/api/assistant', {
    method: 'POST',
    body: JSON.stringify({ message, history, places: safePlaces })
  });
}
