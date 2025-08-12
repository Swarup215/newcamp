
'use client';
import { useContext } from 'react';
import { Post } from "@/lib/types"
import PostCard from "../feed/post-card"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { MessageSquare } from "lucide-react"

interface UserPostsProps {
  posts: Post[];
  userName: string;
}

export default function UserPosts({ posts, userName }: UserPostsProps) {
  
  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle>Posts</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {posts.length > 0 ? (
          posts.map(post => <PostCard key={post.id} post={post} />)
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <MessageSquare className="mx-auto h-12 w-12" />
            <p className="mt-4 text-lg">No posts yet</p>
            <p>{userName} hasn't posted anything.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
