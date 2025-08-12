
'use client';

import { useContext, useMemo } from 'react';
import Leaderboard from "@/components/dashboard/leaderboard";
import MostLikedPost from "@/components/dashboard/most-liked-post";
import RandomCompliment from "@/components/dashboard/random-compliment";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Activity, BarChart, Users } from "lucide-react";
import { PostContext } from '@/contexts/PostContext';
import { AuthContext } from '@/contexts/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { posts, loading } = useContext(PostContext);
  const { user: currentUser } = useContext(AuthContext);

  const { totalUsers, totalEngagement, newPostsLastWeek, engagementLastWeek } = useMemo(() => {
    if(!posts || posts.length === 0) {
      return { totalUsers: 0, totalEngagement: 0, newPostsLastWeek: 0, engagementLastWeek: 0 };
    }
    const now = new Date();
    const oneWeekAgo = new Date(new Date().setDate(now.getDate() - 7));
    
    const uniqueUsers = new Set(posts.map(post => post.user.id));
    
    let totalEngagement = 0;
    let engagementLastWeek = 0;
    
    posts.forEach(post => {
      const postEngagement = (Array.isArray(post.likes) ? post.likes.length : 0) + post.comments.length;
      totalEngagement += postEngagement;
      if (new Date(post.createdAt) > oneWeekAgo) {
        engagementLastWeek += postEngagement;
      }
    });

    const newPostsLastWeek = posts.filter(post => new Date(post.createdAt) > oneWeekAgo).length;

    return { 
      totalUsers: uniqueUsers.size,
      totalEngagement,
      newPostsLastWeek,
      engagementLastWeek
    };
  }, [posts]);


  if (loading || !currentUser) {
    return (
        <div className="space-y-8">
            <div>
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-1/3 mt-2" />
            </div>
             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                    <CardContent><Skeleton className="h-8 w-1/4" /></CardContent>
                </Card>
                <Card>
                    <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                    <CardContent><Skeleton className="h-8 w-1/4" /></CardContent>
                </Card>
                <Card>
                    <CardHeader><Skeleton className="h-6 w-1/2" /></CardHeader>
                    <CardContent><Skeleton className="h-8 w-1/4" /></CardContent>
                </Card>
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Skeleton className="h-96 w-full lg:col-span-2" />
                <div className="space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-headline text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {currentUser.name}! Here's what's happening on campus.</p>
      </div>
      
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              Total users who have posted
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Engagement</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{totalEngagement}</div>
            <p className="text-xs text-muted-foreground">
              +{engagementLastWeek} since last week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Posts</CardTitle>
            <BarChart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{posts.length}</div>
            <p className="text-xs text-muted-foreground">
              In the last week
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <MostLikedPost />
        </div>
        <div className="space-y-6">
          <Leaderboard posts={posts} />
          <RandomCompliment />
        </div>
      </div>
    </div>
  )
}
