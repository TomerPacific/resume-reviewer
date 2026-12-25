import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Load the actual store definition with a minimal Vuex test double.
const source = readFileSync(new URL('../src/store/index.js', import.meta.url), 'utf8')
  .replace("import { createStore } from 'vuex';", '')
  .replace('export const store =', 'result.store =');
function setup() {
  const result = {};
  const createStore = definition => {
    const state = definition.state;
    const getters = {};
    for (const [name, getter] of Object.entries(definition.getters)) {
      Object.defineProperty(getters, name, { get: () => getter(state) });
    }
    const commit = (name, payload) => definition.mutations[name](state, payload);
    return { state, getters, dispatch: (name, payload) => definition.actions[name]({ commit }, payload) };
  };
  vm.runInNewContext(source, { createStore, result });
  return result.store;
}

test('initial state is signed out', () => {
  const store = setup();
  assert.equal(store.getters.isUserLoggedIn, false);
  assert.equal(store.getters.getCurrentUser, null);
});

test('auth events synchronize profile, replace users and clear on logout', () => {
  const store = setup();
  store.dispatch('syncAuthUser', { uid: 'one', email: 'one@example.com', displayName: 'One', photoURL: null });
  assert.equal(store.getters.isUserLoggedIn, true);
  assert.equal(store.getters.getCurrentUser.uid, 'one');
  assert.equal(store.getters.getCurrentUser.email, 'one@example.com');
  store.dispatch('syncAuthUser', { uid: 'two', email: 'two@example.com' });
  assert.equal(store.getters.getCurrentUser.uid, 'two');
  store.dispatch('syncAuthUser', null);
  assert.equal(store.getters.isUserLoggedIn, false);
  assert.equal(store.getters.getCurrentUser, null);
});

test('restored session can populate a fresh store', () => {
  const store = setup();
  store.dispatch('syncAuthUser', { uid: 'restored' });
  assert.equal(store.getters.isUserLoggedIn, true);
  assert.equal(store.getters.getCurrentUser.uid, 'restored');
});
