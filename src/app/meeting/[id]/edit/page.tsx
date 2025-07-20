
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
    async function fetchMeeting() {
      try {
        const res = await fetch(`/api/meetings/${id}`);
        const data = await res.json();
        if (res.ok) {
          let parsedManualNodes: Meeting['manualNodes'] = [];
          try {
            parsedManualNodes = data.manualNotes ? JSON.parse(data.manualNotes) : [];
          } catch (err) {
            console.error('Failed to parse manual notes', err);
          }
          const meetingObj: Meeting = { ...data, manualNodes: parsedManualNodes };
          setMeeting(meetingObj);
          setTitle(meetingObj.title);
          setTranscript(meetingObj.transcript);
        } else {
          toast({ title: data.error || 'Failed to load meeting', variant: 'destructive' });
          router.push('/dashboard');
        }
      } catch (error) {
        console.error('Failed to load meeting', error);
        toast({ title: 'Failed to load meeting', variant: 'destructive' });
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchMeeting();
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
      if (!result.summary || !result.actionItems) {
        throw new Error('Analysis did not return expected data');
      }

      const res = await fetch(`/api/meetings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          transcript,
          summary: result.summary,
          participants: meeting.participants,
          manualNotes: JSON.stringify(meeting.manualNodes || []),
          sentimentScore: result.sentimentScore,
          sentimentCategory: result.sentimentCategory,
          negativeSegments: result.negativeSegments,
          actionItems: result.actionItems.map(item => ({
            text: item.text,
            assignee: item.assignee,
            status: 'Pending',
            priority: 'Medium',
            dueDate: undefined,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update meeting');
      }

      toast({ title: 'Meeting Updated Successfully' });
      router.push(`/meeting/${id}`);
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
