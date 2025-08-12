
'use client';

import { useContext, useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/contexts/AuthContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, ArrowRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function WelcomePage() {
  const { user, updateUserAvatar, completeOnboarding, loading } = useContext(AuthContext);
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatar || null);

  useEffect(() => {
    if (!loading && user?.hasCompletedOnboarding) {
        router.replace('/');
    }
  }, [user, loading, router]);
  
  useEffect(() => {
    if(user?.avatar) {
        setAvatarPreview(user.avatar);
    }
  }, [user?.avatar]);


  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContinue = async () => {
    setIsSubmitting(true);
    try {
      if (avatarPreview && avatarPreview !== user?.avatar) {
        await updateUserAvatar(avatarPreview);
      }
      await completeOnboarding();
      toast({
        title: 'Welcome to CampConnect!',
        description: 'Your profile is all set up.',
      });
      router.push('/');
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast({
        title: 'An error occurred',
        description: 'Could not complete your profile setup. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (loading || !user) {
    return (
        <div className="flex min-h-screen w-full items-center justify-center">
            <Card className="w-full max-w-lg">
                <CardHeader className="text-center">
                    <Skeleton className="h-10 w-3/4 mx-auto" />
                    <Skeleton className="h-4 w-1/2 mx-auto mt-2" />
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-6">
                    <Skeleton className="h-32 w-32 rounded-full" />
                    <div className="text-center space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </div>
                </CardContent>
                <CardFooter>
                    <Skeleton className="h-10 w-full" />
                </CardFooter>
            </Card>
        </div>
    )
  }


  return (
    <div className="flex w-full items-center justify-center">
        <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl">Welcome to CampConnect, {user.name}!</CardTitle>
            <CardDescription>Let's get your profile set up so you can connect with others.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
            <div className="relative group">
                <Avatar className="h-32 w-32 border-4 border-card ring-2 ring-primary">
                    <AvatarImage src={avatarPreview || undefined} data-ai-hint="user avatar" />
                    <AvatarFallback className="text-4xl">{user.name?.charAt(0)}</AvatarFallback>
                </Avatar>
                <button
                    onClick={handleAvatarClick}
                    className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    aria-label="Change profile picture"
                >
                    <Camera className="h-10 w-10 text-white" />
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/*"
                    className="hidden"
                />
            </div>
            
            <div className="text-center text-muted-foreground p-4 bg-muted/50 rounded-lg">
                <h3 className='font-semibold text-foreground mb-2'>What is CampConnect?</h3>
                <p className='text-sm'>
                    It's your private social hub for campus life. Share updates, create polls, send anonymous compliments, and see what's trending among your peers.
                </p>
            </div>

        </CardContent>
        <CardFooter>
            <Button onClick={handleContinue} className="w-full" size="lg" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : 'Continue to the App'}
                <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
        </CardFooter>
        </Card>
    </div>
  );
}
