
import {z} from 'zod';

export const DetectActionItemsInputSchema = z.object({
  transcript: z.string().describe('The transcript of the meeting.'),
  participants: z
    .array(z.string())
    .optional()
    .describe('A list of participants in the meeting.'),
});

export const DetectedActionItemSchema = z.object({
  text: z.string().describe('The description of the action item.'),
  assignee: z
    .string()
    .optional()
    .describe('The suggested assignee for the action item.'),
});

export const DetectActionItemsOutputSchema = z.object({
  actionItems: z
    .array(DetectedActionItemSchema)
    .describe('The action items detected from the meeting transcript.'),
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
      "An audio file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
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
export type DetectedActionItem = z.infer<typeof DetectedActionItemSchema>;

export type SummarizeMeetingInput = z.infer<typeof SummarizeMeetingInputSchema>;
export type SummarizeMeetingOutput = z.infer<
  typeof SummarizeMeetingOutputSchema
>;

export type TranscribeAudioInput = z.infer<typeof TranscribeAudioInputSchema>;
export type TranscribeAudioOutput = z.infer<typeof TranscribeAudioOutputSchema>;

export type ActionItemStatus = 'Pending' | 'In Progress' | 'Completed';
export type ActionItemPriority = 'Low' | 'Medium' | 'High';

export type SentimentCategory = 'Positive' | 'Neutral' | 'Negative';

export interface SentimentResult {
  score: number; // -1 (very negative) to 1 (very positive)
  category: SentimentCategory;
  negativeSegments: string[];
}

export interface ActionItem {
  id: string;
  text: string;
  status: ActionItemStatus;
  priority: ActionItemPriority;
  assignee?: string;
  dueDate?: string; // ISO string
}

export interface ManualNode {
  id: string;
  title: string;
  content: string;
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
  manualNodes?: ManualNode[];

  // Sentiment
  sentimentScore?: number;
  sentimentCategory?: SentimentCategory;
  negativeSegments?: string[];
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string; // as data URI
}

    