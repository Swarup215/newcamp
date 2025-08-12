
'use client';

import { useState, useContext } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { moderateContent } from '@/ai/flows/moderate-content';

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Heart, Send } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { ComplimentContext } from '@/contexts/ComplimentContext';

const complimentSchema = z.object({
  message: z.string().min(10, 'Compliment must be at least 10 characters long.').max(280, 'Compliment is too long.'),
});

type ComplimentFormValues = z.infer<typeof complimentSchema>;

export default function SendComplimentDialog() {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { addCompliment, canSendCompliment, timeToNextCompliment } = useContext(ComplimentContext);

  const form = useForm<ComplimentFormValues>({
    resolver: zodResolver(complimentSchema),
    defaultValues: {
      message: '',
    },
  });

  const onSubmit = async (data: ComplimentFormValues) => {
    if (!canSendCompliment) {
        toast({
            title: 'Too soon!',
            description: `You can send another compliment ${timeToNextCompliment}.`,
            variant: 'destructive',
        });
        return;
    }

    setIsSubmitting(true);
    try {
      const moderationResult = await moderateContent({ text: data.message });
      if (!moderationResult.isSafe) {
        toast({
          title: 'Content Moderated',
          description: `Your compliment could not be sent. Reason: ${moderationResult.reason}`,
          variant: 'destructive',
          duration: 5000,
        });
        return;
      }
      
      await addCompliment(data.message);

      toast({
        title: 'Compliment Sent!',
        description: 'You just made someone\'s day brighter.',
      });
      form.reset();
      setOpen(false);

    } catch (error) {
       console.error('Error sending compliment:', error);
       toast({
        title: 'Error',
        description: 'Could not send your compliment at this time.',
        variant: 'destructive'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg" className="rounded-full" disabled={!canSendCompliment}>
          <Heart className="mr-2 h-5 w-5" />
          Send a Compliment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle>Send Anonymous Compliment</DialogTitle>
            <DialogDescription>
              Share some kindness. Your message will be posted anonymously.
              {!canSendCompliment && (
                <span className="text-destructive block mt-2">
                    You can send another compliment {timeToNextCompliment}.
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                placeholder="Type your compliment here..."
                id="message"
                {...form.register('message')}
              />
              {form.formState.errors.message && (
                <p className="text-sm text-destructive">{form.formState.errors.message.message}</p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting || !canSendCompliment}>
              {isSubmitting ? 'Sending...' : 'Send Anonymously'}
              <Send className="ml-2 h-4 w-4" />
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
