
'use client';

import React, { createContext, useState, ReactNode, useEffect, useContext } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, onSnapshot, writeBatch, doc, getDocs } from 'firebase/firestore';
import { AuthContext } from '@/contexts/AuthContext';
import type { Notification } from '@/lib/types';

interface NotificationContextType {
  notifications: Notification[];
  hasUnread: boolean;
  markAsRead: () => void;
}

export const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  hasUnread: false,
  markAsRead: () => {},
});

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    let unsubscribe: () => void = () => {};

    if (isAuthenticated && user) {
      // Simplified query to avoid needing a composite index.
      // We will sort the notifications on the client side.
      const notificationsQuery = query(
        collection(db, 'notifications'),
        where('recipientId', '==', user.id)
      );

      unsubscribe = onSnapshot(notificationsQuery, (querySnapshot) => {
        const notificationsData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Notification[];
        
        // Sort notifications by date descending on the client
        notificationsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

        setNotifications(notificationsData);
        setHasUnread(notificationsData.some(n => !n.read));
      });
    } else {
        setNotifications([]);
        setHasUnread(false);
    }

    return () => unsubscribe();
  }, [isAuthenticated, user]);

  const markAsRead = async () => {
    if (!user) return;
  
    const unreadNotificationsQuery = query(
      collection(db, 'notifications'),
      where('recipientId', '==', user.id),
      where('read', '==', false)
    );
  
    const querySnapshot = await getDocs(unreadNotificationsQuery);
    
    if (querySnapshot.empty) return;

    const batch = writeBatch(db);
    querySnapshot.docs.forEach(docSnapshot => {
      batch.update(doc(db, 'notifications', docSnapshot.id), { read: true });
    });
    
    await batch.commit();
    setHasUnread(false);
  };
  

  return (
    <NotificationContext.Provider value={{ notifications, hasUnread, markAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};
