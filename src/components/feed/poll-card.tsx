
'use client';

import { useState, useMemo, useContext, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Poll } from "@/lib/types";
import { MoreHorizontal, Vote } from "lucide-react";
import { cn } from '@/lib/utils';
import { PostContext } from '@/contexts/PostContext';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';

interface PollCardProps {
  poll: Poll;
}

export default function PollCard({ poll: initialPoll }: PollCardProps) {
  const { polls, voteOnPoll } = useContext(PostContext);
  const poll = polls.find(p => p.id === initialPoll.id) || initialPoll;
  const votedOption = poll.votedOptionId;

  const totalVotes = useMemo(() => {
    return poll.options.reduce((acc, option) => acc + option.votes, 0);
  }, [poll.options]);

  const handleVote = (optionId: string) => {
    if (!votedOption) {
      voteOnPoll(poll.id, optionId);
    }
  };
  
  const formattedDate = formatDistanceToNow(new Date(poll.createdAt), { addSuffix: true });

  return (
    <Card className="rounded-2xl shadow-md transition-all duration-200 hover:shadow-lg animate-in fade-in">
        <CardHeader className="flex flex-row items-center gap-4 p-4">
            <Link href={`/profile/${poll.user.id}`}>
                <Avatar>
                    <AvatarImage src={poll.user.avatar} alt={poll.user.name} data-ai-hint="user avatar" />
                    <AvatarFallback>{poll.user.name.charAt(0)}</AvatarFallback>
                </Avatar>
            </Link>
            <div className="grid gap-1">
                <Link href={`/profile/${poll.user.id}`} className="font-semibold hover:underline">{poll.user.name}</Link>
                <p className="text-sm text-muted-foreground">{formattedDate}</p>
            </div>
            <Button variant="ghost" size="icon" className="ml-auto">
            <MoreHorizontal className="h-5 w-5" />
            </Button>
        </CardHeader>
        <CardContent className="p-4 pt-0">
            <Link href={`/poll/${poll.id}`} passHref>
                <h3 className="text-lg font-semibold mb-4 hover:underline">{poll.question}</h3>
            </Link>
            <div className="space-y-3">
            {poll.options.map(option => {
                const currentVotes = option.votes;
                const percentage = totalVotes > 0 ? (currentVotes / totalVotes) * 100 : 0;

                return (
                <div key={option.id} className="space-y-1">
                    <Button
                    variant={votedOption ? 'secondary' : 'outline'}
                    className={cn(
                        "w-full justify-start transition-all duration-300",
                        votedOption && "pointer-events-none",
                        votedOption === option.id && "ring-2 ring-primary"
                    )}
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleVote(option.id)
                    }}
                    disabled={!!votedOption}
                    >
                    {option.text}
                    </Button>
                    {votedOption && (
                    <div className='flex items-center gap-4'>
                        <Progress value={percentage} className="h-2 flex-1" />
                        <span className='text-sm font-semibold w-12 text-right'>{percentage.toFixed(0)}%</span>
                    </div>
                    )}
                </div>
                );
            })}
            </div>
        </CardContent>
      <CardFooter className="flex justify-between items-center border-t p-2">
         <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Vote className="h-4 w-4" />
            <span>{totalVotes} votes</span>
          </div>
      </CardFooter>
    </Card>
  );
}
