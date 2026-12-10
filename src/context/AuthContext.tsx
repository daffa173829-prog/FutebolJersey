import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { syncUserProfileOnAuth } from '../services/userService';
import { UserProfile } from '../types';

interface AuthContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<boolean>;
  loginWithEmail: (email: string, password: string) => Promise<boolean>;
  registerWithEmail: (namaLengkap: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function translateFirebaseAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Login Google dibatalkan sebelum selesai.';
    case 'auth/popup-blocked':
      return 'Popup login diblokir browser. Izinkan popup untuk situs ini lalu coba lagi.';
    case 'auth/operation-not-allowed':
      return 'Login Email/Kata Sandi belum diaktifkan di Firebase Console (Authentication > Sign-in method). Anda tetap dapat langsung masuk menggunakan tombol Masuk dengan Google.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi tidak sesuai.';
    case 'auth/email-already-in-use':
      return 'Email ini sudah terdaftar. Silakan masuk dengan akun Anda.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan gagal. Silakan tunggu beberapa saat.';
    default:
      return error instanceof Error ? error.message : 'Terjadi kesalahan autentikasi.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserProfile = useCallback(async (user: User, overrideName?: string) => {
    try {
      const synced = await syncUserProfileOnAuth(user, overrideName);
      setProfile(synced.profile);
      setIsAdmin(synced.isAdmin);
    } catch (error) {
      console.error('Gagal menyinkronkan profil pengguna:', error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadUserProfile(user);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadUserProfile]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const loginWithGoogle = useCallback(async (): Promise<boolean> => {
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await loadUserProfile(result.user);
      return true;
    } catch (error) {
      setAuthError(translateFirebaseAuthError(error));
      return false;
    }
  }, [loadUserProfile]);

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const result = await signInWithEmailAndPassword(auth, email.trim(), password);
        await loadUserProfile(result.user);
        return true;
      } catch (error) {
        setAuthError(translateFirebaseAuthError(error));
        return false;
      }
    },
    [loadUserProfile],
  );

  const registerWithEmail = useCallback(
    async (namaLengkap: string, email: string, password: string): Promise<boolean> => {
      setAuthError(null);
      try {
        const result = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(result.user, { displayName: namaLengkap.trim() });
        await loadUserProfile(result.user, namaLengkap.trim());
        return true;
      } catch (error) {
        setAuthError(translateFirebaseAuthError(error));
        return false;
      }
    },
    [loadUserProfile],
  );

  const logout = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
    setProfile(null);
    setIsAdmin(false);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await loadUserProfile(auth.currentUser);
    }
  }, [loadUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        authReady,
        firebaseUser,
        profile,
        isAdmin,
        authError,
        clearAuthError,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}
