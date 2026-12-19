/* ============================================================
   Accounts (Firebase): sign up, log in with a username or email,
   forgot password / username, and each person's own portfolio.

   Firestore holds (rules in firestore.rules):
     usernames/{username}  { uid, email }   anyone can look one up (to log in with it)
     emails/{email}        { uid }          to tell "no such account" from "wrong password"
     users/{uid}           { name, username, email, createdAt }   only that person
     portfolios/{uid}      { profile, username, updatedAt }       anyone can read (the share link),
                                                                  only that person can change it
   The web config below only names the project; it is public on purpose.
   ============================================================ */
import * as fb from '../lib/firebase.js';

const CONFIG = {
  apiKey: 'AIzaSyAKsdZOXqyVAi583trEeGKtvbAU9tFByNI',
  authDomain: 'qaportfolio-ef957.firebaseapp.com',
  projectId: 'qaportfolio-ef957',
  storageBucket: 'qaportfolio-ef957.firebasestorage.app',
  messagingSenderId: '634436500177',
  appId: '1:634436500177:web:5c5d0a1081fd6e286563f0',
};

const app = fb.initializeApp(CONFIG);
const auth = fb.getAuth(app);
const db = fb.getFirestore(app);
// Tests on this machine use the Firebase emulators instead of the real project
try {
  if (['localhost', '127.0.0.1'].includes(location.hostname) && localStorage.getItem('qa-firebase-emulator') === '1') {
    fb.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    fb.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
} catch { /* no storage: use the real project */ }

const USERNAME = /^[a-z][a-z0-9._]{2,19}$/;
const ref = (...path) => fb.doc(db, ...path);
const root = () => window.portfolioAuth?.root || new URL('..', import.meta.url).href;

export class AccountError extends Error {
  constructor(message, field = '', code = '') { super(message); this.field = field; this.code = code; }
}
const friendly = (e, fallback) => {
  if (e instanceof AccountError) return e;
  const c = e?.code || '';
  if (c === 'auth/network-request-failed' || c === 'unavailable' || c === 'deadline-exceeded') return new AccountError('Couldn’t reach the accounts service. Check your internet connection and try again.', '', c);
  if (c === 'auth/too-many-requests' || c === 'resource-exhausted') return new AccountError('Too many tries. Wait a few minutes, or reset your password.', '', c);
  if (c === 'permission-denied') return new AccountError('The accounts database isn’t ready yet. Please try again later.', '', c);
  if (c === 'auth/user-disabled') return new AccountError('This account has been switched off.', 'user', c);
  return new AccountError(fallback, '', c);
};
const WRONG_PASSWORD = ['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials'];

// Signed in or not, once Firebase has checked
const authReady = new Promise(resolve => { const off = fb.onAuthStateChanged(auth, user => { off(); resolve(user); }); });
let cached = null;   // { uid, email, username, name } of the signed-in person

const accountOf = async user => {
  if (!user) { cached = null; return null; }
  if (cached?.uid === user.uid) return cached;
  let info = {};
  try { info = (await fb.getDoc(ref('users', user.uid))).data() || {}; } catch { /* offline: use what Firebase knows */ }
  cached = { uid: user.uid, email: user.email || info.email || '', username: info.username || '', name: info.name || user.displayName || '' };
  return cached;
};

// Username or email → the email of an existing account (or a message for the username box)
const emailFor = async who => {
  const w = String(who || '').trim().toLowerCase();
  try {
    if (w.includes('@')) {
      if (!(await fb.getDoc(ref('emails', w))).exists()) throw new AccountError('No account uses this email.', 'user', 'not-found');
      return w;
    }
    const s = USERNAME.test(w) ? await fb.getDoc(ref('usernames', w)) : null;
    if (!s || !s.exists()) throw new AccountError('No account uses this username.', 'user', 'not-found');
    return s.data().email;
  } catch (e) { throw friendly(e, 'Couldn’t check the username. Try again.'); }
};

const usernameFree = async u => {
  try { return !(await fb.getDoc(ref('usernames', u))).exists(); }
  catch (e) { throw friendly(e, 'Couldn’t check the username. Try again.'); }
};

const api = {
  AccountError,

  /** The signed-in person, or null. */
  async current() { await authReady; return accountOf(auth.currentUser); },

  /** Make an account. Returns the account; the person is then signed in. */
  async signUp({ name, email, username, password }) {
    email = String(email).trim().toLowerCase();
    const u = String(username).trim().toLowerCase();
    if (!USERNAME.test(u)) throw new AccountError('Use 3 to 20 letters, numbers, dots or underscores, starting with a letter.', 'username');
    if (!(await usernameFree(u))) throw new AccountError('This username is taken. Try another one.', 'username', 'taken');
    let cred;
    try {
      await fb.setPersistence(auth, fb.browserSessionPersistence);
      cred = await fb.createUserWithEmailAndPassword(auth, email, password);
    } catch (e) {
      if (e.code === 'auth/email-already-in-use') throw new AccountError('An account already uses this email. Log in instead.', 'email', e.code);
      if (e.code === 'auth/invalid-email') throw new AccountError('Enter a valid email, like name@example.com.', 'email', e.code);
      if (e.code === 'auth/weak-password' || e.code === 'auth/password-does-not-meet-requirements') throw new AccountError('Choose a stronger password: at least 8 characters, with a letter and a number.', 'password', e.code);
      throw friendly(e, 'Couldn’t create the account. Try again.');
    }
    const uid = cred.user.uid;
    const batch = fb.writeBatch(db);
    batch.set(ref('usernames', u), { uid, email });
    batch.set(ref('emails', email), { uid });
    batch.set(ref('users', uid), { name: String(name).trim(), username: u, email, createdAt: fb.serverTimestamp() });
    try {
      await batch.commit();
    } catch (e) {
      await fb.deleteUser(cred.user).catch(() => {});
      if (e.code === 'permission-denied' && !(await usernameFree(u).catch(() => true))) throw new AccountError('This username is taken. Try another one.', 'username', 'taken');
      throw friendly(e, 'Couldn’t create the account. Try again.');
    }
    fb.updateProfile(cred.user, { displayName: String(name).trim() }).catch(() => {});
    fb.sendEmailVerification(cred.user, { url: root() + 'login/' }).catch(() => {});
    cached = { uid, email, username: u, name: String(name).trim() };
    return cached;
  },

  /** Log in with a username or email. Errors carry .field: 'user' or 'password'. */
  async signIn(who, password, keep = false) {
    const email = await emailFor(who);
    let cred;
    try {
      await fb.setPersistence(auth, keep ? fb.browserLocalPersistence : fb.browserSessionPersistence);
      cred = await fb.signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      if (WRONG_PASSWORD.includes(e.code)) throw new AccountError('The password is wrong.', 'password', e.code);
      if (e.code === 'auth/user-not-found') throw new AccountError('No account uses this username.', 'user', e.code);
      throw friendly(e, 'Couldn’t log in. Try again.');
    }
    cached = null;
    return accountOf(cred.user);
  },

  async signOut() { cached = null; await fb.signOut(auth).catch(() => {}); },

  /** Forgot password: email a link that opens the Log in page to set a new one. */
  async sendPasswordLink(who) {
    const email = await emailFor(who);
    try { await fb.sendPasswordResetEmail(auth, email, { url: root() + 'login/' }); }
    catch (e) { throw friendly(e, 'Couldn’t send the link. Try again.'); }
    return email.replace(/^(.).*(@.*)$/, '$1•••$2');   // shown as "we sent it to g•••@gmail.com"
  },

  /** The link from that email: is it still good? Returns the account's email. */
  async checkPasswordLink(code) {
    try { return await fb.verifyPasswordResetCode(auth, code); }
    catch (e) {
      if (/expired|invalid-action-code/.test(e.code || '')) throw new AccountError('This link has expired or was already used. Ask for a new one with Forgot password.', '', e.code);
      throw friendly(e, 'Couldn’t check the link. Try again.');
    }
  },
  async resetPassword(code, newPassword) {
    try { await fb.confirmPasswordReset(auth, code, newPassword); }
    catch (e) {
      if (/expired|invalid-action-code/.test(e.code || '')) throw new AccountError('This link has expired or was already used. Ask for a new one with Forgot password.', '', e.code);
      if (e.code === 'auth/weak-password') throw new AccountError('Choose a stronger password: at least 8 characters, with a letter and a number.', 'new', e.code);
      throw friendly(e, 'Couldn’t save the password. Try again.');
    }
  },

  /** Forgot username: the email and password prove it's you, then a new username is chosen. */
  async checkForUsernameChange(email, password) {
    if (!String(email).includes('@')) throw new AccountError('Enter the email of your account.', 'user');
    return api.signIn(email, password, false);
  },
  async changeUsername(newUsername) {
    const user = auth.currentUser;
    if (!user) throw new AccountError('Log in first.', '');
    const me = await accountOf(user);
    const u = String(newUsername).trim().toLowerCase();
    if (!USERNAME.test(u)) throw new AccountError('Use 3 to 20 letters, numbers, dots or underscores, starting with a letter.', 'new');
    if (u === me.username) throw new AccountError('That’s already your username.', 'new');
    if (!(await usernameFree(u))) throw new AccountError('This username is taken. Try another one.', 'new', 'taken');
    const batch = fb.writeBatch(db);
    batch.set(ref('usernames', u), { uid: user.uid, email: me.email });
    if (me.username) batch.delete(ref('usernames', me.username));
    batch.set(ref('users', user.uid), { username: u }, { merge: true });
    try {
      if ((await fb.getDoc(ref('portfolios', user.uid))).exists()) batch.set(ref('portfolios', user.uid), { username: u }, { merge: true });
      await batch.commit();
    } catch (e) { throw friendly(e, 'Couldn’t save the username. Try again.'); }
    cached = { ...me, username: u };
    return cached;
  },

  /** The signed-in person's portfolio (null before their first save). */
  async loadMine() {
    const me = await api.current();
    if (!me) throw new AccountError('Log in first.', '');
    try {
      const s = await fb.getDoc(ref('portfolios', me.uid));
      return s.exists() && s.data().profile ? s.data().profile : null;
    } catch (e) { throw friendly(e, 'Couldn’t load your portfolio. Try again.'); }
  },
  async saveMine(profile) {
    const me = await api.current();
    if (!me) throw new AccountError('You’ve been logged out. Log in again to save.', '');
    if (JSON.stringify(profile).length > 900000) throw new AccountError('Your portfolio is too big to save. Use a smaller photo.', '');
    try { await fb.setDoc(ref('portfolios', me.uid), { profile, username: me.username, updatedAt: fb.serverTimestamp() }); }
    catch (e) { throw friendly(e, 'Couldn’t save your portfolio. Try again.'); }
  },

  /** Anyone's portfolio by username (the share link). Null if there is none. */
  async loadPublic(username) {
    const u = String(username || '').trim().toLowerCase();
    if (!USERNAME.test(u)) return null;
    try {
      const s = await fb.getDoc(ref('usernames', u));
      if (!s.exists()) return null;
      const p = await fb.getDoc(ref('portfolios', s.data().uid));
      return p.exists() && p.data().profile ? { profile: p.data().profile, username: u } : null;
    } catch (e) { throw friendly(e, 'Couldn’t load this portfolio. Try again.'); }
  },

  /** A person's share link. */
  linkFor: username => `${root()}?u=${encodeURIComponent(username)}`,
};

window.QAAccounts = api;
export const accountsReady = authReady.then(() => api);
export default api;
