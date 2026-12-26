<template>
  <header dir="ltr">
    <nav class="navbar navbar-expand-lg navbar-dark" aria-label="Main navigation">
      <div class="container-fluid">
        <span class="navbar-brand"><img src="../assets/logo.png" id="logo" alt="Resume Reviewer"></span>
        <button class="navbar-toggler" type="button" :aria-expanded="expanded" aria-controls="nav-collapse" aria-label="Toggle navigation" @click="expanded = !expanded">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div id="nav-collapse" class="collapse navbar-collapse" :class="{ show: expanded }">
          <ul class="navbar-nav">
            <li class="nav-item"><router-link class="nav-link" to="/">{{ language === HEBREW_LANGUAGE ? 'דף בית' : 'Home' }}</router-link></li>
            <li class="nav-item"><router-link class="nav-link" to="/about">{{ language === HEBREW_LANGUAGE ? 'אודות' : 'About' }}</router-link></li>
            <li class="nav-item"><router-link class="nav-link" to="/file">{{ language === HEBREW_LANGUAGE ? 'העלאת קורות חיים' : 'Upload Resume' }}</router-link></li>
          </ul>
          <form v-if="!isUserLoggedIn" class="d-flex flex-wrap gap-2 ms-auto" @submit.prevent="login">
            <input class="form-control" id="username" :class="{ invalid_input: invalidField === 'email' }" :disabled="isAuthenticating" :placeholder="language === HEBREW_LANGUAGE ? 'אימייל' : 'Email'" :aria-label="language === HEBREW_LANGUAGE ? 'אימייל' : 'Email'" v-model="username" type="email" autocomplete="email">
            <input class="form-control" id="password" :class="{ invalid_input: invalidField === 'password' }" :disabled="isAuthenticating" :placeholder="language === HEBREW_LANGUAGE ? 'סיסמא' : 'Password'" :aria-label="language === HEBREW_LANGUAGE ? 'סיסמא' : 'Password'" v-model="password" type="password" autocomplete="current-password">
            <button class="btn btn-outline-primary" type="button" id="signin_btn" :disabled="isAuthenticating" @click="signin">{{ language === HEBREW_LANGUAGE ? 'הרשמה' : 'Sign Up' }}</button>
            <button class="btn btn-outline-success" type="submit" id="login_btn" :disabled="isAuthenticating">{{ language === HEBREW_LANGUAGE ? 'התחברות' : 'Log In' }}</button>
          </form>
          <div v-else class="ms-auto">
            <button class="btn btn-outline-danger" id="logout_btn" :disabled="isSigningOut" type="button" @click="logoutUser">{{ language === HEBREW_LANGUAGE ? 'התנתקות' : 'Logout' }}</button>
          </div>
        </div>
      </div>
    </nav>
  </header>
</template>

<script>

import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth, logUserAction } from '../services/firebase.js';
import Constants from '../constants.js';
import Utils from '../utils.js';

export default {
  name: 'AppNav',
  data: function() {
    return {
        HEBREW_LANGUAGE: Constants.HEBREW_LANGUAGE,
        ENGLISH_LANGUAGE: Constants.ENGLISH_LANGUAGE,
        expanded: false,
        isAuthenticating: false,
        isSigningOut: false,
        invalidField: null,
        username: null,
        password: null,
    }
  },
  watch: {
    $route() {
      this.expanded = false;
    },
    isUserLoggedIn(loggedIn) {
      if (!loggedIn) this.resetFormFields();
    }
  },
  methods : {
    async logoutUser() {
      if (this.isSigningOut) return;
      this.isSigningOut = true;
      try {
        await signOut(auth);
        this.resetFormFields();
      } catch {
        alert(Utils.convertLogoutError(this.language));
      } finally {
        this.isSigningOut = false;
      }
    },
    signin() {
      return this.authenticate(createUserWithEmailAndPassword, 'Signin');
    },
    login() {
      return this.authenticate(signInWithEmailAndPassword, 'Login');
    },
    async authenticate(operation, action) {
      if (this.isAuthenticating) return;
      // Existing accounts may have credentials that do not meet current registration rules.
      const result = action === 'Signin'
        ? Utils.areInputFieldsValid(this.username, this.password)
        : { valid: true };
      this.invalidField = result.valid ? null : result.field;
      if (!result.valid) {
        alert(Utils.convertInputError(result.field, this.language));
        return;
      }
      this.isAuthenticating = true;
      try {
        await operation(auth, this.username, this.password);
      } catch (err) {
        alert(Utils.convertLoginError(err, this.language));
        this.resetFormFields();
        return;
      } finally {
        this.isAuthenticating = false;
      }
      this.resetFormFields();
      logUserAction(action);
    },
    resetFormFields: function() {
      this.username = null;
      this.password = null;
      this.invalidField = null;
    },
  },
  computed: {
    isUserLoggedIn() {
      return this.$store.getters.isUserLoggedIn;
    },
    language() {
      return this.$store.getters.getLanguage;
    }
  }
}

</script>


<style scoped>

header {
  background-color: #24252A;
  text-align: center;
}
#logo {
  width: 50px;
  height: 50px;
}

.nav-link {
  color:white !important;
}

.nav-link:hover {
    color: #0088A9 !important;
}
.nav-link {
  transition: all 0.3s ease 0s;
}

/* Keep the desktop login form on one row; stack it in the mobile menu. */
@media (min-width: 992px) {
  .navbar-collapse {
    min-width: 0;
  }
  form {
    flex-wrap: nowrap !important;
    align-items: center;
  }
  form .form-control {
    width: clamp(7rem, 14.5vw, 14.5rem);
    min-width: 0;
  }
  form .btn {
    white-space: nowrap;
  }
}

@media (max-width: 991.98px) {
  form {
    padding: 0.5rem 0;
  }
  form .form-control {
    flex: 1 1 100%;
  }
}

.form-control.invalid_input {
  border: 2px solid red !important;
}



</style>