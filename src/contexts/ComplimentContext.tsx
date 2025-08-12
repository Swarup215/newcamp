
'use client';

import React, { createContext, useState, ReactNode, useEffect, useContext } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, getDocs, where, Timestamp, onSnapshot } from 'firebase/firestore';
import { AuthContext } from '@/contexts/AuthContext';
import type { Compliment } from '@/lib/types';
import { subHours, formatDistanceToNow } from 'date-fns';

interface ComplimentContextType {
  compliments: Compliment[];
  addCompliment: (message: string) => Promise<void>;
  canSendCompliment: boolean;
  timeToNextCompliment: string;
  getSentCompliments: () => Compliment[];
}

export const ComplimentContext = createContext<ComplimentContextType>({
  compliments: [],
  addCompliment: async () => {},
  canSendCompliment: false,
  timeToNextCompliment: '',
  getSentCompliments: () => [],
});

export const ComplimentProvider = ({ children }: { children: ReactNode }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [compliments, setCompliments] = useState<Compliment[]>([]);
  const [lastComplimentTimestamp, setLastComplimentTimestamp] = useState<Date | null>(null);
  
  const fetchLastUserComplimentTime = async () => {
    if (!user) return;
    const q = query(
      collection(db, 'compliments'), 
      where('senderId', '==', user.id), 
      orderBy('createdAt', 'desc')
    );
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const lastCompliment = snapshot.docs[0].data();
      setLastComplimentTimestamp((lastCompliment.createdAt as Timestamp).toDate());
    } else {
      setLastComplimentTimestamp(null);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setCompliments([]);
      setLastComplimentTimestamp(null);
      return;
    }

    // Subscribe to compliments from the last 24 hours
    const since = subHours(new Date(), 24);
    const complimentsQuery = query(
      collection(db, 'compliments'),
      where('createdAt', '>=', Timestamp.fromDate(since)),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(complimentsQuery, (snapshot) => {
      const items: Compliment[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data() as any;
        const createdAtDate = data.createdAt instanceof Timestamp
          ? data.createdAt.toDate()
          : new Date(data.createdAt);

        return {
          id: docSnap.id,
          message: data.message,
          senderId: data.senderId,
          createdAt: createdAtDate.toISOString(),
        };
      });
      setCompliments(items);
    });

    // Fetch last sent time for rate limiting
    fetchLastUserComplimentTime();

    return () => unsubscribe();
  }, [isAuthenticated, user?.id]);

  const addCompliment = async (message: string) => {
    if (!user) throw new Error("User not authenticated.");

    const newCompliment = {
      message,
      createdAt: new Date(),
      senderId: user.id,
    };

    await addDoc(collection(db, 'compliments'), newCompliment);
    await fetchLastUserComplimentTime();
  };

  const getSentCompliments = () => {
    if (!user) return [];
    return compliments.filter(c => c.senderId === user.id);
  };

  const canSendCompliment = !lastComplimentTimestamp || lastComplimentTimestamp < subHours(new Date(), 24);
  
  let timeToNextCompliment = '';
  if (lastComplimentTimestamp && !canSendCompliment) {
    const nextComplimentTime = new Date(lastComplimentTimestamp.getTime() + 24 * 60 * 60 * 1000);
    const now = new Date();
    
    const diff = nextComplimentTime.getTime() - now.getTime();
    if (diff > 0) {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        timeToNextCompliment = `in ${hours}h ${minutes}m`;
    }
  }

  return (
    <ComplimentContext.Provider value={{ compliments, addCompliment, canSendCompliment, timeToNextCompliment, getSentCompliments }}>
      {children}
    </ComplimentContext.Provider>
  );
};
