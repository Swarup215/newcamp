
'use client';

import { useRef, useContext, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/types";
import { Camera, Heart, MessageSquare, Newspaper } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { AuthContext } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface ProfileHeaderProps {
  user: User;
  isCurrentUser: boolean;
  postCount: number;
  likeCount: number;
  commentCount: number;
  children?: React.ReactNode;
}

export default function ProfileHeader({ user, isCurrentUser, postCount, likeCount, commentCount, children }: ProfileHeaderProps) {
  const { updateUserAvatar } = useContext(AuthContext);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  
  const handleAvatarClick = () => {
    if (isCurrentUser) {
      fileInputRef.current?.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const newAvatarUrl = reader.result as string;
        updateUserAvatar(newAvatarUrl);
        toast({
            title: 'Avatar Updated!',
            description: 'Your new profile picture has been set.',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Card className="overflow-hidden shadow-md">
      <div className="h-32 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 relative">
      </div>
      <CardContent className="p-4 sm:p-6 relative">
        <div className="flex items-end gap-4 -mt-16">
          <div className="relative group">
            <Avatar className="h-24 w-24 border-4 border-card ring-2 ring-primary">
              <AvatarImage src={user.avatar} />
              <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
            </Avatar>
            {isCurrentUser && (
                <>
                <button 
                  onClick={handleAvatarClick}
                  className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Change profile picture"
                >
                  <Camera className="h-8 w-8 text-white" />
                </button>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                  accept="image/*" 
                  className="hidden" 
                />
              </>
            )}
          </div>
          <div className="flex-1 pb-2">
            <h1 className="font-headline text-2xl font-bold">{user.name}</h1>
            <p className="text-muted-foreground">@{user.rollNumber}</p>
          </div>
          {children}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center gap-1">
                <Newspaper className="h-6 w-6 text-muted-foreground" />
                <p className="font-bold text-xl">{postCount}</p>
                <p className="text-sm text-muted-foreground">Posts</p>
            </div>
            <div className="flex flex-col items-center gap-1">
                <Heart className="h-6 w-6 text-muted-foreground" />
                <p className="font-bold text-xl">{likeCount}</p>
                <p className="text-sm text-muted-foreground">Likes</p>
            </div>
            <div className="flex flex-col items-center gap-1">
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
                <p className="font-bold text-xl">{commentCount}</p>
                <p className="text-sm text-muted-foreground">Comments</p>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
