
'use client';

import { useState, useEffect, useContext } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { HeartHandshake } from "lucide-react"
import { Skeleton } from '../ui/skeleton';
import { Compliment } from '@/lib/types';
import { ComplimentContext } from '@/contexts/ComplimentContext';

export default function RandomCompliment() {
  const [randomCompliment, setRandomCompliment] = useState<Compliment | null>(null);
  const { compliments } = useContext(ComplimentContext);

  useEffect(() => {
    if (compliments.length > 0) {
      setRandomCompliment(compliments[Math.floor(Math.random() * compliments.length)]);
    }
  }, [compliments]);

  return (
    <Card className="shadow-md bg-gradient-to-br from-primary/20 to-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HeartHandshake className="text-primary" />
          Kindness Corner
        </CardTitle>
      </CardHeader>
      <CardContent>
        {randomCompliment ? (
          <>
            <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground">
              "{randomCompliment.message}"
            </blockquote>
            <CardDescription className="text-right mt-2">
              - Anonymously
            </CardDescription>
          </>
        ) : (
          <div className='space-y-2'>
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-4 w-1/4 ml-auto" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
