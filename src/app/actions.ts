
'use server';

import { summarizeMeeting } from '@/ai/flows/summarize-meeting';
import { detectActionItems } from '@/ai/flows/detect-action-items';
import { analyzeSentiment } from '@/ai/flows/analyze-sentiment';
import { transcribeAudio } from '@/ai/flows/transcribe-audio';

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    if (error.message.includes('429')) {
      return 'You have sent too many requests. Please wait a while and try again.';
    }
    if (error.message.includes('503') && error.message.toLowerCase().includes('model is overloaded')) {
      return 'The AI model is currently busy. Please try again in a few moments.';
    }
    return error.message;
  }
  return 'An unknown error occurred.';
}

export async function analyzeTranscript(transcript: string, title: string, participants: string[]) {
  if (!transcript) {
    return { error: 'Transcript is required.' };
  }

  try {
    const [summaryResult, actionItemsResult, sentimentResult] = await Promise.all([
      summarizeMeeting({ transcript }),
      detectActionItems({ transcript, participants }),
      analyzeSentiment({ transcript }),
    ]);

    return {
      summary: summaryResult.summary,
      actionItems: actionItemsResult.actionItems,
      sentimentScore: sentimentResult.score,
      sentimentCategory: sentimentResult.category,
      negativeSegments: sentimentResult.negativeSegments,
    };
  } catch (error) {
    console.error('Error analyzing transcript:', error);
    return { error: `Failed to analyze transcript: ${getErrorMessage(error)}` };
  }
}


export async function analyzeAudio(audioDataUri: string, title: string, participants: string[]) {
  if (!audioDataUri) {
    return { error: 'Audio file is required.' };
  }

  try {
    const { transcript } = await transcribeAudio({ audioDataUri });
    if (!transcript) {
      return { error: 'Could not transcribe audio. The file might be empty or in an unsupported format.' };
    }
    
    const analysis = await analyzeTranscript(transcript, title, participants);
    
    return { ...analysis, transcript };
  } catch (error) {
    console.error('Error analyzing audio:', error);
    return { error: `Failed to analyze audio: ${getErrorMessage(error)}` };
  }
}
