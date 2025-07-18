
"use client";

import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { analyzeTranscript, analyzeAudio } from "./actions";
import { Header } from "@/components/header";
import { MeetingForm } from "@/components/meeting-form";
import { MeetingResults } from "@/components/meeting-results";
import { AppLayout } from "@/components/app-layout";
import { useRouter } from "next/navigation";
import type { Meeting } from "./types";
import type { ActionItem, DetectedActionItem } from "./types";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [title, setTitle] = useState("Weekly Sync - Project Falcon");
  const [transcript, setTranscript] = useState(
    "Alice: OK, team, let's kick off the weekly sync. Project Falcon is on track. Bob, any updates from the design team?\nBob: Yes, the new mockups for the landing page are ready for review. I'll need feedback by end of day tomorrow.\nCarol: I'll review them. Also, I've noticed a bug in the current staging build, I'll create a ticket for it.\nAlice: Great. Bob, please share the link to the mockups in the channel. Carol, please assign the bug ticket to the dev team. That's all for today."
  );
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [participants, setParticipants] = useState<string[]>(["Alice", "Bob", "Carol"]);
  
  const [analysisResult, setAnalysisResult] = useState<{
    id: string;
    summary: string;
    actionItems: ActionItem[];
    transcript: string;
    title: string;
    participants: string[];
    assignments: Record<string, string>;
    dueDates: Record<string, string>;
  } | null>(null);

  const [isEditingActionItems, setIsEditingActionItems] = useState(false);
  
  const { toast } = useToast();
  const router = useRouter();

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


  const fileToDataUri = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const saveMeetingToLocalStorage = () => {
    if (!analysisResult) return;
    try {
      const existingMeetingsRaw = localStorage.getItem('meetings');
      let existingMeetings: Meeting[] = existingMeetingsRaw ? JSON.parse(existingMeetingsRaw) : [];
      
      const newMeeting: Meeting = {
        id: analysisResult.id,
        createdAt: new Date().toISOString(),
        title: title, // Use the current title from state
        transcript: analysisResult.transcript,
        summary: analysisResult.summary,
        actionItems: analysisResult.actionItems,
        participants: analysisResult.participants,
        assignments: analysisResult.assignments,
        dueDates: analysisResult.dueDates,
      };

      existingMeetings.unshift(newMeeting);
      
      localStorage.setItem('meetings', JSON.stringify(existingMeetings));
      toast({ title: "Meeting Saved", description: "The meeting has been saved to your dashboard." });

    } catch (error) {
      console.error("Could not save meeting to localStorage", error);
      toast({
        title: "Could not save meeting history",
        description: "Your browser's local storage might be full or disabled.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = async () => {
    if (!transcript.trim() && !audioFile) {
      toast({
        title: "No input provided",
        description: "Please paste a meeting transcript, upload an audio file, or record audio.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    setAnalysisResult(null);
    setIsEditingActionItems(false);
    let finalTranscript = transcript;

    let result: { summary?: string; actionItems?: DetectedActionItem[]; transcript?: string; error?: string };

    if (audioFile) {
      try {
        const audioDataUri = await fileToDataUri(audioFile);
        result = await analyzeAudio(audioDataUri, title, participants);
        if (result.transcript) {
          setTranscript(result.transcript);
          finalTranscript = result.transcript;
        }
      } catch (error) {
        result = { error: "Failed to read audio file." };
      }
    } else {
      result = await analyzeTranscript(finalTranscript, title, participants);
    }

    if (result.error) {
      toast({
        title: "Analysis Failed",
        description: result.error,
        variant: "destructive",
      });
    } else {
      if (result.summary && result.actionItems) {
        const newActionItems: ActionItem[] = result.actionItems.map((item): ActionItem => ({
          id: crypto.randomUUID(),
          text: item.text,
          status: 'Pending',
          priority: 'Medium',
          assignee: item.assignee,
        }));
        
        const newAssignments = newActionItems.reduce((acc, item) => {
          if (item.assignee) {
            acc[item.id] = item.assignee;
          }
          return acc;
        }, {} as Record<string, string>);

         setAnalysisResult({
          id: Date.now().toString(),
          summary: result.summary,
          actionItems: newActionItems,
          transcript: finalTranscript,
          title: title,
          participants: participants,
          assignments: newAssignments,
          dueDates: {},
        });
      }
    }
    
    setIsLoading(false);
  };

  const handleAudioFileChange = (file: File | null) => {
    setAudioFile(file);
    if (file) {
      setTranscript(""); // Clear transcript when audio is selected
    }
  };

  const handleSaveActionItems = (newActionItems: ActionItem[]) => {
    if (!analysisResult) return;
    setAnalysisResult({ ...analysisResult, actionItems: newActionItems });
    setIsEditingActionItems(false);
    toast({ title: "Action items updated." });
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
              onSubmit={handleSubmit}
              isLoading={isLoading}
              audioFile={audioFile}
              setAudioFile={handleAudioFileChange}
            />
            
            <MeetingResults
              analysisResult={analysisResult}
              participants={participants}
              assignments={analysisResult?.assignments || {}}
              dueDates={analysisResult?.dueDates || {}}
              handleAssign={handleAssign}
              handleDueDateChange={handleDueDateChange}
              isLoading={isLoading}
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
