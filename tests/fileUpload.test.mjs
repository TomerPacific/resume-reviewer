import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import Constants from '../src/constants.js';
import Utils from '../src/utils.js';
import { validateResumeFile } from '../src/services/fileValidation.mjs';
import { createResumeUpload } from '../src/services/resumeUpload.js';

// Exercise the actual component methods with Firebase replaced by a test double.
const source = readFileSync(new URL('../src/views/fileUpload.vue', import.meta.url), 'utf8');
const script = source.match(/<script>([\s\S]*?)<\/script>/)[1]
  .replace(/^import .*;\s*$/gm, '')
  .replace('export default {', 'globalThis.component = {');

function setup(upload) {
  const auth = { currentUser: { uid: 'user-1' } };
  const calls = [];
  const context = { Constants, Utils, auth, storage: {}, createResumeUpload, validateResumeFile,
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

test('invalid files show a specific error without starting an upload', () => {
  const { state, calls } = setup(() => { throw new Error('unexpected upload'); });
  state.uploadFile({ target: { files: [{ ...file, size: 0 }] } });
  assert.equal(state.hasError, true);
  assert.equal(state.errorMessage, Utils.convertFileValidationError('empty', state.language));
  assert.equal(calls.length, 0);
});

test('missing MIME is inferred and forwarded to Firebase', () => {
  const { state, calls } = setup(() => ({ on: () => {} }));
  state.uploadFile({ target: { files: [{ ...file, type: '' }] } });
  assert.equal(calls[0][2].contentType, Constants.PDF_FILE_MIME_TYPE);
});
test('file input is reset so the same file can be retried', () => {
  let handlers;
  const { state, calls } = setup(() => ({ on: (_, ...callbacks) => { handlers = callbacks; } }));
  const target = { files: [file], value: 'C:\\fakepath\\Resume.pdf' };
  state.uploadFile({ target });
  assert.equal(target.value, '');
  handlers[1]({ code: 'storage/unauthorized' });
  target.value = 'C:\\fakepath\\Resume.pdf';
  state.uploadFile({ target });
  assert.equal(target.value, '');
  assert.equal(calls.length, 2);
  assert.equal(state.isUploading, true);
});
test('invalid selection is reset for retry', () => {
  const { state } = setup(() => { throw new Error('unexpected upload'); });
  const target = { files: [{ ...file, size: 0 }], value: 'empty.pdf' };
  state.uploadFile({ target });
  assert.equal(target.value, '');
  assert.equal(state.hasError, true);
});

test('100 percent progress is not success until completion', () => {
  let handlers;
  const { state } = setup(() => ({ on: (_, ...callbacks) => { handlers = callbacks; } }));
  select(state);
  handlers[0]({ bytesTransferred: 100, totalBytes: 100 });
  assert.equal(state.uploadValue, 100);
  assert.equal(state.uploadSucceeded, false);
  handlers[1](null);
  assert.equal(state.uploadSucceeded, false);
  assert.equal(state.hasError, true);
  assert.equal(state.uploadValue, 0);
});

test('only completion marks success and a new selection clears it', () => {
  let handlers;
  const { state } = setup(() => ({ on: (_, ...callbacks) => { handlers = callbacks; } }));
  select(state);
  handlers[2]();
  assert.equal(state.uploadSucceeded, true);
  state.uploadFile({ target: { files: [{ ...file, size: 0 }] } });
  assert.equal(state.uploadSucceeded, false);
  assert.equal(state.hasError, true);
});

test('upload confirmation is gated by the completion flag', () => {
  assert.match(source, /v-if="uploadSucceeded && language === ENGLISH_LANGUAGE"/);
  assert.match(source, /v-if="uploadSucceeded && language === HEBREW_LANGUAGE"/);
});

test('missing upload errors use the generic message in both languages', () => {
  for (const language of [Constants.ENGLISH_LANGUAGE, Constants.HEBREW_LANGUAGE]) {
    const generic = Utils.convertFirebaseErrorIntoErrorMessage({}, language);
    assert.equal(Utils.convertFirebaseErrorIntoErrorMessage(null, language), generic);
    assert.equal(Utils.convertFirebaseErrorIntoErrorMessage(undefined, language), generic);
  }
});

test('sign-out cancels an upload and ignores late callbacks', () => {
  let handlers;
  let canceled = 0;
  const { state, calls } = setup(() => ({
    on: (_, ...callbacks) => { handlers = callbacks; },
    cancel: () => { canceled++; handlers[1]({ code: 'storage/canceled' }); }
  }));
  select(state);
  state.resetUploadState();
  assert.equal(canceled, 1);
  handlers[0]({ bytesTransferred: 100, totalBytes: 100 });
  handlers[2]();
  assert.equal(state.isUploading, false);
  assert.equal(state.uploadSucceeded, false);
  assert.equal(state.hasError, false);
  assert.equal(state.uploadValue, 0);
  assert.equal(state.fileToUpload, null);
  assert.equal(calls.length, 1);
});

test('user changes clear previous success and errors', () => {
  let handlers;
  const { state } = setup(() => ({ on: (_, ...callbacks) => { handlers = callbacks; } }));
  select(state);
  handlers[2]();
  assert.equal(state.uploadSucceeded, true);
  state.resetUploadState();
  assert.equal(state.uploadSucceeded, false);
  state.hasError = true;
  state.errorMessage = 'old error';
  state.resetUploadState();
  assert.equal(state.hasError, false);
  assert.equal(state.errorMessage, '');
});

test('stale callbacks cannot overwrite a new upload', () => {
  const handlers = [];
  const { state } = setup(() => ({ on: (_, ...callbacks) => handlers.push(callbacks), cancel() {} }));
  select(state);
  state.resetUploadState();
  select(state);
  handlers[0][1]({ code: 'storage/unauthorized' });
  handlers[0][2]();
  assert.equal(state.isUploading, true);
  assert.equal(state.uploadSucceeded, false);
  assert.equal(state.hasError, false);
  handlers[1][2]();
  assert.equal(state.uploadSucceeded, true);
});
