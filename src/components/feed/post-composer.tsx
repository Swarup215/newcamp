
'use client';

import { useState, useRef, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { suggestHashtags } from '@/ai/flows/suggest-hashtags';
import { moderateContent } from '@/ai/flows/moderate-content';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ImageIcon, PenSquare, Send, Sparkles, X, ListOrdered, PlusCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { Input } from '../ui/input';
import { PostContext } from '@/contexts/PostContext';
import { Label } from '../ui/label';
import { AuthContext } from '@/contexts/AuthContext';
import { Post } from '@/lib/types';

const postSchema = z.object({
  content: z.string().min(1, 'Post content cannot be empty.').max(500, 'Post content is too long.'),
});

const pollSchema = z.object({
  question: z.string().min(1, 'Poll question cannot be empty.'),
  options: z.array(z.string()).min(2, 'Poll must have at least 2 options.'),
});

type PostFormValues = z.infer<typeof postSchema>;

const MAX_IMAGE_SIZE_MB = 1;
const MAX_VIDEO_SIZE_KB = 750;
const MB_IN_BYTES = 1024 * 1024;
const KB_IN_BYTES = 1024;


export default function PostComposer() {
  const { user: currentUser } = useContext(AuthContext);
  const { addPost, addPoll } = useContext(PostContext);
  const [composerMode, setComposerMode] = useState<'post' | 'poll'>('post');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [pollOptions, setPollOptions] = useState(['', '']);

  const postForm = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      content: '',
    },
  });

  const contentValue = postForm.watch('content');
  
  const handleAddPollOption = () => {
    if (pollOptions.length < 5) {
      setPollOptions([...pollOptions, '']);
    }
  };
  
  const handlePollOptionChange = (index: number, value: string) => {
    const newOptions = [...pollOptions];
    newOptions[index] = value;
    setPollOptions(newOptions);
  };
  
  const handleRemovePollOption = (index: number) => {
    if (pollOptions.length > 2) {
      const newOptions = pollOptions.filter((_, i) => i !== index);
      setPollOptions(newOptions);
    }
  };

  const handleSuggestHashtags = async () => {
    if (!contentValue) {
      toast({
        title: 'Content is empty',
        description: 'Please write something before suggesting hashtags.',
        variant: 'destructive'
      });
      return;
    }
    setIsLoadingAi(true);
    try {
      const result = await suggestHashtags({ postContent: contentValue });
      const newHashtags = result.hashtags.map(tag => `#${tag.replace(/#/, '')}`);
      setHashtags(prev => [...new Set([...prev, ...newHashtags])]);
    } catch (error) {
      console.error('Error suggesting hashtags:', error);
      toast({
        title: 'Error',
        description: 'Could not suggest hashtags at this time.',
        variant: 'destructive'
      });
    } finally {
      setIsLoadingAi(false);
    }
  };

  const handleMediaChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      let fileType: 'image' | 'video' | null = null;

      if (file.type.startsWith('image/')) {
        if (file.size > MAX_IMAGE_SIZE_MB * MB_IN_BYTES) {
          toast({
              title: 'Image Too Large',
              description: `The maximum image size is ${MAX_IMAGE_SIZE_MB}MB.`,
              variant: 'destructive',
          });
          return;
        }
        fileType = 'image';
      } else if (file.type.startsWith('video/')) {
        if (file.size > MAX_VIDEO_SIZE_KB * KB_IN_BYTES) {
          toast({
              title: 'Video Too Large',
              description: `The maximum video size is ${MAX_VIDEO_SIZE_KB}KB to prevent database errors.`,
              variant: 'destructive',
          });
          return;
        }
        fileType = 'video';
      } else {
        toast({ title: 'Unsupported File Type', description: 'Please select an image or video file.', variant: 'destructive' });
        return;
      }
      
      setMediaType(fileType);

      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerMediaUpload = () => {
    fileInputRef.current?.click();
  }

  const removeMedia = () => {
    setMediaPreview(null);
    setMediaType(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  const onPostSubmit = async (data: PostFormValues) => {
    if (!currentUser) {
        toast({ title: 'Not Authenticated', description: 'You must be logged in to post.', variant: 'destructive'});
        return;
    }
    setIsSubmitting(true);
    try {
      const moderationResult = await moderateContent({ text: data.content });
      if (!moderationResult.isSafe) {
        toast({
          title: 'Content Moderated',
          description: `Your post could not be submitted. Reason: ${moderationResult.reason}`,
          variant: 'destructive',
          duration: 5000,
        });
        setIsSubmitting(false);
        return;
      }
      
      const postPayload: Omit<Post, 'id' | 'createdAt' | 'user' | 'likes' | 'likedByUser' | 'comments'> = {
        content: data.content,
        tags: hashtags,
      };

      if (mediaPreview && mediaType) {
        postPayload.mediaUrl = mediaPreview;
        postPayload.mediaType = mediaType;
      }

      await addPost(postPayload);
      
      toast({
        title: 'Post Submitted!',
        description: 'Your post is now live.',
      });
      postForm.reset();
      setHashtags([]);
      removeMedia();

    } catch (error) {
       console.error('Error submitting post:', error);
       toast({
        title: 'Error',
        description: 'Could not submit your post at this time.',
        variant: 'destructive'
      });
    }
    finally {
      setIsSubmitting(false);
    }
  };
  
  const onPollSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!currentUser) {
        toast({ title: 'Not Authenticated', description: 'You must be logged in to create a poll.', variant: 'destructive'});
        return;
    }
    setIsSubmitting(true);
    
    const question = (e.currentTarget.elements.namedItem('question') as HTMLInputElement).value;
    const options = pollOptions.filter(opt => opt.trim() !== '');

    try {
        await pollSchema.parseAsync({ question, options });
        await addPoll({ question, options });

        toast({
            title: 'Poll Submitted!',
            description: 'Your poll is now live.',
        });
        
        setComposerMode('post');
        setPollOptions(['', '']);

    } catch (error) {
        if (error instanceof z.ZodError) {
            error.errors.forEach(err => {
                toast({ title: 'Validation Error', description: err.message, variant: 'destructive' });
            });
        } else {
            console.error('Error submitting poll:', error);
            toast({ title: 'Error', description: 'Could not submit your poll.', variant: 'destructive' });
        }
    } finally {
        setIsSubmitting(false);
    }
  };


  return (
    <Card className="shadow-md transition-all duration-200 animate-in fade-in">
      <form onSubmit={composerMode === 'post' ? postForm.handleSubmit(onPostSubmit) : onPollSubmit}>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <Avatar>
              <AvatarImage src={currentUser?.avatar} />
              <AvatarFallback>{currentUser?.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="w-full space-y-2">
              {composerMode === 'post' ? (
                <>
                  <Textarea
                    placeholder="What's on your mind?"
                    className="w-full border-0 focus-visible:ring-0 ring-offset-0 p-0 shadow-none text-base"
                    {...postForm.register('content')}
                  />
                  {postForm.formState.errors.content && (
                      <p className="text-sm text-destructive">{postForm.formState.errors.content.message}</p>
                  )}
                  {mediaPreview && (
                    <div className="relative">
                       {mediaType === 'image' && <Image src={mediaPreview} alt="Media preview" width={200} height={200} className="rounded-lg max-h-60 w-auto" />}
                       {mediaType === 'video' && <video src={mediaPreview} controls className="rounded-lg max-h-60 w-auto" />}
                      <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={removeMedia}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2">
                    {hashtags.map((tag, index) => (
                      <Badge key={index} variant="secondary">{tag}</Badge>
                    ))}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                    <Label htmlFor="question" className='sr-only'>Poll Question</Label>
                    <Textarea placeholder="What's your poll question?" id="question" name="question" required className="text-base" />

                    <div className="space-y-2">
                        {pollOptions.map((option, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <Label htmlFor={`option-${index}`} className="sr-only">Option {index + 1}</Label>
                                <Input 
                                    id={`option-${index}`}
                                    name={`option-${index}`}
                                    placeholder={`Option ${index + 1}`}
                                    value={option}
                                    onChange={(e) => handlePollOptionChange(index, e.target.value)}
                                    required
                                />
                                {pollOptions.length > 2 && (
                                    <Button type="button" variant="ghost" size="icon" onClick={() => handleRemovePollOption(index)}>
                                        <X className="h-4 w-4" />
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                    {pollOptions.length < 5 && (
                        <Button type="button" variant="outline" size="sm" onClick={handleAddPollOption} className='w-full'>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Option
                        </Button>
                    )}
                </div>
              )}
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center p-2 sm:p-4 border-t">
          <div className="flex gap-1 sm:gap-2">
            <input type="file" ref={fileInputRef} onChange={handleMediaChange} accept="image/*,video/*" className="hidden" />
            <Button type="button" variant="ghost" size="icon" aria-label="Add Image or Video" onClick={triggerMediaUpload} disabled={composerMode === 'poll'}>
              <ImageIcon className="h-5 w-5 text-muted-foreground" />
            </Button>
            <Button type="button" variant="ghost" size="icon" aria-label="Create Poll" onClick={() => setComposerMode(composerMode === 'poll' ? 'post' : 'poll')}>
              {composerMode === 'poll' ? (
                <PenSquare className="h-5 w-5 text-primary" />
              ) : (
                <ListOrdered className="h-5 w-5 text-muted-foreground" />
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleSuggestHashtags}
              disabled={isLoadingAi || composerMode === 'poll'}
              aria-label="Suggest Hashtags"
            >
              <Sparkles className={cn("h-5 w-5 text-muted-foreground", isLoadingAi && "animate-spin")} />
            </Button>
          </div>
          <Button type="submit" disabled={isSubmitting || isLoadingAi || !currentUser}>
            {isSubmitting ? 'Posting...' : (composerMode === 'post' ? 'Post' : 'Create Poll')}
            <Send className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
