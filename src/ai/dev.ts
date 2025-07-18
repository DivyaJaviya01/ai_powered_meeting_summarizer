import { config } from 'dotenv';
config();

import '@/ai/flows/detect-action-items.ts';
import '@/ai/flows/summarize-meeting.ts';
import '@/ai/flows/transcribe-audio.ts';
