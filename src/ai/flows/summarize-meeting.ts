'use server';

/**
 * @fileOverview Summarizes a meeting transcript.
 *
 * - summarizeMeeting - A function that summarizes a meeting transcript.
 */

import {ai} from '@/ai/genkit';
import type { SummarizeMeetingInput, SummarizeMeetingOutput } from '@/app/types';
import { SummarizeMeetingInputSchema, SummarizeMeetingOutputSchema } from '@/app/types';

export async function summarizeMeeting(input: SummarizeMeetingInput): Promise<SummarizeMeetingOutput> {
  return summarizeMeetingFlow(input);
}

const summarizeMeetingPrompt = ai.definePrompt({
  name: 'summarizeMeetingPrompt',
  input: {schema: SummarizeMeetingInputSchema},
  output: {schema: SummarizeMeetingOutputSchema},
  prompt: `You are an expert AI assistant who excels at summarizing meeting transcripts.

  Please provide a structured summary of the following meeting transcript. The summary should be easy to read and capture the essence of the discussion.

  Format the summary with:
  1. A brief "Overall Summary" of the meeting's purpose and key outcomes.
  2. A "Key Discussion Points" section using a bulleted list to highlight the most important topics discussed.

  Transcript:
  """
  {{transcript}}
  """`,
});

const summarizeMeetingFlow = ai.defineFlow(
  {
    name: 'summarizeMeetingFlow',
    inputSchema: SummarizeMeetingInputSchema,
    outputSchema: SummarizeMeetingOutputSchema,
  },
  async input => {
    const {output} = await summarizeMeetingPrompt(input);
    return output!;
  }
);
