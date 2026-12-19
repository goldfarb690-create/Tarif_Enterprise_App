import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  EmailAuthProvider,
  User,
  createUserWithEmailAndPassword,
  linkWithCredential,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { apiFetch } from '../lib/api';
import { AppUser } from '../types/erp';

export interface RegisterPayload {
  name: string;
  phone: string;
  email: string;
  address?: string;
  password: string;
}

interface AuthContextValue {
  firebaseUser: User | null;
  dbUser: AppUser | null;
  loading: boolean;
  authError: string | null;
  hasPasswordProvider: boolean;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<boolean>;
  registerWithEmail: (payload: RegisterPayload) => Promise<boolean>;
  setAccountPassword: (password: string) => Promise<void>;
  changeAccountPassword: (newPassword: string) => Promise<void>;
  updateDisplayName: (name: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। অনুগ্রহ করে আবার চেষ্টা করুন।';
    case 'auth/email-already-in-use':
      return 'এই ইমেইল ঠিকানা দিয়ে ইতিমধ্যেই একটি অ্যাকাউন্ট খোলা আছে।';
    case 'auth/weak-password':
      return 'পাসওয়ার্ডটি কমপক্ষে ৬ অক্ষরের হতে হবে।';
    case 'auth/invalid-email':
      return 'সঠিক ইমেইল ঠিকানা লিখুন।';
    case 'auth/popup-closed-by-user':
      return 'Google সাইন-ইন উইন্ডোটি বন্ধ করা হয়েছে।';
    case 'auth/unauthorized-domain':
      return `এই ডোমেইনটি (${window.location.hostname}) Firebase Authorized domains তালিকায় যুক্ত করা নেই। Firebase Console → Authentication → Settings → Authorized domains-এ এটি যোগ করুন।`;
    case 'auth/operation-not-allowed':
      return 'Firebase-এ Email/Password লগইন চালু করা হয়নি। Console থেকে এটি চালু করুন অথবা Google দিয়ে লগইন করুন।';
    case 'auth/too-many-requests':
      return 'অনেকবার ভুল চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
    case 'auth/requires-recent-login':
      return 'নিরাপত্তার কারণে পাসওয়ার্ড পরিবর্তন/সেট করতে একবার লগআউট করে আবার লগইন করুন।';
    case 'auth/provider-already-linked':
      return 'এই অ্যাকাউন্টে ইতিমধ্যেই পাসওয়ার্ড সেট করা আছে।';
    case 'auth/credential-already-in-use':
      return 'এই ইমেইলটি অন্য একটি অ্যাকাউন্টের সাথে যুক্ত আছে।';
    default:
      return err instanceof Error ? err.message : 'Authentication failed.';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [dbUser, setDbUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [hasPasswordProvider, setHasPasswordProvider] = useState(false);

  const syncProviderFlags = useCallback((user: User | null) => {
    const linked = Boolean(
      user?.providerData?.some((p) => p.providerId === 'password')
    );
    setHasPasswordProvider(linked);
  }, []);

  const syncProfile = useCallback(async (user: User | null) => {
    if (!user) {
      setDbUser(null);
      setLoading(false);
      return;
    }
    try {
      setAuthError(null);
      const res = await apiFetch<{ user: AppUser }>('/api/me');
      setDbUser(res.user);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Failed to verify account.'
      );
      setDbUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      syncProviderFlags(user);
      if (user) {
        setLoading(true);
        syncProfile(user);
      } else {
        setDbUser(null);
        setLoading(false);
      }
    });
    return () => unsub();
  }, [syncProfile, syncProviderFlags]);

  const clearAuthError = () => setAuthError(null);

  const signInWithGoogle = async (): Promise<boolean> => {
    try {
      setAuthError(null);
      const cred = await signInWithPopup(auth, googleAuthProvider);
      await syncProfile(cred.user);
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    }
  };

  const signInWithEmail = async (
    email: string,
    password: string
  ): Promise<boolean> => {
    try {
      setAuthError(null);
      const cred = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      await syncProfile(cred.user);
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    }
  };

  const registerWithEmail = async ({
    name,
    email,
    password,
  }: RegisterPayload): Promise<boolean> => {
    try {
      setAuthError(null);
      const cred = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      if (name.trim()) {
        await updateProfile(cred.user, { displayName: name.trim() });
      }
      await cred.user.getIdToken(true);
      await syncProfile(cred.user);
      sendEmailVerification(cred.user).catch(() => {
        // Non-blocking verification email dispatch
      });
      return true;
    } catch (err) {
      setAuthError(formatAuthError(err));
      return false;
    }
  };

  const setAccountPassword = async (password: string) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error('লগইন করা অ্যাকাউন্টে ইমেইল পাওয়া যায়নি।');
    }
    try {
      const credential = EmailAuthProvider.credential(user.email, password);
      await linkWithCredential(user, credential);
      await user.reload();
      setFirebaseUser(auth.currentUser);
      syncProviderFlags(auth.currentUser);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const changeAccountPassword = async (newPassword: string) => {
    const user = auth.currentUser;
    if (!user) {
      throw new Error('দয়া করে আগে লগইন করুন।');
    }
    try {
      await updatePassword(user, newPassword);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const updateDisplayName = async (name: string) => {
    const trimmed = name.trim();
    if (!trimmed) {
      throw new Error('নাম খালি রাখা যাবে না।');
    }
    const res = await apiFetch<{ user: AppUser }>('/api/me', {
      method: 'PUT',
      body: JSON.stringify({ name: trimmed }),
    });
    setDbUser(res.user);
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: trimmed }).catch(
        () => {
          // Non-fatal if Firebase displayName update fails
        }
      );
      setFirebaseUser(auth.currentUser);
    }
  };

  const resendVerificationEmail = async () => {
    const user = auth.currentUser;
    if (!user) throw new Error('দয়া করে আগে লগইন করুন।');
    try {
      await sendEmailVerification(user);
    } catch (err) {
      throw new Error(formatAuthError(err));
    }
  };

  const logout = async () => {
    await signOut(auth);
    setDbUser(null);
    setHasPasswordProvider(false);
    setAuthError(null);
  };

  const refreshProfile = async () => {
    await syncProfile(auth.currentUser);
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        dbUser,
        loading,
        authError,
        hasPasswordProvider,
        clearAuthError,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        setAccountPassword,
        changeAccountPassword,
        updateDisplayName,
        resendVerificationEmail,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
