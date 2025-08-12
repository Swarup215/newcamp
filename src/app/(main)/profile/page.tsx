
'use client';

import { useContext } from 'react';
import ProfileHeader from "@/components/profile/profile-header";
import UserPosts from "@/components/profile/user-posts";
import { PostContext } from '@/contexts/PostContext';
import { AuthContext } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from "@/components/ui/card";

export default function ProfilePage() {
  const { user } = useContext(AuthContext);
  const { posts, loading } = useContext(PostContext);
  
  if (!user || loading) {
    return (
        <div className="container mx-auto max-w-4xl space-y-8">
            <Card className="overflow-hidden shadow-md">
                <Skeleton className="h-32 w-full bg-muted" />
                <CardContent className="p-4 sm:p-6 relative">
                    <div className="flex items-end gap-4 -mt-16">
                        <Skeleton className="h-24 w-24 rounded-full border-4 border-card ring-2 ring-primary" />
                         <div className="flex-1 pb-2 space-y-2">
                           <Skeleton className="h-8 w-48" />
                           <Skeleton className="h-6 w-32" />
                        </div>
                    </div>
                    <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                         <Skeleton className="h-20 w-full" />
                         <Skeleton className="h-20 w-full" />
                         <Skeleton className="h-20 w-full" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
  }

  const userPosts = posts.filter(p => p.user.id === user.id);
  const totalLikes = userPosts.reduce((acc, post) => acc + (Array.isArray(post.likes) ? post.likes.length : 0), 0);
  const totalComments = userPosts.reduce((acc, post) => acc + post.comments.length, 0);

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      <ProfileHeader 
        user={user} 
        isCurrentUser={true}
        postCount={userPosts.length} 
        likeCount={totalLikes}
        commentCount={totalComments}
      />
      <UserPosts posts={userPosts} userName={user.name} />
    </div>
  );
}
