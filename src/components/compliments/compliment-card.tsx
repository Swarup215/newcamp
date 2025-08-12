
'use client';

import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { type Compliment } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

interface ComplimentCardProps {
  compliment: Compliment;
  index: number;
}

const rotations = ['-rotate-2', 'rotate-1', 'rotate-2', '-rotate-1', 'rotate-3', '-rotate-3'];
const colors = ['bg-yellow-100', 'bg-blue-100', 'bg-green-100', 'bg-pink-100', 'bg-purple-100'];

export default function ComplimentCard({ compliment, index }: ComplimentCardProps) {
  
  const cardStyle = cn(
    'shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-xl animate-in fade-in zoom-in-90',
    'flex flex-col',
    rotations[index % rotations.length],
    colors[index % colors.length]
  );
  
  const formattedDate = formatDistanceToNow(new Date(compliment.createdAt), { addSuffix: true });

  return (
    <Card className={cardStyle}>
      <CardContent className="p-6 flex-grow">
        <p className="font-serif text-lg text-gray-800">
          "{compliment.message}"
        </p>
      </CardContent>
      <CardFooter className="flex justify-end items-center px-6 pb-4 mt-auto">
        <span className="text-sm text-gray-500">{formattedDate}</span>
      </CardFooter>
    </Card>
  );
}
