
'use client';

import { useContext, useState, useEffect } from 'react';
import ComplimentCard from "@/components/compliments/compliment-card";
import SendComplimentDialog from "@/components/compliments/send-compliment-dialog";
import { ComplimentContext } from '@/contexts/ComplimentContext';
import { Skeleton } from '@/components/ui/skeleton';

export default function ComplimentsPage() {
  const { compliments } = useContext(ComplimentContext);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const sortedCompliments = compliments
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  return (
    <div className="space-y-8">
      <div className="text-center">
        <h1 className="font-headline text-4xl font-bold tracking-tight text-primary">Compliment Wall</h1>
        <p className="mt-2 max-w-2xl mx-auto text-lg text-muted-foreground">
          Spread kindness! Send an anonymous compliment to someone on campus.
        </p>
        <div className="mt-6">
          <SendComplimentDialog />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {!isClient && Array.from({ length: 8 }).map((_, index) => (
          <CardSkeleton key={index} />
        ))}
        {isClient && sortedCompliments.length > 0 ? (
          sortedCompliments.map((compliment, index) => (
            <ComplimentCard key={`${compliment.id}-${index}`} compliment={compliment} index={index} />
          ))
        ) : (
          isClient && <p className="text-center text-muted-foreground col-span-full">No compliments yet. Be the first to add one!</p>
        )}
      </div>
    </div>
  );
}

const CardSkeleton = () => (
    <div className='shadow-lg flex flex-col bg-card rounded-lg border'>
        <div className="p-6 flex-grow">
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-3/6 mt-2" />
        </div>
        <div className="flex justify-between items-center px-6 pb-4 mt-auto">
            <Skeleton className="h-4 w-1/4" />
        </div>
    </div>
)
