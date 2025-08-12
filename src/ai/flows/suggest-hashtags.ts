'use server';

/**
 * @fileOverview A hashtag suggestion AI agent.
 *
 * - suggestHashtags - A function that suggests relevant hashtags for a given post content.
 * - SuggestHashtagsInput - The input type for the suggestHashtags function.
 * - SuggestHashtagsOutput - The return type for the suggestHashtags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestHashtagsInputSchema = z.object({
  postContent: z.string().describe('The content of the post for which to suggest hashtags.'),
});
export type SuggestHashtagsInput = z.infer<typeof SuggestHashtagsInputSchema>;

const SuggestHashtagsOutputSchema = z.object({
  hashtags: z
    .array(z.string())
    .describe('An array of relevant hashtags for the post content.'),
});
export type SuggestHashtagsOutput = z.infer<typeof SuggestHashtagsOutputSchema>;

export async function suggestHashtags(input: SuggestHashtagsInput): Promise<SuggestHashtagsOutput> {
  try {
    return await suggestHashtagsFlow(input);
  } catch (error) {
    // Graceful fallback when the Generative Language API/key is missing or disabled
    console.error('suggestHashtags failed; returning empty list:', error);
    return { hashtags: [] };
  }
}

const prompt = ai.definePrompt({
  name: 'suggestHashtagsPrompt',
  input: {schema: SuggestHashtagsInputSchema},
  output: {schema: SuggestHashtagsOutputSchema},
  prompt: `You are a social media expert. Given the following post content, suggest 5 relevant hashtags.

Post Content: {{{postContent}}}

Please provide only the hashtags, separated by commas. Do not include the '#' symbol.
Example output: sports, canteen, college, events, campuslife`,
  // The prompt asks for comma separated values, but the output schema is an array. Use a postprocessor to split.
  postProcess: response => ({
    hashtags: response.text.split(',').map(tag => tag.trim()),
  }),
});

const suggestHashtagsFlow = ai.defineFlow(
  {
    name: 'suggestHashtagsFlow',
    inputSchema: SuggestHashtagsInputSchema,
    outputSchema: SuggestHashtagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
