import { initializeApp, getApps } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { getFirestore, doc, getDocFromCache, getDocFromServer } from 'firebase/firestore';
import { getAnalytics, isSupported, logEvent, setUserProperties, type Analytics } from 'firebase/analytics';
import firebaseConfig from '../../firebase-applet-config.json';

export const isFirebaseConfigured = Boolean(firebaseConfig && firebaseConfig.projectId);

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || (firebaseConfig as any).databaseId);
export const auth = getAuth(app);
export let analytics: Analytics | null = null;

export interface FirebaseAnalyticsLogEntry {
  id: string;
  eventName: string;
  params?: Record<string, any>;
  timestamp: string;
  status: 'logged' | 'simulated';
}

const recentAnalyticsEvents: FirebaseAnalyticsLogEntry[] = [];

export const getFirebaseTelemetryInfo = () => ({
  projectId: firebaseConfig.projectId || '',
  appId: firebaseConfig.appId || '',
  measurementId: firebaseConfig.measurementId || '',
  authDomain: firebaseConfig.authDomain || '',
  isInitialized: isFirebaseConfigured,
});

export const getRecentAnalyticsEvents = () => [...recentAnalyticsEvents];
export const clearRecentAnalyticsEvents = () => { recentAnalyticsEvents.length = 0; };

export const logFirebaseAnalyticsEvent = async (eventName: string, params?: Record<string, any>) => {
  if (!analytics) return;
  try {
    logEvent(analytics, eventName, params);
    recentAnalyticsEvents.unshift({
      id: `ev-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      eventName,
      params,
      timestamp: new Date().toLocaleTimeString(),
      status: 'logged',
    });
    if (recentAnalyticsEvents.length > 50) recentAnalyticsEvents.pop();
  } catch (e) {
    console.error('Analytics event error:', e);
  }
};

export const setFirebaseAnalyticsUser = async (userId: string, properties?: Record<string, any>) => {
  if (!analytics) return;
  try {
    if (properties) setUserProperties(analytics, properties);
    logEvent(analytics, 'set_user_id', { user_id: userId });
  } catch (e) {
    console.error('Set user error:', e);
  }
};

export const setFirebaseUserProps = async (properties: Record<string, any>) => {
  if (!analytics) return;
  try {
    setUserProperties(analytics, properties);
  } catch (e) {
    console.error('Set user props error:', e);
  }
};

export const updateMeasurementId = async (_newId: string) => false;
export const updateFirebaseMeasurementId = updateMeasurementId;
export const initAnalytics = async (): Promise<Analytics | null> => {
  if (analytics) return analytics;
  if (typeof window === 'undefined' || !firebaseConfig.measurementId) {
    return null;
  }
  try {
    const supported = await isSupported();
    if (!supported) return null;
    analytics = getAnalytics(app);
    return analytics;
  } catch {
    return null;
  }
};

export async function testConnection(): Promise<boolean> {
  try {
    if (!db) return false;
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (e: any) {
    // If permission denied or document missing, connection to server is still established successfully
    if (e?.code === 'permission-denied' || e?.code === 'not-found' || e?.message?.includes('permission')) {
      return true;
    }
    console.warn('Firestore testConnection warning:', e);
    return false;
  }
}

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error: any) {
    console.error('Google Sign-In error:', error);
    throw error;
  }
};

export const signUpWithEmail = async (email: string, password: string, displayName?: string) => {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName && result.user) {
      await updateProfile(result.user, { displayName });
    }
    return result.user;
  } catch (error: any) {
    console.error('Sign-Up error:', error);
    throw error;
  }
};

export const signInWithEmail = async (email: string, password: string) => {
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return result.user;
  } catch (error: any) {
    console.error('Sign-In error:', error);
    throw error;
  }
};

export const resetPasswordWithEmail = async (email: string) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return true;
  } catch (error: any) {
    console.error('Password reset error:', error);
    throw error;
  }
};

export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error('Sign-Out error:', error);
    throw error;
  }
};

export const initAuth = (onUserChange?: (user: any | null) => void) => {
  return onAuthStateChanged(auth, (user) => {
    if (onUserChange) onUserChange(user);
  });
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | null;
    email: string | null;
    emailVerified: boolean;
    role: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errMessage = error instanceof Error ? error.message : String(error);
  const authInfo = {
    userId: auth.currentUser?.uid || null,
    email: auth.currentUser?.email || null,
    emailVerified: auth.currentUser?.emailVerified || false,
    role: null,
  };

  const errorInfo: FirestoreErrorInfo = {
    error: errMessage,
    operationType,
    path,
    authInfo,
  };

  console.error('Firestore Operation Failed:', errorInfo);
  const enhancedError = new Error(`Firestore Error (${operationType} at ${path || 'unknown'}): ${errMessage}`);
  (enhancedError as any).code = (error as any)?.code;
  (enhancedError as any).details = errorInfo;
  throw enhancedError;
}
