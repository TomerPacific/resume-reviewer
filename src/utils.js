/* utils.js */

import Constants from './constants.js';

export default {
        convertFirebaseErrorIntoErrorMessage(error, language) {
            let errorMessage = '';
            switch(error?.code) {
                case 'storage/unauthorized':
                    errorMessage = language === Constants.ENGLISH_LANGUAGE ? 'You are not authorized to upload this file. Please sign in again or contact support.' : 'אין לכם הרשאה להעלות את הקובץ. אנא התחברו מחדש או פנו לתמיכה.';
                    break;
                default:
                    errorMessage = language === Constants.ENGLISH_LANGUAGE ? 
                    'An error has occurred while uploading the file. Please try again' :
                    'אירעה שגיאה בעת העלאת הקובץ. אנא, נסו שוב'
            }

            return errorMessage;
        },
        convertFileUploadingError(error, language) {
            let errorMessage = '';
            if (error === Constants.errors.USER_NOT_LOGGED_IN) {
                errorMessage = language === Constants.ENGLISH_LANGUAGE ? 'Please login/register to upload your resume' : 'אנא הרשמו כדי להעלות את קובץ קורות החיים';
            } else if (error === Constants.errors.INVALID_FILE_UPLOAD) {
                errorMessage = language === Constants.ENGLISH_LANGUAGE ? 'You have uploaded a wrong file type' : 'ניסיתם להעלות קובץ מטיפוס לא נתמך';
            }
            return errorMessage;
        },
        convertFileValidationError(error, language) {
            const messages = {
                missing: ['Please choose a file.', 'אנא בחרו קובץ.'],
                empty: ['The file is empty. Please choose a non-empty file.', 'הקובץ ריק. אנא בחרו קובץ שאינו ריק.'],
                tooLarge: ['The file exceeds the maximum size of 5 MB.', 'גודל הקובץ חורג מהמגבלה של 5 MB.'],
                unsupportedExtension: ['Please choose a PDF, DOC or DOCX file.', 'אנא בחרו קובץ PDF, DOC או DOCX.'],
                mimeMismatch: ['The file type does not match its extension.', 'סוג הקובץ אינו תואם לסיומת שלו.']
            };
            const message = messages[error] || ['Invalid file.', 'קובץ לא תקין.'];
            return message[language === Constants.ENGLISH_LANGUAGE ? 0 : 1];
        },
        convertLoginError(error, language) {
            const messages = {
                'auth/user-not-found': ['User not found', 'משתמש לא נמצא'],
                'auth/invalid-email': ['Invalid email', 'מייל לא תקין'],
                'auth/email-already-in-use': ['Email already exists', 'מייל זה כבר קיים'],
                'auth/email-already-exists': ['Email already exists', 'מייל זה כבר קיים'],
                'auth/invalid-password': ['Invalid password', 'סיסמא לא תקינה'],
                'auth/weak-password': ['Password is too weak', 'הסיסמה חלשה מדי'],
                'auth/invalid-argument': ['Something that was sent was invalid', 'מה שנשלח לא היה תקין'],
                'auth/wrong-password': ['Invalid email or password', 'הדוא״ל או הסיסמה אינם תקינים'],
                'auth/invalid-credential': ['Invalid email or password', 'הדוא״ל או הסיסמה אינם תקינים'],
                'auth/too-many-requests': ['Too many attempts. Please try again later.', 'יותר מדי ניסיונות. אנא נסו שוב מאוחר יותר.'],
                'auth/network-request-failed': ['Network error. Please check your connection and try again.', 'שגיאת רשת. אנא בדקו את החיבור ונסו שוב.']
            };
            const fallback = ['Authentication failed. Please try again.', 'ההתחברות נכשלה. אנא נסו שוב.'];
            const message = Object.prototype.hasOwnProperty.call(messages, error?.code) ? messages[error.code] : fallback;
            return message[language === Constants.ENGLISH_LANGUAGE ? 0 : 1];
        },
        areInputFieldsValid(email, password) {
            if (!this.validateEmail(email)) return { valid: false, field: 'email' };
            if (!this.validatePassword(password)) return { valid: false, field: 'password' };
            return { valid: true };
        },
        validatePassword: function(password) {
            return (password !== '' && 
                    password !== undefined && 
                    password !== null && 
                    password.length >= Constants.MINIMUM_PASSWORD_LENGTH);
          },
        validateEmail: function(email) {
            let emailPattern=/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
            return emailPattern.exec(email);
        },
        convertLogoutError(language) {
            return language === Constants.ENGLISH_LANGUAGE
                ? 'Sign out failed. Please try again.'
                : 'ההתנתקות נכשלה. אנא נסו שוב.';
        },
        convertInputError(field, language) {
            const messages = {
                email: ['Invalid email', 'מייל לא תקין'],
                password: ['Invalid password', 'סיסמה לא תקינה']
            };
            return messages[field][language === Constants.ENGLISH_LANGUAGE ? 0 : 1];
        },
        removeClassFromElement: function(element, className) {
            if (element.classList.contains(className)) {
                element.classList.remove(className);
            }
        }
}