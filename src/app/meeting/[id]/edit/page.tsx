
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useToast } from "@/hooks/use-toast";
import type { Meeting } from '@/app/types';
import { analyzeTranscript } from '@/app/actions';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Loader2, Save, Wand2 } from 'lucide-react';

export default function EditMeetingPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [title, setTitle] = useState('');
  const [transcript, setTranscript] = useState('');
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (typeof id !== 'string') {
      setLoading(false);
      return;
    }
    try {
      const savedMeetings = localStorage.getItem('meetings');
      if (savedMeetings) {
        const meetings: Meeting[] = JSON.parse(savedMeetings);
        const currentMeeting = meetings.find(m => m.id === id);
        if (currentMeeting) {
          setMeeting(currentMeeting);
          setTitle(currentMeeting.title);
          setTranscript(currentMeeting.transcript);
        } else {
          toast({ title: "Meeting not found", variant: "destructive" });
          router.push('/dashboard');
        }
      }
    } catch (error) {
      console.error("Failed to load meeting from localStorage", error);
      toast({ title: "Failed to load meeting", variant: "destructive" });
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  }, [id, router, toast]);

  const handleSaveChanges = async () => {
    if (!meeting || !transcript.trim()) {
      toast({
        title: "Transcript is required",
        description: "Please provide a transcript to analyze.",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    const result = await analyzeTranscript(transcript, title, meeting.participants || []);

    if (result.error) {
      toast({
        title: "Analysis Failed",
        description: result.error,
        variant: "destructive",
      });
      setIsSaving(false);
      return;
    }

    try {
      const savedMeetingsRaw = localStorage.getItem('meetings');
      let meetings: Meeting[] = savedMeetingsRaw ? JSON.parse(savedMeetingsRaw) : [];
      
      const meetingIndex = meetings.findIndex(m => m.id === id);
      
      if (meetingIndex !== -1 && result.summary && result.actionItems) {
        meetings[meetingIndex] = {
          ...meetings[meetingIndex],
          title: title,
          transcript: transcript,
          summary: result.summary,
          actionItems: result.actionItems.map(item => ({
              id: crypto.randomUUID(),
              text: item.text,
              status: 'Pending',
              priority: 'Medium',
              assignee: item.assignee,
          })),
           assignments: result.actionItems.reduce((acc, item) => {
              if (item.assignee) {
                acc[crypto.randomUUID()] = item.assignee;
              }
              return acc;
            }, {} as Record<string, string>),
        };
        localStorage.setItem('meetings', JSON.stringify(meetings));
        toast({ title: "Meeting Updated Successfully" });
        router.push(`/meeting/${id}`);
      } else {
         throw new Error("Could not find meeting to update or analysis failed.");
      }
    } catch (error) {
       console.error("Could not save meeting to localStorage", error);
       toast({
         title: "Failed to save changes",
         description: "An error occurred while saving the updated meeting.",
         variant: "destructive",
       });
    } finally {
        setIsSaving(false);
    }
  };

  if (loading) {
    return <AppLayout><LoadingSkeleton /></AppLayout>;
  }

  return (
    <AppLayout>
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-4xl mx-auto animate-fade-in-up">
          <Card>
            <CardHeader>
              <CardTitle>Edit Meeting</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <label htmlFor="title" className="font-medium">Meeting Title</label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={isSaving}
                />
              </div>
              <div className="space-y-2">
                 <label htmlFor="transcript" className="font-medium">Transcript</label>
                <Textarea
                  id="transcript"
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  className="h-96"
                  disabled={isSaving}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => router.back()} disabled={isSaving}>
                  Cancel
                </Button>
                <Button onClick={handleSaveChanges} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  {isSaving ? 'Re-analyzing...' : 'Update & Re-analyze'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </AppLayout>
  );
}

function LoadingSkeleton() {
    return (
        <div className="p-4 md:p-8 max-w-4xl mx-auto">
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-96 w-full" />
                    </div>
                     <div className="flex justify-end">
                        <Skeleton className="h-10 w-32" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
