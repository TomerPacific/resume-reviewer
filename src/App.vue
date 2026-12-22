<template>
  <div id="app" v-bind:dir="getTextDirection()">
    <AppNav></AppNav>
    <main>
      <router-view/>
    </main>
      <footer class="app-footer" dir="ltr">
        <div class="footer-content">
          <span class="footer-copyright">{{ copyright }}</span>
          <a class="footer-link" href="mailto:resume.reviewer.il@gmail.com">resume-reviewer</a>
          <button type="button" class="footer-link withDivider" @click="changeLanguage(HEBREW_LANGUAGE)">{{ language === HEBREW_LANGUAGE ? 'עברית' : 'Hebrew' }}</button>
          <button type="button" class="footer-link withDivider" @click="changeLanguage(ENGLISH_LANGUAGE)">{{ language === HEBREW_LANGUAGE ? 'אנגלית' : 'English' }}</button>
        </div>
      </footer>
  </div>

</template>

<script>
 import AppNav from './components/AppNav.vue'
 import Constants from './constants.js'

 export default {
     name: 'app',
     data() {
       return {
         HEBREW_LANGUAGE: Constants.HEBREW_LANGUAGE,
         ENGLISH_LANGUAGE: Constants.ENGLISH_LANGUAGE
       };
     },
     components:{
        AppNav
     },
     methods: {
       changeLanguage: function(language) {
         this.$store.dispatch('setLanguage', {
           language: language,
         });
       },
       getTextDirection: function() {
         return this.language === Constants.HEBREW_LANGUAGE ? Constants.TEXT_DIRECTION_RTL : 'ltr';
       }
     },
     computed: {
       language() {
          return this.$store.getters.getLanguage;
       },
       copyright() {
          const currentYear = new Date().getFullYear();
          return "Copyright © " + currentYear;
       }
     }
 }
</script>
  
<style>
html, body {
  min-height: 100%;
  margin: 0;
  background-color: #24252A;
  color: white;
}
#app {
  min-height: 100vh;
  padding-bottom: 4rem;
  background-color: #24252A;
  color: white;
}
</style>

<style scoped>

html, body {
  height: 100%;
}

#app {
  font-family: 'Avenir', Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
}

/* Keep the footer controls together, with consistent spacing in both languages. */
.app-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1030;
  background: #24252A;
  color: white;
  padding: 0.5rem 1rem;
}

.footer-content {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: 0.5rem;
  text-align: left;
}

.footer-copyright {
  white-space: nowrap;
}

.footer-link {
  display: inline-block;
  color: white;
  text-decoration: none;
  background: transparent;
  border: 0;
  padding: 0.25rem 0.5rem;
  font: inherit;
  white-space: nowrap;
}

.footer-link:hover,
.footer-link:focus-visible {
  color: #0088A9;
}

.withDivider {
  border-left: 1px solid white;
}

@media (max-width: 480px) {
  #app {
    padding-bottom: 7rem;
  }
}
</style>
