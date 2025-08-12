import type { User, Post, Poll, Compliment, NavItem, Notification } from '@/lib/types';
import { Home, LayoutDashboard, User as UserIcon, Heart, Send } from 'lucide-react';

export const users: User[] = [];

export const posts: Post[] = [];

export const polls: Poll[] = [];

export const compliments: Compliment[] = [];

export const navItems: NavItem[] = [
  { title: 'Home', href: '/', icon: Home },
  { title: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { title: 'Profile', href: '/profile', icon: UserIcon },
  { title: 'Compliment Wall', href: '/compliments', icon: Heart },
];

export const notifications: Notification[] = [];
