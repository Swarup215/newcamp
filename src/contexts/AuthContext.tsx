
'use client';

import React, { createContext, useState, ReactNode, useEffect } from 'react';
import { db, auth } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, updateDoc, getDoc } from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  onAuthStateChanged,
  signOut,
  type User as FirebaseAuthUser
} from 'firebase/auth';
import type { User } from '@/lib/types';

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null; 
  loading: boolean;
  getUserById: (id: string) => Promise<User | null>;
  login: (username: string, pass: string) => Promise<boolean>;
  logout: () => void;
  register: (rollNumber: string, username: string, pass: string) => Promise<{ success: boolean; message: string }>;
  updateUserAvatar: (avatarUrl: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  loading: true,
  getUserById: async () => null,
  login: async () => false,
  logout: () => {},
  register: async () => ({ success: false, message: 'Registration failed.' }),
  updateUserAvatar: async () => {},
  completeOnboarding: async () => {},
});

const formatEmailForFirebase = (username: string) => `${username.toLowerCase()}@campuspulse.app`;
const parseUsernameFromEmail = (email: string | null) => email ? email.split('@')[0] : '';


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseAuthUser | null) => {
      if (firebaseUser) {
        const userRef = doc(db, "users", firebaseUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          const appUser: User = {
            id: firebaseUser.uid,
            name: userData.username,
            rollNumber: userData.rollNumber,
            avatar: userData.avatar || 'https://placehold.co/100x100.png',
            xp: userData.xp || 0,
            badges: userData.badges || [],
            hasCompletedOnboarding: userData.hasCompletedOnboarding || false,
          };
          setUser(appUser);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getUserById = async (id: string): Promise<User | null> => {
    try {
      const userRef = doc(db, "users", id);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data();
        return {
          id: userSnap.id,
          name: userData.username,
          rollNumber: userData.rollNumber,
          avatar: userData.avatar || 'https://placehold.co/100x100.png',
          xp: userData.xp || 0,
          badges: userData.badges || [],
          hasCompletedOnboarding: userData.hasCompletedOnboarding || false,
        };
      }
      return null;
    } catch (error) {
      console.error("Error fetching user by ID:", error);
      return null;
    }
  };


  const login = async (username: string, pass: string): Promise<boolean> => {
    try {
        const email = formatEmailForFirebase(username);
        await signInWithEmailAndPassword(auth, email, pass);
        return true;
    } catch (error: any) {
        return false;
    }
  };

  const logout = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Error signing out: ", error);
    }
  };

  const register = async (rollNumber: string, username: string, password: string) => {
    // Check if roll number is allowed
    const rollQuery = query(collection(db, "users"), where("rollNumber", "==", rollNumber));
    const rollSnapshot = await getDocs(rollQuery);
    if (!rollSnapshot.empty) {
        return { success: false, message: 'This roll number has already been registered.' };
    }
    
    // Check if username is already taken
    const usernameQuery = query(collection(db, "users"), where("username", "==", username));
    const usernameSnapshot = await getDocs(usernameQuery);
    if (!usernameSnapshot.empty) {
        return { success: false, message: 'This username is already taken. Please choose another.' };
    }

    const email = formatEmailForFirebase(username);
    
    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const firebaseUser = userCredential.user;

        await setDoc(doc(db, "users", firebaseUser.uid), {
            rollNumber,
            username,
            createdAt: new Date().toISOString(),
            avatar: `https://placehold.co/100x100.png?text=${username.charAt(0)}`,
            xp: 0,
            badges: [],
            hasCompletedOnboarding: false,
        });

        return { 
            success: true, 
            message: 'Registration successful!', 
        };
    } catch (error: any) {
        console.error("Error during registration:", error);
        if (error.code === 'auth/email-already-in-use') {
            return { success: false, message: 'This username is already taken. Please choose another.' };
        }
        return { success: false, message: 'An unknown error occurred during registration. Please try again.' };
    }
  };

  const updateUserAvatar = async (avatarUrl: string) => {
    if (auth.currentUser && user) {
        const userRef = doc(db, "users", auth.currentUser.uid);
        try {
            await updateDoc(userRef, {
                avatar: avatarUrl
            });
            // Directly update the user state to ensure UI consistency.
            setUser(prevUser => {
                if (!prevUser) return null;
                const updatedUser = { ...prevUser, avatar: avatarUrl };
                return updatedUser;
            });
        }
         catch (error)
         {
            console.error("Error updating avatar in Firestore:", error);
            throw error;
        }
    } else {
        throw new Error("No authenticated user found to update avatar.");
    }
  };

  const completeOnboarding = async () => {
    if (auth.currentUser && user) {
      const userRef = doc(db, "users", auth.currentUser.uid);
      try {
        await updateDoc(userRef, {
          hasCompletedOnboarding: true,
        });
        setUser(prevUser => {
            if (!prevUser) return null;
            const updatedUser = { ...prevUser, hasCompletedOnboarding: true };
            return updatedUser;
        });
      } catch (error) {
        console.error("Error completing onboarding:", error);
        throw error;
      }
    } else {
      throw new Error("No authenticated user found to complete onboarding.");
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, loading, getUserById, login, logout, register, updateUserAvatar, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
};
