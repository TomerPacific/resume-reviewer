import { test } from 'node:test';
import assert from 'node:assert/strict';
import utils from '../src/utils.js';
import Constants from '../src/constants.js';

test('email validation accepts an address and rejects malformed input', () => {
  assert.ok(utils.validateEmail('person@example.com'));
  assert.equal(utils.validateEmail('not-an-email'), null);
});

test('password validation enforces the configured minimum', () => {
  assert.equal(utils.validatePassword(''), false);
  assert.equal(utils.validatePassword(null), false);
  assert.equal(utils.validatePassword('a'.repeat(Constants.MINIMUM_PASSWORD_LENGTH - 1)), false);
  assert.equal(utils.validatePassword('a'.repeat(Constants.MINIMUM_PASSWORD_LENGTH)), true);
  assert.equal(utils.validatePassword('a'.repeat(Constants.MINIMUM_PASSWORD_LENGTH + 1)), true);
});

test('upload errors are translated for the selected language', () => {
  assert.equal(utils.convertFileUploadingError(Constants.errors.USER_NOT_LOGGED_IN, Constants.ENGLISH_LANGUAGE),
    'Please login/register to upload your resume');
  assert.equal(utils.convertFileUploadingError(Constants.errors.INVALID_FILE_UPLOAD, Constants.HEBREW_LANGUAGE),
    'ניסיתם להעלות קובץ מטיפוס לא נתמך');
});

test('Firebase upload errors have a fallback message', () => {
  assert.equal(utils.convertFirebaseErrorIntoErrorMessage({ code: 'unknown' }, Constants.ENGLISH_LANGUAGE),
    'An error has occurred while uploading the file. Please try again');
});

test('login errors are localized and always have a fallback', () => {
  for (const language of [Constants.ENGLISH_LANGUAGE, Constants.HEBREW_LANGUAGE]) {
    const fallback = utils.convertLoginError(null, language);
    assert.ok(fallback);
    assert.equal(utils.convertLoginError(undefined, language), fallback);
    assert.equal(utils.convertLoginError({ code: 'unknown' }, language), fallback);
    for (const code of ['auth/invalid-credential', 'auth/email-already-in-use',
      'auth/too-many-requests', 'auth/network-request-failed']) {
      const message = utils.convertLoginError({ code }, language);
      assert.ok(message);
      assert.notEqual(message, fallback);
    }
  }
});

test('form validation returns field errors without DOM access', () => {
  assert.deepEqual(utils.areInputFieldsValid('bad', 'password'), { valid: false, field: 'email' });
  assert.deepEqual(utils.areInputFieldsValid('a@example.com', ''), { valid: false, field: 'password' });
  assert.deepEqual(utils.areInputFieldsValid('a@example.com', 'password'), { valid: true });
  for (const language of [Constants.ENGLISH_LANGUAGE, Constants.HEBREW_LANGUAGE]) {
    assert.ok(utils.convertLogoutError(language));
    assert.ok(utils.convertInputError('email', language));
    assert.ok(utils.convertInputError('password', language));
  }
});
