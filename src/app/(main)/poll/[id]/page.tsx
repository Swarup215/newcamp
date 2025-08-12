
'use client';

import { useState, useEffect, useContext, use } from 'react';
import { notFound } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Vote } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { PostContext } from '@/contexts/PostContext';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

type PollPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default function PollPage({ params }: PollPageProps) {
  const { id } = use(params);
  const { polls, voteOnPoll, loading } = useContext(PostContext);
  const poll = polls.find(p => p.id === id);

  if (loading) {
    return (
        <div className="max-w-2xl mx-auto">
            <Card className="rounded-2xl shadow-lg">
                <CardHeader className="flex flex-row items-center gap-4 p-6">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="grid gap-1">
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24" />
                </div>
                </CardHeader>
                <CardContent className="p-6">
                <Skeleton className="h-8 w-5/6 mb-6" />
                <div className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                </CardContent>
                <CardFooter className="flex justify-between items-center border-t p-4">
                    <Skeleton className="h-6 w-24" />
                </CardFooter>
            </Card>
        </div>
    );
  }

  if (!poll) {
    notFound();
  }
  
  const votedOption = poll.votedOptionId;

  const handleVote = (optionId: string) => {
    if (!votedOption) {
      voteOnPoll(poll.id, optionId);
    }
  };

  const totalVotes = poll.options.reduce((acc, option) => acc + option.votes, 0);

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="rounded-2xl shadow-lg">
        <CardHeader className="flex flex-row items-center gap-4 p-6">
          <Avatar className="h-12 w-12">
            <AvatarImage src={poll.user.avatar} alt={poll.user.name} data-ai-hint="user avatar"/>
            <AvatarFallback>{poll.user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="grid gap-1">
            <p className="font-semibold text-lg">{poll.user.name}</p>
            <p className="text-sm text-muted-foreground">Posted {formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true })}</p>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <h1 className="font-headline text-2xl md:text-3xl font-bold mb-6">{poll.question}</h1>
          <div className="space-y-4">
            {poll.options.map(option => {
              const percentage = totalVotes > 0 ? (option.votes / totalVotes) * 100 : 0;

              return (
                <div key={option.id} className="space-y-2">
                  <div className="flex justify-between items-baseline">
                    <p className="font-semibold">{option.text}</p>
                    {votedOption && <p className="text-sm font-bold">{percentage.toFixed(0)}%</p>}
                  </div>
                  {votedOption ? (
                     <div className="relative">
                        <Progress value={percentage} className="h-8 transition-all duration-500" />
                        <span className={cn("absolute inset-0 flex items-center justify-center text-sm font-medium", percentage > 50 ? 'text-primary-foreground' : 'text-primary')}>
                            {option.text}
                        </span>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full justify-center text-base"
                      onClick={() => handleVote(option.id)}
                      disabled={!!votedOption}
                    >
                      {option.text}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
        <CardFooter className="flex justify-between items-center border-t p-4">
          <div className="flex items-center gap-2 text-md text-muted-foreground">
            <Vote className="h-5 w-5" />
            <span>{totalVotes.toLocaleString()} votes</span>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
