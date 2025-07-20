import { ai } from '@/ai/genkit';
import { z } from 'zod';
import type { SentimentResult } from '@/app/types';

const AnalyzeSentimentInputSchema = z.object({
  transcript: z.string().describe('The transcript of the meeting.'),
});

const SentimentResultSchema = z.object({
  score: z.number().min(-1).max(1).describe('Overall sentiment score ranging from -1 (negative) to 1 (positive)'),
  category: z.enum(['Positive', 'Neutral', 'Negative']).describe('Overall sentiment category'),
  negativeSegments: z
    .array(z.string())
    .describe('Sentences or phrases from the transcript that are negative or conflicting'),
});

export async function analyzeSentiment(input: { transcript: string }): Promise<SentimentResult> {
  return analyzeSentimentFlow(input);
}

const sentimentPrompt = ai.definePrompt({
  name: 'sentimentPrompt',
  input: { schema: AnalyzeSentimentInputSchema },
  output: { schema: SentimentResultSchema },
  prompt: `You are an expert sentiment analysis assistant.

Given the meeting transcript below, analyse the overall emotional tone and respond with JSON containing:
- "score": a number between -1 (very negative) and 1 (very positive).
- "category": one of Positive, Neutral, or Negative based on the score.
- "negativeSegments": an array of the most negative or conflicting sentences / phrases. Limit to the 5 most relevant items.

Return ONLY valid JSON that matches the schema.

Transcript:
"""
{{transcript}}
"""`,
});

const analyzeSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeSentimentFlow',
    inputSchema: AnalyzeSentimentInputSchema,
    outputSchema: SentimentResultSchema,
  },
  async input => {
    const { output } = await sentimentPrompt(input);
    return output!;
  }
); 