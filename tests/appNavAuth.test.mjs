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
    Utils: { areInputFieldsValid: () => true, convertLoginError: () => 'error' },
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
    state[method]();
    await Promise.resolve();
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
  state.login();
  await Promise.resolve();
  assert.equal(state.username, null);
  assert.equal(state.password, null);
  assert.deepEqual(logs, ['error']);
});
