
import type { LucideIcon } from 'lucide-react';

export interface User {
  id: string;
  name: string;
  rollNumber: string;
  avatar: string;
  xp: number;
  badges: BadgeType[];
  hasCompletedOnboarding: boolean;
}

export type BadgeIcon = 'award' | 'star' | 'badge';

export interface BadgeType {
  name: string;
  icon: BadgeIcon;
}

export interface Post {
  id:string;
  user: User;
  createdAt: string;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video';
  'data-ai-hint'?: string;
  likes: string[] | number; // Array of user IDs, but can be number for display
  likedByUser: boolean;
  comments: Comment[];
  tags: string[];
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
  voters?: string[];
}

export interface Poll {
  id: string;
  user: User;
  createdAt: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  votedOptionId?: string | null;
}

export interface Comment {
  id: string;
  user: User;
  createdAt: string;
  text: string;
}

export interface Compliment {
  id: string;
  message: string;
  createdAt: string;
  senderId?: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  label?: string;
}

export interface Notification {
    id: string;
    recipientId: string;
    senderId: string;
    user: User; // The user who triggered the notification
    message: string;
    postId?: string;
    createdAt: string;
    read: boolean;
}
