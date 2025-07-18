'use server';

/**
 * @fileOverview A flow to detect action items from a meeting transcript.
 *
 * - detectActionItems - A function that detects action items from the meeting transcript.
 */

import {ai} from '@/ai/genkit';
import type { DetectActionItemsInput, DetectActionItemsOutput } from '@/app/types';
import { DetectActionItemsInputSchema, DetectActionItemsOutputSchema } from '@/app/types';

export async function detectActionItems(input: DetectActionItemsInput): Promise<DetectActionItemsOutput> {
  return detectActionItemsFlow(input);
}

const actionItemDetectionPrompt = ai.definePrompt({
  name: 'actionItemDetectionPrompt',
  input: {schema: DetectActionItemsInputSchema},
  output: {schema: DetectActionItemsOutputSchema},
  prompt: `You are an AI assistant helping to identify action items from meeting transcripts.
  Please review the following transcript and extract a list of action items.
  An action item is a specific task or activity that needs to be completed as a result of the meeting.
  Each action item should be clear, concise, and actionable.
  Return the action items as a JSON array of strings.
  Transcript: {{{transcript}}}`,
});

const detectActionItemsFlow = ai.defineFlow(
  {
    name: 'detectActionItemsFlow',
    inputSchema: DetectActionItemsInputSchema,
    outputSchema: DetectActionItemsOutputSchema,
  },
  async input => {
    const {output} = await actionItemDetectionPrompt(input);
    return output!;
  }
);
