import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import Constants from '../src/constants.js';
import Utils from '../src/utils.js';
import { createResumeUpload } from '../src/services/resumeUpload.js';

// Exercise the actual component methods with Firebase replaced by a test double.
const source = readFileSync(new URL('../src/views/fileUpload.vue', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1]
  .replace(/^import .*;\s*$/gm, '')
  .replace('export default {', 'globalThis.component = {');

function setup(upload) {
  const auth = { currentUser: { uid: 'user-1' } };
  const calls = [];
  const context = { Constants, Utils, auth, storage: {}, createResumeUpload,
    ref: (_, path) => path,
    uploadBytesResumable: (...args) => { calls.push(args); return upload(...args); },
    logUserAction: action => calls.push(action) };
  vm.runInNewContext(script, context);
  const component = context.component;
  const state = { ...component.data(), language: Constants.ENGLISH_LANGUAGE,
    $store: { getters: { isUserLoggedIn: true } } };
  for (const [name, method] of Object.entries(component.methods)) state[name] = method.bind(state);
  return { state, calls, auth };
}
const file = { name: 'Resume.pdf', type: Constants.PDF_FILE_MIME_TYPE, size: 100 };
const select = state => state.uploadFile({ target: { files: [file] } });

test('initialization failure resets state and shows an error', () => {
  const { state } = setup(() => { throw new Error('initialization failed'); });
  select(state);
  assert.equal(state.isUploading, false);
  assert.equal(state.hasError, true);
  assert.ok(state.errorMessage);
  assert.equal(state.uploadValue, 0);
});

test('upload forwards path and metadata and ignores concurrent selections', () => {
  let handlers;
  const { state, calls } = setup(() => ({ on: (_, ...callbacks) => { handlers = callbacks; } }));
  select(state);
  assert.equal(state.isUploading, true);
  assert.match(calls[0][0], /^resumes\/user-1\/[0-9a-f-]+\.pdf$/);
  assert.equal(calls[0][1], file);
  assert.equal(calls[0][2].customMetadata.originalFileName, file.name);
  select(state);
  assert.equal(calls.length, 1);
  handlers[0]({ bytesTransferred: 50, totalBytes: 100 });
  assert.equal(state.uploadValue, 50);
  handlers[2]();
  assert.equal(state.isUploading, false);
  assert.equal(state.uploadValue, 100);
  assert.equal(calls[1], 'FileUpload');
});

test('asynchronous upload failure resets progress and displays an error', () => {
  let handlers;
  const { state } = setup(() => ({ on: (_, ...callbacks) => { handlers = callbacks; } }));
  select(state);
  handlers[0]({ bytesTransferred: 50, totalBytes: 100 });
  handlers[1]({ code: 'storage/unauthorized' });
  assert.equal(state.isUploading, false);
  assert.equal(state.uploadValue, 0);
  assert.equal(state.hasError, true);
  assert.ok(state.errorMessage);
});
