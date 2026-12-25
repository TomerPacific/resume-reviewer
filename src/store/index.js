import { createStore } from 'vuex';

export const store = createStore({
    state: {
        currentUser: null,
        language: 'Hebrew'
    },
    getters: {
        isUserLoggedIn(state) {
            return state.currentUser !== null;
        },
        getCurrentUser(state) {
            return state.currentUser;
        },
        getLanguage(state) {
            return state.language;
        }
    },
    mutations: {
        setCurrentUser(state, user) {
            // Keep only the profile information needed by the application.
            state.currentUser = user ? {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL
            } : null;
        },
        setLanguage(state, payload) {
            state.language = payload.language;
        }
    },
    actions: {
        syncAuthUser({ commit }, user) {
            commit('setCurrentUser', user);
        },
        setLanguage({ commit }, payload) {
            commit('setLanguage', payload);
        }
    }
});
