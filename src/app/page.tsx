
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';
import { MeetingForm } from '@/components/meeting-form';
import { MeetingResults } from '@/components/meeting-results';
import type { Meeting, ActionItem } from './types';
import { analyzeTranscript, analyzeAudio } from './actions';

export default function Home() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  // State for meeting analysis
  const [title, setTitle] = useState('Weekly Sync - Project Falcon');
  const [transcript, setTranscript] = useState('');
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [participants, setParticipants] = useState<string[]>([]);
  const [analysisResult, setAnalysisResult] = useState<{
    summary: string;
    actionItems: ActionItem[];
    transcript: string;
    title: string;
    participants: string[];
    assignments: Record<string, string>;
    dueDates: Record<string, string>;
  } | null>(null);
  const [isEditingActionItems, setIsEditingActionItems] = useState(false);
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/profile');
        if (res.status === 401) {
          router.replace('/login');
          return;
        }
        setIsAuthenticated(true);
      } catch {
        router.replace('/login');
        return;
      } finally {
        setIsLoading(false);
      }
    }
    checkAuth();
  }, [router]);

  if (isLoading) return null;
  if (!isAuthenticated) return null;

  // Meeting analysis form logic (copied from original Home)
  const addParticipant = (name: string) => {
    if (name && !participants.includes(name)) {
      setParticipants([...participants, name]);
    }
  };
  const removeParticipant = (nameToRemove: string) => {
    setParticipants(participants.filter((name) => name !== nameToRemove));
  };
  const handleAssign = (actionItemId: string, assignee: string) => {
    if (!analysisResult) return;
    setAnalysisResult(prev => {
        if (!prev) return null;
        const newAssignments = { ...prev.assignments, [actionItemId]: assignee };
        return { ...prev, assignments: newAssignments };
    });
  };
  const handleDueDateChange = (actionItemId: string, dueDate: string | undefined) => {
    if (!analysisResult) return;
    setAnalysisResult(prev => {
        if (!prev) return null;
        const newDueDates = { ...prev.dueDates };
        if (dueDate) {
          newDueDates[actionItemId] = dueDate;
        } else {
          delete newDueDates[actionItemId];
        }
        return { ...prev, dueDates: newDueDates };
    });
  };
  const saveMeetingToLocalStorage = () => {
    if (!analysisResult) return;
    try {
      const existingMeetingsRaw = localStorage.getItem('meetings');
      let existingMeetings: Meeting[] = existingMeetingsRaw ? JSON.parse(existingMeetingsRaw) : [];
      const newMeeting: Meeting = {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        title: title,
        transcript: analysisResult.transcript,
        summary: analysisResult.summary,
        actionItems: analysisResult.actionItems,
        participants: analysisResult.participants,
        assignments: analysisResult.assignments,
        dueDates: analysisResult.dueDates,
      };
      existingMeetings.unshift(newMeeting);
      localStorage.setItem('meetings', JSON.stringify(existingMeetings));
    } catch (error) {
      // Optionally handle error
    }
  };
  const handleSaveActionItems = (newActionItems: ActionItem[]) => {
    if (!analysisResult) return;
    setAnalysisResult({ ...analysisResult, actionItems: newActionItems });
    setIsEditingActionItems(false);
  };

  const handleAnalyzeMeeting = async () => {
    setFormLoading(true);
    try {
      let result: any;
    if (audioFile) {
        // Convert audio file to data URI
        const fileToDataUri = (file: File): Promise<string> => {
          return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        };
        const audioDataUri = await fileToDataUri(audioFile);
        result = await analyzeAudio(audioDataUri, title, participants);
    } else {
        result = await analyzeTranscript(transcript, title, participants);
    }
    if (result.error) {
        setAnalysisResult(null);
        alert(result.error);
    } else {
         // Ensure all action items have a unique id
         const actionItemsWithIds = (result.actionItems || []).map((item: any) => ({
           ...item,
           id: item.id || crypto.randomUUID(),
         }));
         // Initialize assignments and dueDates from detected action items
         const initialAssignments: Record<string, string> = {};
         actionItemsWithIds.forEach((item: any) => {
           if (item.assignee) initialAssignments[item.id] = item.assignee;
         });
         setAnalysisResult({
           summary: result.summary,
           actionItems: actionItemsWithIds,
           transcript: audioFile && result.transcript ? result.transcript : transcript,
           title,
           participants,
           assignments: initialAssignments,
           dueDates: {},
         });
      }
    } catch (error) {
      setAnalysisResult(null);
      alert('An error occurred while analyzing the meeting.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8 animate-fade-in-up">
            <MeetingForm
              title={title}
              setTitle={setTitle}
              transcript={transcript}
              setTranscript={setTranscript}
              participants={participants}
              addParticipant={addParticipant}
              removeParticipant={removeParticipant}
              onSubmit={handleAnalyzeMeeting}
              isLoading={formLoading}
              audioFile={audioFile}
              setAudioFile={setAudioFile}
            />
            <MeetingResults
              analysisResult={analysisResult}
              participants={participants}
              assignments={analysisResult?.assignments || {}}
              dueDates={analysisResult?.dueDates || {}}
              handleAssign={handleAssign}
              handleDueDateChange={handleDueDateChange}
              isLoading={formLoading}
              isEditingActionItems={isEditingActionItems}
              setIsEditingActionItems={setIsEditingActionItems}
              onSaveActionItems={handleSaveActionItems}
              onSaveMeeting={saveMeetingToLocalStorage}
            />
          </div>
        </main>
      </div>
    </AppLayout>
  );
}
