import { createApp } from 'vue'
import App from './App.vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './services/firebase'
import { startAuthSync } from './services/authSync.mjs'
import router from './router'
import { store } from './store';

//Font Awesome
import '@fortawesome/fontawesome-free/css/all.css';
import '@fortawesome/fontawesome-free/js/all.js';

// Bootstrap 5
import 'bootstrap/dist/css/bootstrap.css'

startAuthSync({
  auth,
  onAuthStateChanged,
  store,
  mountApp() {
    const app = createApp(App);
    app.use(router);
    app.use(store);
    app.mount('#app');
  }
});
