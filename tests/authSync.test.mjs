import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startAuthSync } from '../src/services/authSync.mjs';

function setup() {
  const auth = {};
  const events = [];
  let listener;
  let mounts = 0;
  let unsubscribed = false;
  const unsubscribe = () => { unsubscribed = true; };
  const stop = startAuthSync({
    auth,
    onAuthStateChanged(actualAuth, callback) {
      assert.equal(actualAuth, auth);
      listener = callback;
      return unsubscribe;
    },
    store: { dispatch(action, user) { events.push({ action, user }); } },
    mountApp() {
      assert.equal(events.length, 1, 'store must be updated before mounting');
      mounts++;
    }
  });
  return { events, emit: user => listener(user), mounts: () => mounts, stop, unsubscribed: () => unsubscribed, unsubscribe };
}

test('restored session is synchronized before mounting', () => {
  const s = setup();
  assert.equal(s.mounts(), 0);
  const user = { uid: 'restored' };
  s.emit(user);
  assert.deepEqual(s.events, [{ action: 'syncAuthUser', user }]);
  assert.equal(s.mounts(), 1);
});

test('initial signed-out session is synchronized before mounting', () => {
  const s = setup();
  s.emit(null);
  assert.deepEqual(s.events, [{ action: 'syncAuthUser', user: null }]);
  assert.equal(s.mounts(), 1);
});

test('login, user switch and logout synchronize without remounting', () => {
  const s = setup();
  const one = { uid: 'one' };
  const two = { uid: 'two' };
  for (const user of [null, one, two, null]) s.emit(user);
  assert.deepEqual(s.events.map(event => event.user), [null, one, two, null]);
  assert.ok(s.events.every(event => event.action === 'syncAuthUser'));
  assert.equal(s.mounts(), 1);
  assert.equal(s.stop, s.unsubscribe);
  s.stop();
  assert.equal(s.unsubscribed(), true);
});
