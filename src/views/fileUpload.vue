<template>
    <div id="container">
        <h1 v-if="language === ENGLISH_LANGUAGE">Upload Your Resume</h1>
        <h1 v-if="language === HEBREW_LANGUAGE">העלאת קורות חיים</h1>
        <div id="explanation">
            <p dir="ltr" v-if="language === ENGLISH_LANGUAGE">In order to start the reviewing process, it is needed to submit your resume.<br>
               We accept <strong>PDF</strong> files or Word documents (<strong>.doc, .docx</strong>).
            </p>
            <p v-if="language === HEBREW_LANGUAGE">כדי להתחיל את תהליך הביקורת, אנא הגישו את קורות החיים שלכם<br>
               אנו מקבלים קבצים מסוג <strong>PDF</strong> או מסמכי וורד (<strong>.doc, .docx</strong>). 
            </p>
        </div>
        <div class="form-group">
            <p v-if="language === ENGLISH_LANGUAGE"><strong>You will need to Login/Signup in order to upload your resume</strong></p> 
            <p v-if="language === HEBREW_LANGUAGE"><strong>אתם צריכים להתחבר/להירשם כדי להעלות קובץ</strong></p>
            <br>

            <label v-if="language === ENGLISH_LANGUAGE" for="file" >Choose File:</label>
            <label v-if="language === HEBREW_LANGUAGE" for="file">בחר קובץ:</label>
            <input type="file" id="file" :disabled="isUploading" v-on:change="uploadFile">
        </div>
        <p v-if="isUploading">Progress: {{uploadValue.toFixed()+"%"}}</p>
        <p v-if="uploadSucceeded"><i class="fas fa-check fa-3x success"></i></p>
        <p v-if="hasError" :key="hasError"><i class="fas fa-times fa-3x error"></i></p>
        <p v-if="hasError" id="errorParagraph">
            {{ errorMessage }}
        </p>
        <p v-if="uploadSucceeded && language === ENGLISH_LANGUAGE" id="afterSubmission">
            Thank you for your submission.<br>
            We will contact you within 2-3 business days
        </p>
        <p v-if="uploadSucceeded && language === HEBREW_LANGUAGE" id="afterSubmission">
            תודה שהגשתם את קורות החיים שלכם.<br>
            ניצור אתכם קשר בימים הקרובים
        </p>
    </div>
</template>


<script>

import { ref, uploadBytesResumable } from 'firebase/storage';
import { auth, storage, logUserAction } from '../services/firebase.js';
import Constants from '../constants.js';
import Utils from '../utils.js';
import { createResumeUpload } from '../services/resumeUpload.js';
import { validateResumeFile } from '../services/fileValidation.mjs';

export default {
    
    name: 'FileUpload',
    data: function(){
        return {
            HEBREW_LANGUAGE: Constants.HEBREW_LANGUAGE,
            ENGLISH_LANGUAGE: Constants.ENGLISH_LANGUAGE,
            fileToUpload: null,
            uploadTask: null,
            uploadGeneration: 0,
            isUploading: false,
            uploadSucceeded: false,
            uploadValue: 0,
            hasError: false,
            errorMessage: "",
        }
    },
    watch: {
        currentUserId: {
            flush: 'sync',
            handler() {
                this.resetUploadState();
            }
        }
    },
    beforeUnmount() {
        this.resetUploadState();
    },
    methods: {
        resetUploadState: function() {
            // Invalidate callbacks before cancellation, which may itself trigger an error.
            this.uploadGeneration++;
            const task = this.uploadTask;
            this.uploadTask = null;
            this.fileToUpload = null;
            this.isUploading = false;
            this.uploadSucceeded = false;
            this.uploadValue = 0;
            this.hasError = false;
            this.errorMessage = "";
            if (task) task.cancel();
        },
        beginUploadingFile: function(mimeType) {
            this.uploadSucceeded = false;
            this.isUploading = true;
            const generation = ++this.uploadGeneration;
            try {
                const { path, metadata } = createResumeUpload(auth.currentUser.uid, this.fileToUpload, undefined, mimeType);
                const storageRef = uploadBytesResumable(ref(storage, path), this.fileToUpload, metadata);
                this.uploadTask = storageRef;
                storageRef.on('state_changed', snapshot => {
                    if (generation !== this.uploadGeneration) return;
                    this.uploadValue = (snapshot.bytesTransferred / snapshot.totalBytes)*100;
                }, error => {
                    if (generation !== this.uploadGeneration) return;
                    this.uploadTask = null;
                    this.handleUploadError(error);
                }, () => {
                    if (generation !== this.uploadGeneration) return;
                    this.uploadTask = null;
                    this.uploadValue = 100;
                    this.uploadSucceeded = true;
                    this.isUploading = false;
                    logUserAction('FileUpload');
                });
            } catch (error) {
                this.handleUploadError(error);
            }

        },
        handleUploadError: function(error) {
            this.isUploading = false;
            this.uploadSucceeded = false;
            this.uploadValue = 0;
            this.hasError = true;
            this.errorMessage = Utils.convertFirebaseErrorIntoErrorMessage(error, this.language);
        },
        isUserLoggedIn: function() {
            return this.$store.getters.isUserLoggedIn;
        },
        uploadFile: function(event) {
            if (this.isUploading) return;
            this.hasError = false;
            this.uploadSucceeded = false;
            this.errorMessage = "";
            this.uploadValue = 0;
            this.fileToUpload = (event.target.files && event.target.files[0]) || null;
            // Allow the same file to be selected again after a failure.
            event.target.value = "";
            if (!this.isUserLoggedIn()) {
                this.hasError = true;
                this.errorMessage = Utils.convertFileUploadingError(Constants.errors.USER_NOT_LOGGED_IN, this.language);
            }
            else {
                const validation = validateResumeFile(this.fileToUpload);
                if (validation.valid) {
                    this.beginUploadingFile(validation.mimeType);
                } else {
                    this.hasError = true;
                    this.errorMessage = Utils.convertFileValidationError(validation.error, this.language);
                }
            }
        }
    }, //end methods
     computed: {
       currentUserId() {
          return this.$store.getters.getCurrentUser?.uid || null;
       },
       language() {
          return this.$store.getters.getLanguage;
       },
     }
}


</script>


<style scoped>

    #container {
        min-height: 100%;
        color: white;
        text-align: center;
    }

    h1 {
        margin-top: 2%;
    }

    #explanation {
        margin-top: 1%;
    }

    .form-group {
         margin: auto;
         text-align: center;
    }

    input {
        border: 2px solid white;
        background-color: white;
        color: #24252A;
        max-width: 100%;
    }

    .success {
        color: green;
    }

    .error {
        color: red;
    }
  

</style>