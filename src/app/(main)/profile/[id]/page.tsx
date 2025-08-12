
'use client';

import { useContext, useEffect, useState, use } from 'react';
import { notFound } from 'next/navigation';
import ProfileHeader from "@/components/profile/profile-header";
import UserPosts from "@/components/profile/user-posts";
import { PostContext } from '@/contexts/PostContext';
import { AuthContext } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from "@/components/ui/card";
import { User } from '@/lib/types';

type ProfilePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function ProfilePage({ params }: ProfilePageProps) {
  const { id: profileUserId } = use(params);
  const { user: currentUser, getUserById, loading: authLoading } = useContext(AuthContext);
  const { posts, loading: postsLoading } = useContext(PostContext);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const fetchUser = async () => {
      setIsLoading(true);
      const fetchedUser = await getUserById(profileUserId);
      setProfileUser(fetchedUser);
      setIsLoading(false);
    }
    if(profileUserId) {
        fetchUser();
    }
  }, [profileUserId, getUserById]);
  
  if (isLoading || authLoading || postsLoading) {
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
            <Card>
                <CardContent className="p-6">
                    <Skeleton className="h-48 w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  if (!profileUser) {
    notFound();
  }

  const userPosts = posts.filter(p => p.user.id === profileUser.id);
  const totalLikes = userPosts.reduce((acc, post) => acc + (Array.isArray(post.likes) ? post.likes.length : 0), 0);
  const totalComments = userPosts.reduce((acc, post) => acc + post.comments.length, 0);

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      <ProfileHeader 
        user={profileUser} 
        isCurrentUser={currentUser?.id === profileUser.id}
        postCount={userPosts.length} 
        likeCount={totalLikes}
        commentCount={totalComments}
      />
      <UserPosts posts={userPosts} userName={profileUser.name}/>
    </div>
  );
}
