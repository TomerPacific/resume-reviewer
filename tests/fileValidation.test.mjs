import { test } from 'node:test';
import assert from 'node:assert/strict';
import Constants from '../src/constants.js';
import Utils from '../src/utils.js';
import { validateResumeFile } from '../src/services/fileValidation.mjs';

const pdf = { name: 'Resume.PDF', type: Constants.PDF_FILE_MIME_TYPE, size: 100 };
test('missing, empty and oversized files are rejected', () => {
    assert.equal(validateResumeFile(null).error, 'missing');
    assert.equal(validateResumeFile({ ...pdf, size: 0 }).error, 'empty');
    assert.equal(validateResumeFile({ ...pdf, size: Constants.MAXIMUM_FILE_SIZE_IN_BYTES + 1 }).error, 'tooLarge');
    assert.equal(validateResumeFile({ ...pdf, size: Constants.MAXIMUM_FILE_SIZE_IN_BYTES }).valid, true);
});
test('supported extensions and matching MIME types are accepted', () => {
    for (const [extension, type] of [['pdf', Constants.PDF_FILE_MIME_TYPE], ['doc', Constants.MSWORD_DOC_FILE_MIME_TYPE], ['docx', Constants.MSWORD_DOCX_FILE_MIME_TYPE]]) {
        assert.equal(validateResumeFile({ name: `resume.${extension}`, type, size: 1 }).valid, true);
    }
    assert.equal(validateResumeFile(pdf).valid, true);
});
test('missing MIME is inferred from extension, conflicting MIME is rejected', () => {
    assert.equal(validateResumeFile({ ...pdf, type: '' }).mimeType, Constants.PDF_FILE_MIME_TYPE);
    assert.equal(validateResumeFile({ ...pdf, type: Constants.MSWORD_DOC_FILE_MIME_TYPE }).error, 'mimeMismatch');
    assert.equal(validateResumeFile({ ...pdf, name: 'resume.exe' }).error, 'unsupportedExtension');
    assert.equal(validateResumeFile({ ...pdf, name: 'resume' }).error, 'unsupportedExtension');
});
test('each failure has a specific message in both languages', () => {
    for (const language of [Constants.ENGLISH_LANGUAGE, Constants.HEBREW_LANGUAGE]) {
        const messages = ['missing', 'empty', 'tooLarge', 'unsupportedExtension', 'mimeMismatch'].map(error => Utils.convertFileValidationError(error, language));
        assert.equal(new Set(messages).size, 5);
        assert.ok(messages.every(Boolean));
    }
});
test('size boundaries and missing filenames', () => {
    for (const size of [1, Constants.MAXIMUM_FILE_SIZE_IN_BYTES - 1, Constants.MAXIMUM_FILE_SIZE_IN_BYTES]) {
        assert.equal(validateResumeFile({ ...pdf, size }).valid, true);
    }
    for (const name of [undefined, '', 'resume']) {
        assert.equal(validateResumeFile({ ...pdf, name }).error, 'unsupportedExtension');
    }
});
test('uppercase extensions and MIME types are accepted for all formats', () => {
    for (const [extension, type] of [['pdf', Constants.PDF_FILE_MIME_TYPE], ['doc', Constants.MSWORD_DOC_FILE_MIME_TYPE], ['docx', Constants.MSWORD_DOCX_FILE_MIME_TYPE]]) {
        assert.equal(validateResumeFile({ name: `resume.${extension.toUpperCase()}`, type: type.toUpperCase(), size: 1 }).valid, true);
    }
});
test('authorization errors have distinct localized messages', () => {
    for (const language of [Constants.ENGLISH_LANGUAGE, Constants.HEBREW_LANGUAGE]) {
        const message = Utils.convertFirebaseErrorIntoErrorMessage({ code: 'storage/unauthorized' }, language);
        assert.ok(message);
        assert.notEqual(message, Utils.convertFileValidationError('mimeMismatch', language));
        assert.notEqual(message, Utils.convertFirebaseErrorIntoErrorMessage({ code: 'other' }, language));
    }
});
