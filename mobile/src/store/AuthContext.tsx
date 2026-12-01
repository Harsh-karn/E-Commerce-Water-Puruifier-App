import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../services/firebase';
import { UserProfile, UserRole, SavedAddress } from '../types/models';
import { REFERRAL_BONUS_AMOUNT } from '../constants/catalog';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'customer' | 'dealer';
  businessName?: string;
  gstNumber?: string;
  referralCodeInput?: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  isLiveFirebase: boolean;
  isApprovedDealer: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
  demoSignIn: (role: 'customer' | 'dealer') => Promise<void>;
  saveAddress: (addr: SavedAddress) => Promise<void>;
  consumeReferralCredit: (amount: number) => Promise<void>;
}

const DEMO_STORAGE_KEY = 'califnco_demo_user';

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isLiveFirebase: isFirebaseConfigured,
  isApprovedDealer: false,
  signIn: async () => {},
  register: async () => {},
  signOut: async () => {},
  demoSignIn: async () => {},
  saveAddress: async () => {},
  consumeReferralCredit: async () => {},
});

function generateReferralCode(name: string): string {
  const clean = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4) || 'AQUA';
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${clean}${rand}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) {
      AsyncStorage.getItem(DEMO_STORAGE_KEY)
        .then((raw) => {
          if (raw) setUser(JSON.parse(raw));
        })
        .finally(() => setLoading(false));
      return;
    }

    let unsubProfile: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, (fbUser) => {
      if (unsubProfile) {
        unsubProfile();
        unsubProfile = null;
      }

      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const userRef = doc(db!, 'users', fbUser.uid);
      unsubProfile = onSnapshot(
        userRef,
        (snap) => {
          if (snap.exists()) {
            setUser({ uid: fbUser.uid, ...(snap.data() as Omit<UserProfile, 'uid'>) });
          } else {
            // Fallback profile if user doc wasn't created yet
            setUser({
              uid: fbUser.uid,
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Califnco User',
              email: fbUser.email || '',
              phone: '',
              role: 'customer',
              referralCode: generateReferralCode(fbUser.email || 'USER'),
              walletCredits: 0,
              addresses: [],
              createdAt: new Date().toISOString(),
            });
          }
          setLoading(false);
        },
        () => {
          setLoading(false);
        }
      );
    });

    return () => {
      unsubAuth();
      if (unsubProfile) unsubProfile();
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured in .env yet. Use Demo Mode or add Firebase keys.');
    }
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const register = async (payload: RegisterPayload) => {
    if (!isFirebaseConfigured || !auth || !db) {
      throw new Error('Firebase is not configured in .env yet. Use Demo Mode or add Firebase keys.');
    }

    const cred = await createUserWithEmailAndPassword(
      auth,
      payload.email.trim(),
      payload.password
    );
    const uid = cred.user.uid;
    const now = new Date().toISOString();

    let startingCredits = 0;
    let validReferrer = '';

    const codeInput = payload.referralCodeInput?.trim().toUpperCase();
    if (codeInput) {
      try {
        const q = query(collection(db, 'users'), where('referralCode', '==', codeInput));
        const snap = await getDocs(q);
        if (!snap.empty) {
          validReferrer = codeInput;
          startingCredits = REFERRAL_BONUS_AMOUNT;
          const refDoc = snap.docs[0];
          const prevCredits = Number(refDoc.data().walletCredits || 0);
          await updateDoc(refDoc.ref, {
            walletCredits: prevCredits + REFERRAL_BONUS_AMOUNT,
          });
        }
      } catch {
        // Ignore referral lookup errors during registration
      }
    }

    const profile: Omit<UserProfile, 'uid'> = {
      name: payload.name.trim(),
      email: payload.email.trim().toLowerCase(),
      phone: payload.phone.trim(),
      role: payload.role as UserRole,
      ...(payload.role === 'dealer'
        ? {
            dealerStatus: 'pending',
            businessName: payload.businessName?.trim() || '',
            gstNumber: payload.gstNumber?.trim() || '',
          }
        : {}),
      referralCode: generateReferralCode(payload.name),
      ...(validReferrer ? { referredBy: validReferrer } : {}),
      walletCredits: startingCredits,
      addresses: [],
      createdAt: now,
      updatedAt: now,
    };

    await setDoc(doc(db, 'users', uid), profile);
  };

  const demoSignIn = async (role: 'customer' | 'dealer') => {
    const demoUser: UserProfile = {
      uid: `demo-${role}-001`,
      name: role === 'dealer' ? 'AquaTech Distributors' : 'Aarav Sharma',
      email: role === 'dealer' ? 'dealer@califnco.demo' : 'customer@califnco.demo',
      phone: '+91 9876543210',
      role,
      dealerStatus: role === 'dealer' ? 'approved' : undefined,
      businessName: role === 'dealer' ? 'AquaTech Wholesale Hub' : undefined,
      gstNumber: role === 'dealer' ? '27AABCU9603R1ZM' : undefined,
      referralCode: role === 'dealer' ? 'DEAL500' : 'AARA500',
      walletCredits: 500,
      addresses: [
        {
          id: 'addr-1',
          label: 'Home',
          formattedAddress: '402, Marine Towers, Andheri West, Mumbai 400053',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400053',
          lat: 19.1364,
          lng: 72.8296,
        },
      ],
      createdAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const signOut = async () => {
    if (isFirebaseConfigured && auth) {
      await firebaseSignOut(auth);
    }
    await AsyncStorage.removeItem(DEMO_STORAGE_KEY);
    setUser(null);
  };

  const saveAddress = async (addr: SavedAddress) => {
    if (!user) return;
    const nextAddresses = [addr, ...user.addresses.filter((a) => a.id !== addr.id)].slice(0, 5);
    const updated = { ...user, addresses: nextAddresses, updatedAt: new Date().toISOString() };
    setUser(updated);

    if (isFirebaseConfigured && db && !user.uid.startsWith('demo-')) {
      await updateDoc(doc(db, 'users', user.uid), {
        addresses: nextAddresses,
        updatedAt: updated.updatedAt,
      });
    } else {
      await AsyncStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const consumeReferralCredit = async (amount: number) => {
    if (!user || amount <= 0) return;
    const nextCredits = Math.max(0, (user.walletCredits || 0) - amount);
    const updated = { ...user, walletCredits: nextCredits, updatedAt: new Date().toISOString() };
    setUser(updated);

    if (isFirebaseConfigured && db && !user.uid.startsWith('demo-')) {
      await updateDoc(doc(db, 'users', user.uid), {
        walletCredits: nextCredits,
        updatedAt: updated.updatedAt,
      });
    } else {
      await AsyncStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const isApprovedDealer =
    user?.role === 'dealer' && user?.dealerStatus === 'approved';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isLiveFirebase: isFirebaseConfigured,
        isApprovedDealer,
        signIn,
        register,
        signOut,
        demoSignIn,
        saveAddress,
        consumeReferralCredit,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
