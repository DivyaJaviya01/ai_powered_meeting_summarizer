
import {z} from 'zod';

export const DetectActionItemsInputSchema = z.object({
  transcript: z
    .string()
    .describe('The transcript of the meeting.'),
});

export const DetectActionItemsOutputSchema = z.object({
  actionItems: z.array(z.string()).describe('The action items detected from the meeting transcript.'),
});

export const SummarizeMeetingInputSchema = z.object({
  transcript: z.string().describe('The transcript of the meeting.'),
});

export const SummarizeMeetingOutputSchema = z.object({
  summary: z.string().describe('The summary of the meeting.'),
});

export const TranscribeAudioInputSchema = z.object({
  audioDataUri: z
    .string()
    .describe(
      "An audio file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});

export const TranscribeAudioOutputSchema = z.object({
  transcript: z.string().describe('The transcript of the audio.'),
});


export type DetectActionItemsInput = z.infer<
  typeof DetectActionItemsInputSchema
>;
export type DetectActionItemsOutput = z.infer<
  typeof DetectActionItemsOutputSchema
>;

export type SummarizeMeetingInput = z.infer<typeof SummarizeMeetingInputSchema>;
export type SummarizeMeetingOutput = z.infer<
  typeof SummarizeMeetingOutputSchema
>;

export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export interface ActionItem {
  id: string;
  text: string;
}

export interface Meeting {
  id: string;
  title: string;
  transcript: string;
  summary: string;
  actionItems: ActionItem[];
  createdAt: string; // Using ISO string for localStorage
  participants?: string[];
  assignments?: Record<string, string>; // key is ActionItem.id
  dueDates?: Record<string, string>; // key is ActionItem.id, value is ISO date string
}
