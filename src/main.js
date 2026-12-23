import { createApp } from 'vue'
import App from './App.vue'
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './services/firebase'
import router from './router'
import { store } from './store';

//Font Awesome
import '@fortawesome/fontawesome-free/css/all.css';
import '@fortawesome/fontawesome-free/js/all.js';

// Bootstrap 5
import 'bootstrap/dist/css/bootstrap.css'

let app;

onAuthStateChanged(auth, (user) => {
  if (user) {
    store.dispatch('loginUser', {currentUser: user});
  } else {
    store.dispatch('logoutUser');
  }
  if (!app) {
    app = createApp(App);
    app.use(router);
    app.use(store);
    app.mount('#app');
  }
});
