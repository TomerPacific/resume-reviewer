import { createStore } from 'vuex';

export const store = createStore({
    state: {
        userLoggedIn: false,
        language: 'Hebrew'
    },
    getters: {
        isUserLoggedIn(state) {
            return state.userLoggedIn;
        },
        getLanguage(state) {
            return state.language;
        }
    },
    mutations: {
        userLoggedOut(state) {
            state.userLoggedIn = false;
        },
        setLanguage(state, payload) {
            state.language = payload.language;
        },
        userLoggedIn(state) {
            state.userLoggedIn = true;
        },
    },
    actions: {
        logoutUser( {commit}) {
            commit('userLoggedOut');
        },
        setLanguage( {commit}, payload) {
            commit('setLanguage', payload);
        },
        loginUser( {commit}) {
            commit('userLoggedIn');
        }
    }
});


