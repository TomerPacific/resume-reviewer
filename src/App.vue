<template>
  <div id="app" v-bind:dir="getTextDirection()">
    <AppNav></AppNav>
    <main>
      <router-view/>
    </main>
      <footer class="navbar fixed-bottom" dir="ltr">
        <div class="container-fluid">
          <span class="navbar-text">{{ copyright }}</span>
          <a class="nav-link" href="mailto:resume.reviewer.il@gmail.com">resume-reviewer</a>
          <button type="button" class="nav-link withDivider" @click="changeLanguage(HEBREW_LANGUAGE)">{{ language === HEBREW_LANGUAGE ? 'עברית' : 'Hebrew' }}</button>
          <button type="button" class="nav-link withDivider" @click="changeLanguage(ENGLISH_LANGUAGE)">{{ language === HEBREW_LANGUAGE ? 'אנגלית' : 'English' }}</button>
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
body {
  background-color: #24252A;
}
#app {
  min-height: 100vh;
  padding-bottom: 4rem;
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

.navbar-text {
  color: white !important;
}

.nav-link {
  color:white;
  text-decoration: none;
  transition: all 0.3s ease 0s;
}

.nav-link:hover {
  color: #0088A9 !important;
}

.withDivider {
  border-left:1px solid white;
}

</style>
