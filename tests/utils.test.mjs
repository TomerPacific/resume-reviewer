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
  assert.equal(utils.validatePassword('a'.repeat(Constants.MINIMUM_PASSWORD_LENGTH)), false);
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
