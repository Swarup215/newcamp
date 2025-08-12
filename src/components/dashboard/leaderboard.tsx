
'use client';

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Award, Star } from "lucide-react"
import { useMemo } from "react";
import { Post, User } from "@/lib/types";

interface LeaderboardProps {
  posts: Post[];
}

export default function Leaderboard({ posts }: LeaderboardProps) {
  const topUsers = useMemo(() => {
    const usersFromPosts: User[] = Array.from(new Map(posts.map(post => [post.user.id, post.user])).values());
    
    return usersFromPosts
      .map(user => {
        const userPosts = posts.filter(p => p.user.id === user.id);
        if (userPosts.length === 0) {
          return { ...user, engagement: 0, avgEngagement: 0 };
        }
        const totalLikes = userPosts.reduce((acc, post) => acc + (Array.isArray(post.likes) ? post.likes.length : 0), 0);
        const totalComments = userPosts.reduce((acc, post) => acc + post.comments.length, 0);
        const totalEngagement = totalLikes + totalComments;
        const avgEngagement = totalEngagement / userPosts.length;
        return { ...user, engagement: totalEngagement, avgEngagement };
      })
      .sort((a, b) => b.avgEngagement - a.avgEngagement)
      .slice(0, 5);
  }, [posts]);

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="text-primary" />
          Weekly Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {topUsers.map((user, index) => (
            <li key={user.id} className="flex items-center gap-4">
              <span className="font-bold text-lg w-6">{index + 1}</span>
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.avgEngagement.toFixed(1)} avg. engagement</p>
              </div>
              {index === 0 && <Star className="h-5 w-5 text-yellow-500 fill-yellow-400" />}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
