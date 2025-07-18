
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

{{#if participants}}
The following people were in the meeting: {{#each participants}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}.
If an action item is clearly directed at one of these participants, set the 'assignee' field to that participant's name.
- Use context and pronouns (e.g., "you", "he", "she") to infer the responsible participant if possible.
- Match common name variants or nicknames to the participants list.
- If a participant is mentioned by first name only, match to the full name in the list if possible.
If it is not clear who the assignee should be, leave the 'assignee' field empty.
Do not assign tasks to people not in the participants list.
{{/if}}

Return the action items as a JSON array of objects.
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
