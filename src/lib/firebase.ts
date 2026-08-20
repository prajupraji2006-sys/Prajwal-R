import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
  Firestore
} from 'firebase/firestore';
import firebaseConfigData from '../../firebase-applet-config.json';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  role: 'national_officer' | 'district_magistrate' | 'medical_officer' | 'logistics_lead';
  district?: string;
  assignedPhc?: string;
  lastLogin?: any;
}

export interface CloudEmergencyLog {
  id?: string;
  timestamp: any;
  title: string;
  type: 'surge' | 'stockout' | 'redistribution' | 'outbreak' | 'triage';
  severity: 'critical' | 'warning' | 'info';
  facilityName: string;
  district: string;
  description: string;
  authorEmail?: string;
  resolved?: boolean;
}

export interface CloudPhcNote {
  id?: string;
  phcId: string;
  phcName: string;
  authorName: string;
  authorEmail: string;
  text: string;
  priority: 'urgent' | 'routine' | 'handover';
  createdAt: any;
}

// Initialize Firebase App singleton
const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey,
  authDomain: firebaseConfigData.authDomain,
  projectId: firebaseConfigData.projectId,
  storageBucket: firebaseConfigData.storageBucket,
  messagingSenderId: firebaseConfigData.messagingSenderId,
  appId: firebaseConfigData.appId
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use named database if specified in config, otherwise default
export const db: Firestore = (firebaseConfigData as any).firestoreDatabaseId &&
  (firebaseConfigData as any).firestoreDatabaseId !== '(default)'
  ? getFirestore(app, (firebaseConfigData as any).firestoreDatabaseId)
  : getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Auth Functions
export async function signInWithGoogle(): Promise<UserProfile | null> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const profile = await syncUserProfile(user);
    return profile;
  } catch (error: any) {
    console.error('Google Sign-In Error:', error);
    throw error;
  }
}

export async function signOutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign Out Error:', error);
    throw error;
  }
}

export async function syncUserProfile(user: FirebaseUser): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const snap = await getDoc(userRef);

  if (snap.exists()) {
    const existing = snap.data() as UserProfile;
    await updateDoc(userRef, { lastLogin: serverTimestamp() });
    return { ...existing, lastLogin: new Date() };
  } else {
    const newProfile: UserProfile = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email?.split('@')[0] || 'Health Commander',
      photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.uid}`,
      role: user.email?.includes('district') ? 'district_magistrate' : 'national_officer',
      district: 'Mysuru',
      lastLogin: serverTimestamp()
    };
    await setDoc(userRef, newProfile);
    return newProfile;
  }
}

// Firestore Persistence Helpers: Emergency Logs
export async function addCloudEmergencyLog(log: Omit<CloudEmergencyLog, 'id' | 'timestamp'>) {
  try {
    const col = collection(db, 'emergency_logs');
    const docRef = await addDoc(col, {
      ...log,
      timestamp: serverTimestamp()
    });
    return docRef.id;
  } catch (err) {
    console.error('Failed to write emergency log to Firestore:', err);
    return null;
  }
}

export function subscribeToEmergencyLogs(callback: (logs: CloudEmergencyLog[]) => void) {
  const col = collection(db, 'emergency_logs');
  const q = query(col, orderBy('timestamp', 'desc'), limit(40));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CloudEmergencyLog[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as any)
      }));
      callback(items);
    },
    (err) => {
      console.warn('Firestore emergency logs subscription notice:', err.message);
    }
  );
}

// Firestore Persistence Helpers: PHC Facility Notes
export async function addCloudPhcNote(note: Omit<CloudPhcNote, 'id' | 'createdAt'>) {
  try {
    const col = collection(db, 'phc_notes');
    const docRef = await addDoc(col, {
      ...note,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (err) {
    console.error('Failed to add PHC note to Firestore:', err);
    return null;
  }
}

export function subscribeToPhcNotes(phcId: string, callback: (notes: CloudPhcNote[]) => void) {
  const col = collection(db, 'phc_notes');
  const q = query(col, orderBy('createdAt', 'desc'), limit(30));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CloudPhcNote[] = snapshot.docs
        .map((docSnap) => ({
          id: docSnap.id,
          ...(docSnap.data() as any)
        }))
        .filter((n) => !phcId || n.phcId === phcId);
      callback(items);
    },
    (err) => {
      console.warn('Firestore PHC notes subscription notice:', err.message);
    }
  );
}

// Firestore Persistence Helpers: Custom Redistribution Plans
export async function saveCloudRedistributionPlan(plan: any) {
  try {
    const col = collection(db, 'redistribution_plans');
    const docRef = await addDoc(col, {
      ...plan,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (err) {
    console.error('Failed to save redistribution plan to Firestore:', err);
    return null;
  }
}
