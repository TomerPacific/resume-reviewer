import Constants from '../constants.js';

const extensions = {
    [Constants.PDF_FILE_MIME_TYPE]: 'pdf',
    [Constants.MSWORD_DOC_FILE_MIME_TYPE]: 'doc',
    [Constants.MSWORD_DOCX_FILE_MIME_TYPE]: 'docx'
};

// The caller validates the file before creating the upload destination.
export function createResumeUpload(userId, file, uploadId, contentType = file && file.type) {
    const extension = file && extensions[contentType];
    if (!userId || !extension) {
        throw new Error('A user ID and supported file type are required');
    }

    if (uploadId === undefined) {
        if (!globalThis.crypto || typeof globalThis.crypto.randomUUID !== 'function') {
            throw new Error('Secure UUID generation is unavailable');
        }
        uploadId = globalThis.crypto.randomUUID();
    }

    return {
        path: `resumes/${userId}/${uploadId}.${extension}`,
        metadata: {
            contentType,
            customMetadata: { originalFileName: file.name }
        }
    };
}
