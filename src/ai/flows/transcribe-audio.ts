'use server';

/**
 * @fileOverview Transcribes audio to text.
 *
 * - transcribeAudio - A function that transcribes an audio file.
 */

import {ai} from '@/ai/genkit';
import type { TranscribeAudioInput, TranscribeAudioOutput } from '@/app/types';
import { TranscribeAudioInputSchema, TranscribeAudioOutputSchema } from '@/app/types';


export async function transcribeAudio(input: TranscribeAudioInput): Promise<TranscribeAudioOutput> {
  return transcribeAudioFlow(input);
}

const transcribeAudioPrompt = ai.definePrompt({
  name: 'transcribeAudioPrompt',
  input: {schema: TranscribeAudioInputSchema},
  output: {schema: TranscribeAudioOutputSchema},
  prompt: `Please transcribe the following audio.
{{media url=audioDataUri}}`,
});

const transcribeAudioFlow = ai.defineFlow(
  {
    name: 'transcribeAudioFlow',
    inputSchema: TranscribeAudioInputSchema,
    outputSchema: TranscribeAudioOutputSchema,
  },
  async input => {
    const {output} = await transcribeAudioPrompt(input);
    return output!;
  }
);
