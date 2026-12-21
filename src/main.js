import { createApp } from 'vue'
import App from './App.vue'
import firebase from 'firebase/compat/app'
import "firebase/compat/analytics"
import "firebase/compat/auth"
import router from './router'
import { store } from './store';

//Font Awesome
import '@fortawesome/fontawesome-free/css/all.css';
import '@fortawesome/fontawesome-free/js/all.js';

// Bootstrap 5
import 'bootstrap/dist/css/bootstrap.css'

const firebaseConfigProd = {
    apiKey: process.env.VUE_APP_FIREBASE_KEY_PROD,
    authDomain: process.env.VUE_APP_FIREBASE_AUTH_DOMAIN_PROD,
    databaseURL: process.env.VUE_APP_FIREBASE_DATABASE_URL_PROD,
    projectId: "resume-reviewer",
    storageBucket: process.env.VUE_APP_FIREBASE_STORAGE_BUCKET_PROD,
    messagingSenderId: process.env.VUE_APP_FIREBASE_SENDER_ID_PROD,
    appId: process.env.VUE_APP_FIREBASE_APP_ID_PROD,
    measurementId: process.env.VUE_APP_FIREBASE_ANALYTICS_MEASUREMENT_ID
};

const firebaseConfigDev = {
  apiKey: process.env.VUE_APP_FIREBASE_KEY_DEV,
  authDomain: process.env.VUE_APP_FIREBASE_AUTH_DOMAIN_DEV,
  databaseURL: process.env.VUE_APP_FIREBASE_DATABASE_URL_DEV,
  projectId: "resume-reviewer-dev",
  storageBucket: process.env.VUE_APP_FIREBASE_STORAGE_BUCKET_DEV,
  messagingSenderId: process.env.VUE_APP_FIREBASE_SENDER_ID_DEV,
  appId: process.env.VUE_APP_FIREBASE_APP_ID_DEV,
  measurementId: process.env.VUE_APP_FIREBASE_ANALYTICS_MEASUREMENT_ID
};

const firebaseConfig = process.env.NODE_ENV === 'production' ? firebaseConfigProd : firebaseConfigDev;

firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics();
let app;

firebase.auth().onAuthStateChanged((user) => {
  if (user) {
    store.dispatch('loginUser', {currentUser: user});
  }
  if (!app) {
    app = createApp(App);
    app.use(router);
    app.use(store);
    app.config.globalProperties.$analytics = analytics;
    app.mount('#app');
  }
});
