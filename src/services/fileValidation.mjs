import Constants from '../constants.js';

const formats = {
    pdf: Constants.PDF_FILE_MIME_TYPE,
    doc: Constants.MSWORD_DOC_FILE_MIME_TYPE,
    docx: Constants.MSWORD_DOCX_FILE_MIME_TYPE
};

// MIME may be absent in some browsers; a supported extension then determines it.
// A present MIME must agree with the extension. This is client-side validation,
// not a substitute for server-side validation of file contents.
export function validateResumeFile(file) {
    if (!file) return { valid: false, error: 'missing' };
    if (!Number.isFinite(file.size) || file.size <= 0) return { valid: false, error: 'empty' };
    if (file.size > Constants.MAXIMUM_FILE_SIZE_IN_BYTES) return { valid: false, error: 'tooLarge' };
    const match = typeof file.name === 'string' && /\.([^.]+)$/.exec(file.name);
    const extension = match && match[1].toLowerCase();
    if (!extension || !Object.prototype.hasOwnProperty.call(formats, extension)) {
        return { valid: false, error: 'unsupportedExtension' };
    }
    const mimeType = formats[extension];
    if (file.type && file.type.toLowerCase() !== mimeType) {
        return { valid: false, error: 'mimeMismatch' };
    }
    return { valid: true, mimeType, extension };
}
