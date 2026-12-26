import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/components/AppNav.vue', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1]
  .replace(/^import .*;\s*$/gm, '')
  .replace('export default {', 'globalThis.component = {');

function setup() {
  const logs = [];
  const context = {
    Constants: { HEBREW_LANGUAGE: 'Hebrew', ENGLISH_LANGUAGE: 'English' },
    Utils: { areInputFieldsValid: () => ({ valid: true }), convertLoginError: () => 'error', convertLogoutError: () => 'logout error', convertInputError: () => 'invalid' },
    auth: {},
    document: { getElementById: () => ({ classList: { remove() {} } }) },
    signInWithEmailAndPassword: () => Promise.resolve(),
    createUserWithEmailAndPassword: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    logUserAction: action => logs.push(action),
    alert: message => logs.push(message)
  };
  vm.runInNewContext(script, context);
  const component = context.component;
  const state = { ...component.data(), username: 'user@example.com', password: 'secret', language: 'English' };
  for (const [name, method] of Object.entries(component.methods)) state[name] = method.bind(state);
  return { state, component, logs, context };
}

for (const method of ['login', 'signin']) {
  test(`${method} clears credentials after successful authentication`, async () => {
    const { state, logs } = setup();
    await state[method]();
    assert.equal(state.username, null);
    assert.equal(state.password, null);
    assert.deepEqual(logs, [method === 'login' ? 'Login' : 'Signin']);
  });
}

test('external sign-out clears credentials', () => {
  const { state, component } = setup();
  component.watch.isUserLoggedIn.call(state, false);
  assert.equal(state.username, null);
  assert.equal(state.password, null);
});

test('failed login clears credentials and reports error', async () => {
  const { state, context, logs } = setup();
  context.signInWithEmailAndPassword = () => Promise.reject(new Error('failed'));
  await state.login();
  assert.equal(state.username, null);
  assert.equal(state.password, null);
  assert.deepEqual(logs, ['error']);
});

test('pending authentication blocks duplicate login and registration', async () => {
  const { state, context } = setup();
  let finish;
  let calls = 0;
  context.signInWithEmailAndPassword = () => {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  };
  context.createUserWithEmailAndPassword = () => { calls++; return Promise.resolve(); };
  const pending = state.login();
  assert.equal(state.isAuthenticating, true);
  await state.login();
  await state.signin();
  assert.equal(calls, 1);
  finish();
  await pending;
  assert.equal(state.isAuthenticating, false);
});

test('failed sign out reports an error and allows retry', async () => {
  const { state, context, logs } = setup();
  context.signOut = () => Promise.reject(new Error('failed'));
  await state.logoutUser();
  assert.equal(state.isSigningOut, false);
  assert.deepEqual(logs, ['logout error']);
  assert.equal(state.username, 'user@example.com');
  context.signOut = () => Promise.resolve();
  await state.logoutUser();
  assert.equal(state.username, null);
});

test('invalid registration form is marked without starting authentication', async () => {
  const { state, context, logs } = setup();
  context.Utils.areInputFieldsValid = () => ({ valid: false, field: 'email' });
  context.createUserWithEmailAndPassword = () => { throw new Error('unexpected'); };
  await state.signin();
  assert.equal(state.invalidField, 'email');
  assert.equal(state.isAuthenticating, false);
  assert.deepEqual(logs, ['invalid']);
});


test('login delegates existing credentials to Firebase without registration validation', async () => {
  const { state, context, logs } = setup();
  state.password = 'short';
  context.Utils.areInputFieldsValid = () => { throw new Error('registration validation must not run'); };
  let received;
  context.signInWithEmailAndPassword = (auth, email, password) => {
    received = [email, password];
    return Promise.resolve();
  };
  await state.login();
  assert.deepEqual(received, ['user@example.com', 'short']);
  assert.deepEqual(logs, ['Login']);
});
