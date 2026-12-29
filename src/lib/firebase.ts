import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail, onAuthStateChanged } from 'firebase/auth';
import { getAnalytics, logEvent, setUserId, setUserProperties } from 'firebase/analytics';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
export const auth = getAuth(app);

let analyticsInstance: any = null;

export function initAuth(onUserChanged?: (user: any) => void) {
  if (onUserChanged) {
    return onAuthStateChanged(auth, (user) => {
      onUserChanged(user);
    });
  }
  return () => {};
}

export async function initAnalytics() {
  if (typeof window === 'undefined') return null;
  if (!analyticsInstance) {
    try {
      analyticsInstance = getAnalytics(app);
    } catch (e) {
      console.warn('Firebase Analytics initialization notice:', e);
    }
  }
  return analyticsInstance;
}

export async function logFirebaseAnalyticsEvent(eventName: string, eventParams?: Record<string, any>) {
  try {
    const analytics = await initAnalytics();
    if (analytics) {
      logEvent(analytics, eventName, eventParams);
    }
    recordLocalAnalyticsEvent(eventName, eventParams);
  } catch (err) {
    recordLocalAnalyticsEvent(eventName, eventParams);
  }
}

const LOCAL_EVENTS_KEY = 'videx_firebase_recent_analytics_events';
function recordLocalAnalyticsEvent(name: string, params?: any) {
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.unshift({
      id: `fa-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      eventName: name,
      name,
      params: params || {},
      timestamp: new Date().toISOString(),
    });
    if (list.length > 100) list.pop();
    localStorage.setItem(LOCAL_EVENTS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent('videx_firebase_analytics_event', { detail: list[0] }));
  } catch {}
}

export function getRecentAnalyticsEvents(): any[] {
  try {
    const raw = localStorage.getItem(LOCAL_EVENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function clearRecentAnalyticsEvents() {
  try {
    localStorage.removeItem(LOCAL_EVENTS_KEY);
    window.dispatchEvent(new CustomEvent('videx_firebase_analytics_updated'));
  } catch {}
}

export function getFirebaseTelemetryInfo() {
  return {
    projectId: firebaseConfig.projectId,
    measurementId: firebaseConfig.measurementId || 'G-RMX1YNE4RG',
    databaseId: firebaseConfig.firestoreDatabaseId || '(default)',
    authDomain: firebaseConfig.authDomain,
  };
}

export function updateFirebaseMeasurementId(newId: string): boolean {
  try {
    localStorage.setItem('videx_custom_ga_measurement_id', newId);
    window.dispatchEvent(new CustomEvent('videx_firebase_config_updated', { detail: { measurementId: newId } }));
    return true;
  } catch {
    return false;
  }
}

export function setFirebaseAnalyticsUser(userId: string, properties?: Record<string, any>) {
  try {
    if (analyticsInstance) {
      setUserId(analyticsInstance, userId);
      if (properties) setUserProperties(analyticsInstance, properties);
    }
  } catch {}
}

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, new GoogleAuthProvider());
  return result.user;
}

export async function signInWithEmail(email: string, pass: string) {
  const result = await signInWithEmailAndPassword(auth, email, pass);
  return result.user;
}

export async function signUpWithEmail(email: string, pass: string, _displayName?: string) {
  const result = await createUserWithEmailAndPassword(auth, email, pass);
  return result.user;
}

export async function signOutUser() {
  return signOut(auth);
}

export async function resetPasswordWithEmail(email: string) {
  return sendPasswordResetEmail(auth, email);
}

export interface FirebaseAnalyticsLogEntry {
  id: string;
  eventName: string;
  name: string;
  params: Record<string, any>;
  timestamp: string;
}

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  READ: 'read',
} as const;

export function handleFirestoreError(error: any, operation: string, path: string) {
  console.error(`Firestore ${operation} error at ${path}:`, error);
  throw error;
}

export default app;
