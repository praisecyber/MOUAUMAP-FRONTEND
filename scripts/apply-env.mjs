import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Rewrites the window.MOUAU_* runtime config block in dist/index.html using
// environment variables, so the same build works locally and on Vercel.
// Values already present in the file are kept when the matching variable is unset.

const here = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.join(here, '..', 'dist', 'index.html');

const BLOCK_PATTERN = /window\.MOUAU_API_BASE = '[\s\S]*?window\.MOUAU_VAPID_KEY = '[^']*';/;

const html = readFileSync(indexPath, 'utf8');
const block = html.match(BLOCK_PATTERN);
if (!block) {
  console.error('Could not find the window.MOUAU_* config block in ' + indexPath);
  process.exit(1);
}

const current = (pattern, fallback = '') => block[0].match(pattern)?.[1] ?? fallback;
const fromEnv = (key, fallback) => {
  const value = process.env[key];
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
};
const quote = value => value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const config = {
  apiBase: fromEnv('MOUAU_API_BASE', current(/window\.MOUAU_API_BASE = '([^']*)'/)),
  apiKey: fromEnv('MOUAU_FIREBASE_API_KEY', current(/apiKey:\s*'([^']*)'/)),
  authDomain: fromEnv('MOUAU_FIREBASE_AUTH_DOMAIN', current(/authDomain:\s*'([^']*)'/)),
  projectId: fromEnv('MOUAU_FIREBASE_PROJECT_ID', current(/projectId:\s*'([^']*)'/)),
  storageBucket: fromEnv('MOUAU_FIREBASE_STORAGE_BUCKET', current(/storageBucket:\s*'([^']*)'/)),
  messagingSenderId: fromEnv('MOUAU_FIREBASE_MESSAGING_SENDER_ID', current(/messagingSenderId:\s*'([^']*)'/)),
  appId: fromEnv('MOUAU_FIREBASE_APP_ID', current(/appId:\s*'([^']*)'/)),
  measurementId: fromEnv('MOUAU_FIREBASE_MEASUREMENT_ID', current(/measurementId:\s*'([^']*)'/)),
  vapidKey: fromEnv('MOUAU_VAPID_KEY', current(/window\.MOUAU_VAPID_KEY = '([^']*)'/))
};

const replacement = [
  `window.MOUAU_API_BASE = '${quote(config.apiBase)}';`,
  'window.MOUAU_FIREBASE_CONFIG = {',
  `  apiKey: '${quote(config.apiKey)}',`,
  `  authDomain: '${quote(config.authDomain)}',`,
  `  projectId: '${quote(config.projectId)}',`,
  `  storageBucket: '${quote(config.storageBucket)}',`,
  `  messagingSenderId: '${quote(config.messagingSenderId)}',`,
  `  appId: '${quote(config.appId)}',`,
  `  measurementId: '${quote(config.measurementId)}'`,
  '};',
  `window.MOUAU_VAPID_KEY = '${quote(config.vapidKey)}';`
].join('\n    ');

const next = html.replace(BLOCK_PATTERN, replacement);
if (next === html) {
  console.log('Runtime config already up to date.');
} else {
  writeFileSync(indexPath, next, 'utf8');
  console.log('Applied runtime config to dist/index.html.');
}
