import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported, logEvent } from 'firebase/analytics';

const firebaseConfigProd = {
  apiKey: process.env.VUE_APP_FIREBASE_KEY_PROD,
  authDomain: process.env.VUE_APP_FIREBASE_AUTH_DOMAIN_PROD,
  databaseURL: process.env.VUE_APP_FIREBASE_DATABASE_URL_PROD,
  projectId: 'resume-reviewer',
  storageBucket: process.env.VUE_APP_FIREBASE_STORAGE_BUCKET_PROD,
  messagingSenderId: process.env.VUE_APP_FIREBASE_SENDER_ID_PROD,
  appId: process.env.VUE_APP_FIREBASE_APP_ID_PROD,
  measurementId: process.env.VUE_APP_FIREBASE_ANALYTICS_MEASUREMENT_ID
};

const firebaseConfigDev = {
  apiKey: process.env.VUE_APP_FIREBASE_KEY_DEV,
  authDomain: process.env.VUE_APP_FIREBASE_AUTH_DOMAIN_DEV,
  databaseURL: process.env.VUE_APP_FIREBASE_DATABASE_URL_DEV,
  projectId: 'resume-reviewer-dev',
  storageBucket: process.env.VUE_APP_FIREBASE_STORAGE_BUCKET_DEV,
  messagingSenderId: process.env.VUE_APP_FIREBASE_SENDER_ID_DEV,
  appId: process.env.VUE_APP_FIREBASE_APP_ID_DEV,
  measurementId: process.env.VUE_APP_FIREBASE_ANALYTICS_MEASUREMENT_ID
};

const config = process.env.NODE_ENV === 'production' ? firebaseConfigProd : firebaseConfigDev;
const app = initializeApp(config);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Analytics is optional and may be unsupported (e.g. in private browsing).
let analytics;
if (config.measurementId) {
  isSupported().then(supported => {
    if (supported) analytics = getAnalytics(app);
  }).catch(() => { /* Analytics must not prevent app startup. */ });
}

export function logUserAction(action) {
  if (analytics) logEvent(analytics, 'UserAction', { action });
}
