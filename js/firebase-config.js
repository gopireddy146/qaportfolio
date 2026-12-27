/* The Firebase web config: it only names the project, so it is public on purpose.
   Used by js/accounts.js (sign-in, database) and js/ai.js (Gemini through Firebase AI Logic). */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAKsdZOXqyVAi583trEeGKtvbAU9tFByNI',
  authDomain: 'qaportfolio-ef957.firebaseapp.com',
  projectId: 'qaportfolio-ef957',
  storageBucket: 'qaportfolio-ef957.firebasestorage.app',
  messagingSenderId: '634436500177',
  appId: '1:634436500177:web:5c5d0a1081fd6e286563f0',
};

/* App Check: the reCAPTCHA Enterprise site key for this site (public on purpose). Firebase AI Logic answers only
   requests that carry an App Check token, so the AI helpers need this key. Empty = App Check is off. */
export const RECAPTCHA_KEY = '6Lc7u1EuAAAAAGVxt2lzLxR6RuRMo9Ncd2XyhkXt';
