
'use client';

import { useState, useEffect, useContext, useMemo } from 'react';
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Post, Comment } from "@/lib/types";
import { Heart, MessageSquare, MoreHorizontal, Send, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Input } from '../ui/input';
import { formatDistanceToNow } from 'date-fns';
import { PostContext } from '@/contexts/PostContext';
import { AuthContext } from '@/contexts/AuthContext';
import Link from 'next/link';

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  const { user: currentUser } = useContext(AuthContext);
  const { deletePost, toggleLike, addComment, deleteComment } = useContext(PostContext);
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [formattedDate, setFormattedDate] = useState('');

  const { toast } = useToast();

  useEffect(() => {
    if (post.createdAt) {
      setFormattedDate(formatDistanceToNow(new Date(post.createdAt), { addSuffix: true }));
    }
  }, [post.createdAt]);

  const handleDelete = () => {
    deletePost(post.id);
  };

  const handleLike = () => {
    toggleLike(post.id);
  };
  
  const handleCommentToggle = () => {
    setShowComments(!showComments);
  };

  const isOwnPost = post.user.id === currentUser?.id;
  
  const hasCommented = useMemo(() => {
    return post.comments.some(c => c.user.id === currentUser?.id);
  }, [post.comments, currentUser]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim() === '' || !currentUser) return;
    if (isOwnPost) {
        toast({
            title: "You cannot comment on your own post.",
            variant: "destructive",
        });
        return;
    }
    if (hasCommented) {
        toast({
            title: "You have already commented on this post.",
            variant: "destructive",
        });
        return;
    }

    try {
        await addComment(post.id, newComment);
        setNewComment('');
        toast({
          title: "Comment posted!",
        });
    } catch (error) {
        console.error("Error adding comment:", error);
        toast({
            title: "Failed to post comment.",
            variant: "destructive",
        });
    }
  };
  
  const handleDeleteComment = (commentId: string) => {
    deleteComment(post.id, commentId);
    toast({
        title: "Comment deleted!",
    });
  };
  
  const likeCount = Array.isArray(post.likes) ? post.likes.length : 0;

  return (
    <Card className="rounded-2xl shadow-md transition-all duration-200 hover:shadow-lg animate-in fade-in">
      <CardHeader className="flex flex-row items-center gap-4 p-4">
        <Link href={`/profile/${post.user.id}`}>
          <Avatar>
            <AvatarImage src={post.user.avatar} alt={post.user.name} data-ai-hint="user avatar" />
            <AvatarFallback>{post.user.name.charAt(0)}</AvatarFallback>
          </Avatar>
        </Link>
        <div className="grid gap-1">
          <Link href={`/profile/${post.user.id}`} className="font-semibold hover:underline">{post.user.name}</Link>
          <p className="text-sm text-muted-foreground">{formattedDate}</p>
        </div>
        {isOwnPost && deletePost && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="ml-auto">
                <MoreHorizontal className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <p className="mb-4 whitespace-pre-wrap">{post.content}</p>
        {post.mediaUrl && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden mb-4 bg-muted">
            {post.mediaType === 'image' ? (
                <Image
                src={post.mediaUrl}
                alt="Post content"
                layout="fill"
                className="object-cover"
                data-ai-hint={post['data-ai-hint']}
                />
            ) : post.mediaType === 'video' ? (
                <video
                src={post.mediaUrl}
                controls
                className="w-full h-full object-cover"
                />
            ) : null}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {post.tags.map(tag => (
            <Badge key={tag} variant="secondary">{tag}</Badge>
          ))}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between border-t p-2">
        <Button variant="ghost" className="flex items-center gap-2 text-muted-foreground hover:text-accent" onClick={handleLike}>
          <Heart className={cn("h-5 w-5", post.likedByUser && "fill-current text-accent")} />
          <span>{likeCount}</span>
        </Button>
        <Button variant="ghost" className="flex items-center gap-2 text-muted-foreground hover:text-primary" onClick={handleCommentToggle}>
          <MessageSquare className="h-5 w-5" />
          <span>{post.comments.length}</span>
        </Button>
      </CardFooter>
      {showComments && (
        <div className="p-4 pt-0 border-t">
          <div className="space-y-4 mt-4">
            {post.comments.map(comment => (
              <div key={comment.id} className="flex items-start gap-3 group">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={comment.user.avatar} alt={comment.user.name} data-ai-hint="user avatar" />
                  <AvatarFallback>{comment.user.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="bg-muted rounded-lg p-3 text-sm">
                    <span className="font-semibold">{comment.user.name}</span>
                    <p className="text-muted-foreground">{comment.text}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</p>
                </div>
                {comment.user.id === currentUser?.id && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                                <MoreHorizontal className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => handleDeleteComment(comment.id)} className="text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" />
                                <span>Delete</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
              </div>
            ))}
          </div>
          {!isOwnPost && !hasCommented && (
            <form onSubmit={handleAddComment} className="flex gap-2 mt-4">
              <Input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
              />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          )}
          {isOwnPost && (
            <p className='text-sm text-muted-foreground text-center mt-4'>You cannot comment on your own post.</p>
          )}
          {hasCommented && !isOwnPost &&(
             <p className='text-sm text-muted-foreground text-center mt-4'>You have already commented on this post.</p>
          )}
        </div>
      )}
    </Card>
  );
}
