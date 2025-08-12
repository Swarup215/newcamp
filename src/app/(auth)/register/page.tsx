
'use client';

import { useState, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthContext } from '@/contexts/AuthContext';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from '@/hooks/use-toast';
import { UserPlus, Hash, User, Lock } from 'lucide-react';

const registerSchema = z.object({
  rollNumber: z.string().min(1, 'Roll number is required.'),
  username: z.string().min(3, 'Username must be at least 3 characters.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});


type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useContext(AuthContext);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormValues) => {
    setIsSubmitting(true);
    
    try {
      const result = await register(data.rollNumber, data.username, data.password);
      
      if (result.success) {
        toast({
          title: 'Registration Successful!',
          description: 'Your account has been created. You can now log in.',
        });
        router.push('/login');
      } else {
        toast({
          title: 'Registration Failed',
          description: result.message,
          variant: 'destructive',
        });
      }
    } catch (error: any) {
        let errorMessage = 'An unexpected error occurred. Please check your network connection and try again.';
        if (error.code && error.code.includes('permission-denied')) {
          errorMessage = 'There was a problem with server permissions. Please contact support.'
        }
        else if (error instanceof Error) {
            errorMessage = error.message;
        }
        toast({
            title: 'Registration Error',
            description: errorMessage,
            variant: 'destructive',
        });
    }
    
    setIsSubmitting(false);
  };


  return (
    <Card className="w-full max-w-md bg-card/80 backdrop-blur-sm border-white/20 shadow-2xl">
      <CardHeader className="text-center">
        <div className="mx-auto bg-primary/20 text-primary rounded-full p-4 w-20 h-20 flex items-center justify-center border-4 border-card mb-4">
          <UserPlus className="h-10 w-10" />
        </div>
        <CardTitle className="font-headline text-3xl">Create Account</CardTitle>
        <CardDescription>Enter your details to get started.</CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="rollNumber">College Roll Number</Label>
             <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input id="rollNumber" placeholder="e.g., 245524733001" {...form.register('rollNumber')} className="pl-10" />
            </div>
            {form.formState.errors.rollNumber && (
              <p className="text-sm text-destructive">{form.formState.errors.rollNumber.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input id="username" placeholder="Choose a unique username" {...form.register('username')} className="pl-10" />
            </div>
            {form.formState.errors.username && (
              <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
             <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input id="password" type="password" placeholder="Create a secure password" {...form.register('password')} className="pl-10" />
            </div>
            {form.formState.errors.password && (
              <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
             <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input id="confirmPassword" type="password" placeholder="Confirm your password" {...form.register('confirmPassword')} className="pl-10" />
            </div>
            {form.formState.errors.confirmPassword && (
              <p className="text-sm text-destructive">{form.formState.errors.confirmPassword.message}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? 'Registering...' : 'Register'}
          </Button>
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Login here
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
