import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createResumeUpload } from '../src/services/resumeUpload.js';
import Constants from '../src/constants.js';

test('identical filenames receive distinct paths under the authenticated user', () => {
  const file = { name: 'Resume.pdf', type: Constants.PDF_FILE_MIME_TYPE };
  const first = createResumeUpload('user-1', file);
  const second = createResumeUpload('user-1', file);
  const otherUser = createResumeUpload('user-2', file);
  assert.match(first.path, /^resumes\/user-1\/[0-9a-f-]+\.pdf$/);
  assert.notEqual(first.path, second.path);
  assert.match(otherUser.path, /^resumes\/user-2\/[0-9a-f-]+\.pdf$/);
  assert.deepEqual(first.metadata, {
    contentType: Constants.PDF_FILE_MIME_TYPE,
    customMetadata: { originalFileName: 'Resume.pdf' }
  });
});

test('supported Word files retain their extensions and original names', () => {
  for (const [type, extension] of [
    [Constants.MSWORD_DOC_FILE_MIME_TYPE, 'doc'],
    [Constants.MSWORD_DOCX_FILE_MIME_TYPE, 'docx']
  ]) {
    const file = { name: `My Resume.${extension}`, type };
    const upload = createResumeUpload('user-1', file, 'upload-1');
    assert.equal(upload.path, `resumes/user-1/upload-1.${extension}`);
    assert.equal(upload.metadata.customMetadata.originalFileName, file.name);
  }
});

test('missing user IDs and unsupported types are rejected', () => {
  assert.throws(() => createResumeUpload('', { type: Constants.PDF_FILE_MIME_TYPE }, 'id'));
  assert.throws(() => createResumeUpload('user', { type: 'text/plain' }, 'id'));
});

test('invalid input is rejected before UUID generation', () => {
  assert.throws(() => createResumeUpload('user', null), /supported file type/);
  assert.throws(() => createResumeUpload('', null), /supported file type/);
});
