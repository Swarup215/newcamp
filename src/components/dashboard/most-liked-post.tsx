
'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useMemo, useContext } from "react";
import { Heart } from "lucide-react"
import PostCard from "../feed/post-card"
import { PostContext } from "@/contexts/PostContext";
import { AuthContext } from "@/contexts/AuthContext";
import { Skeleton } from "../ui/skeleton";

export default function MostLikedPost() {
  const { posts, loading } = useContext(PostContext);
  const { user: currentUser } = useContext(AuthContext);
  
  const mostLikedPost = useMemo(() => {
    if (!posts || posts.length === 0) return null;
    return [...posts].sort((a, b) => (Array.isArray(b.likes) ? b.likes.length : 0) - (Array.isArray(a.likes) ? a.likes.length : 0))[0]
  }, [posts]);
  
  if (loading || !currentUser) {
    return (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="text-accent" />
              Most Liked Post
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
                <div className="flex items-center space-x-4">
                    <Skeleton className="h-12 w-12 rounded-full" />
                    <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                    </div>
                </div>
                <Skeleton className="h-[200px] w-full rounded-xl" />
            </div>
          </CardContent>
        </Card>
      )
  }

  if (!mostLikedPost) {
     return (
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="text-accent" />
              Most Liked Post
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>No posts available yet.</p>
          </CardContent>
        </Card>
      )
  }


  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="text-accent" />
          Most Liked Post
        </CardTitle>
      </CardHeader>
      <CardContent>
        <PostCard post={mostLikedPost} />
      </CardContent>
    </Card>
  )
}
