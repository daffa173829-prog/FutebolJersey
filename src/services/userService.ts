import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { BOOTSTRAP_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from '../firebase/config';
import { UserProfile, UserRole } from '../types';

const USERS_COLLECTION = 'users';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function mapUserProfile(uid: string, data: Record<string, unknown>): UserProfile {
  return {
    uid: typeof data.uid === 'string' ? data.uid : uid,
    namaLengkap: String(data.namaLengkap ?? ''),
    email: String(data.email ?? ''),
    nomorTelepon: String(data.nomorTelepon ?? ''),
    alamat: String(data.alamat ?? ''),
    kota: String(data.kota ?? ''),
    kodePos: String(data.kodePos ?? ''),
    role: data.role === 'admin' ? 'admin' : 'user',
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export async function checkIsAdminRecord(user: User): Promise<boolean> {
  if (
    user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase() &&
    user.emailVerified
  ) {
    return true;
  }
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function syncUserProfileOnAuth(
  user: User,
  overrideNamaLengkap?: string,
): Promise<{ profile: UserProfile; isAdmin: boolean }> {
  const userRef = doc(db, USERS_COLLECTION, user.uid);
  const isAdmin = await checkIsAdminRecord(user);
  const targetRole: UserRole = isAdmin ? 'admin' : 'user';

  let existingSnap;
  try {
    existingSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `${USERS_COLLECTION}/${user.uid}`);
  }

  if (existingSnap.exists()) {
    const existing = mapUserProfile(user.uid, existingSnap.data() as Record<string, unknown>);
    return {
      profile: {
        ...existing,
        role: isAdmin ? 'admin' : existing.role,
      },
      isAdmin: isAdmin || existing.role === 'admin',
    };
  }

  const fallbackName =
    overrideNamaLengkap?.trim() ||
    user.displayName?.trim() ||
    user.email?.split('@')[0] ||
    'Pelanggan FutebolJersey';

  const safeName = fallbackName.length >= 2 ? fallbackName.slice(0, 120) : 'Pelanggan';
  const email = (user.email ?? 'pengguna@futeboljersey.id').slice(0, 180);

  try {
    await setDoc(userRef, {
      uid: user.uid,
      namaLengkap: safeName,
      email,
      nomorTelepon: '',
      alamat: '',
      kota: '',
      kodePos: '',
      role: targetRole,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${USERS_COLLECTION}/${user.uid}`);
  }

  const nowIso = new Date().toISOString();
  return {
    profile: {
      uid: user.uid,
      namaLengkap: safeName,
      email,
      nomorTelepon: '',
      alamat: '',
      kota: '',
      kodePos: '',
      role: targetRole,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    isAdmin,
  };
}

export async function updateUserProfile(
  uid: string,
  updates: {
    namaLengkap: string;
    nomorTelepon: string;
    alamat: string;
    kota: string;
    kodePos: string;
  },
): Promise<void> {
  const userRef = doc(db, USERS_COLLECTION, uid);
  try {
    await updateDoc(userRef, {
      namaLengkap: updates.namaLengkap.trim(),
      nomorTelepon: updates.nomorTelepon.trim(),
      alamat: updates.alamat.trim(),
      kota: updates.kota.trim(),
      kodePos: updates.kodePos.trim(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${USERS_COLLECTION}/${uid}`);
  }
}

export async function fetchAllUsersForAdmin(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, USERS_COLLECTION), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapUserProfile(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, USERS_COLLECTION);
  }
}
