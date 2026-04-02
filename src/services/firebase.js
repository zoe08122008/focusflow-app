/*
 * Firebase configuration
 * Replace the firebaseConfig values with your own from Firebase Console.
 * Features used: Auth, Firestore, Storage, Cloud Messaging
 */

// To enable Firebase:
// 1. npm install firebase
// 2. Create a project at https://console.firebase.google.com
// 3. Replace the config below with your project config

const firebaseConfig = {
  apiKey:            process.env.REACT_APP_FIREBASE_API_KEY            || 'YOUR_API_KEY',
  authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN        || 'YOUR_AUTH_DOMAIN',
  projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID         || 'YOUR_PROJECT_ID',
  storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET     || 'YOUR_STORAGE_BUCKET',
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID|| 'YOUR_SENDER_ID',
  appId:             process.env.REACT_APP_FIREBASE_APP_ID             || 'YOUR_APP_ID',
  measurementId:     process.env.REACT_APP_FIREBASE_MEASUREMENT_ID     || 'YOUR_MEASUREMENT_ID',
};

// ── Mock implementations (works without Firebase installed) ──
// Once you install Firebase, uncomment the real implementations below.

let _db = null;
let _auth = null;
let _storage = null;

export async function initFirebase() {
  try {
    const { initializeApp } = await import('firebase/app');
    const { getFirestore }   = await import('firebase/firestore');
    const { getAuth }        = await import('firebase/auth');
    const { getStorage }     = await import('firebase/storage');
    const app  = initializeApp(firebaseConfig);
    _db        = getFirestore(app);
    _auth      = getAuth(app);
    _storage   = getStorage(app);
    return { db: _db, auth: _auth, storage: _storage };
  } catch (e) {
    console.warn('Firebase not available, using local storage fallback:', e.message);
    return null;
  }
}

// ── User auth helpers ──
export async function signInAnonymouslyUser() {
  if (!_auth) return null;
  try {
    const { signInAnonymously } = await import('firebase/auth');
    const result = await signInAnonymously(_auth);
    return result.user;
  } catch (e) {
    console.error('Auth error:', e);
    return null;
  }
}

export async function signInWithGoogle() {
  if (!_auth) return null;
  try {
    const { GoogleAuthProvider, signInWithPopup } = await import('firebase/auth');
    const provider = new GoogleAuthProvider();
    const result   = await signInWithPopup(_auth, provider);
    return result.user;
  } catch (e) {
    console.error('Google auth error:', e);
    return null;
  }
}

// ── Firestore helpers ──
export async function saveUserProfile(uid, data) {
  if (!_db) {
    localStorage.setItem('ff_profile_' + uid, JSON.stringify(data));
    return;
  }
  try {
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(_db, 'users', uid), data, { merge: true });
  } catch (e) {
    console.error('Firestore write error:', e);
  }
}

export async function saveFocusEntry(uid, entry) {
  if (!_db) {
    const key = 'ff_focus_' + uid;
    const existing = JSON.parse(localStorage.getItem(key) || '[]');
    const filtered = existing.filter(e => e.date !== entry.date);
    localStorage.setItem(key, JSON.stringify([...filtered, entry]));
    return;
  }
  try {
    const { doc, setDoc } = await import('firebase/firestore');
    await setDoc(doc(_db, 'users', uid, 'focus', entry.date), entry);
  } catch (e) {
    console.error('Firestore write error:', e);
  }
}

export async function getFocusHistory(uid) {
  if (!_db) {
    return JSON.parse(localStorage.getItem('ff_focus_' + uid) || '[]');
  }
  try {
    const { collection, getDocs, orderBy, query } = await import('firebase/firestore');
    const q    = query(collection(_db, 'users', uid, 'focus'), orderBy('date', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data());
  } catch (e) {
    console.error('Firestore read error:', e);
    return [];
  }
}

// ── Push notifications (Firebase Cloud Messaging) ──
export async function requestNotificationPermission() {
  if (!('Notification' in window)) return false;
  const permission = await Notification.requestPermission();
  return permission === 'granted';
}

export function scheduleLocalReminder(title, body, delayMs) {
  if (!('Notification' in window)) return;
  Notification.requestPermission().then(perm => {
    if (perm === 'granted') {
      setTimeout(() => new Notification(title, { body, icon: '/logo192.png' }), delayMs);
    }
  });
}

export default { initFirebase, signInAnonymouslyUser, signInWithGoogle, saveUserProfile, saveFocusEntry };
