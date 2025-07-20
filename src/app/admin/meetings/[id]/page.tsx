'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface MeetingDetail {
  id: number;
  title: string;
  createdAt: string;
  participants?: string[];
  summary: string;
  transcript: string;
  user: { id: number; email: string };
  actionItems: {
    id: number;
    text: string;
    assignee?: string;
    dueDate?: string;
    status: string;
    priority: string;
  }[];
  sentimentScore?: number;
  sentimentCategory?: 'Positive' | 'Neutral' | 'Negative';
  negativeSegments?: string[];
}

export default function AdminMeetingDetail() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDetail() {
      const res = await fetch(`/api/admin/meetings/${id}`);
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const data = await res.json();
      if (res.ok) setMeeting(data.meeting);
      setLoading(false);
    }
    fetchDetail();
  }, [id, router]);

  if (loading) {
    return (
      <main className="flex-1 p-4 md:p-8">
        <Skeleton className="h-10 w-48" />
      </main>
    );
  }

  if (!meeting) {
    return <main className="p-4">Meeting not found</main>;
  }

  return (
    <main className="flex-1 p-4 md:p-8 space-y-6">
      <Button variant="outline" onClick={() => router.back()} className="flex items-center gap-1"><ArrowLeft className="h-4 w-4"/>Back</Button>
      <Card>
        <CardHeader>
          <CardTitle>{meeting.title}</CardTitle>
          <CardDescription>Owner: {meeting.user.email} · {new Date(meeting.createdAt).toLocaleString()}</CardDescription>
          {meeting.sentimentCategory && (
            <p className="text-sm font-medium">Overall Sentiment: <span className={meeting.sentimentCategory === 'Positive' ? 'text-green-600' : meeting.sentimentCategory === 'Negative' ? 'text-red-600' : 'text-yellow-600'}>{meeting.sentimentCategory}</span> ({(meeting.sentimentScore ?? 0).toFixed(2)})</p>
          )}
        </CardHeader>
        <CardContent className="space-y-6">
          {meeting.participants && (
            <div>
              <h4 className="font-semibold">Participants</h4>
              <p>{meeting.participants.join(', ')}</p>
            </div>
          )}

          {meeting.summary && (
            <div>
              <h4 className="font-semibold">Summary</h4>
              <p className="whitespace-pre-wrap text-muted-foreground">
                {(() => {
                  const highlightSegments = (text: string, segments: string[] = []) => {
                    if (!segments.length) return text;
                    let highlighted = text;
                    segments.forEach(seg => {
                      if (!seg) return;
                      const escaped = seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                      const regex = new RegExp(escaped, 'gi');
                      highlighted = highlighted.replace(regex, match => `@@HL@@${match}@@END@@`);
                    });
                    return highlighted.split(/@@HL@@|@@END@@/g).map((part, idx) =>
                      (meeting.negativeSegments || []).includes(part) ? <span key={idx} className="text-red-600 font-semibold">{part}</span> : part
                    );
                  };
                  return highlightSegments(meeting.summary, meeting.negativeSegments || []);
                })()}
              </p>
            </div>
          )}

          {meeting.actionItems.length > 0 && (
            <div>
              <h4 className="font-semibold mb-2">Action Items</h4>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>Due</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {meeting.actionItems.map(ai => (
                    <TableRow key={ai.id}>
                      <TableCell>{ai.text}</TableCell>
                      <TableCell>{ai.assignee || '-'}</TableCell>
                      <TableCell>{ai.dueDate ? new Date(ai.dueDate).toLocaleDateString() : '-'}</TableCell>
                      <TableCell>{ai.status}</TableCell>
                      <TableCell>{ai.priority}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {meeting.transcript && (
            <div>
              <h4 className="font-semibold">Transcript</h4>
              <p className="whitespace-pre-wrap text-muted-foreground max-h-96 overflow-y-auto border p-2 rounded">
                {meeting.transcript}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
} 