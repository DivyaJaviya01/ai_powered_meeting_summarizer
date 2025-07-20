'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Trash2, Eye } from 'lucide-react';

interface MeetingRow {
  id: number;
  title: string;
  createdAt: string;
  user: { id: number; email: string };
  _count: { actionItems: number };
  sentimentCategory?: 'Positive' | 'Neutral' | 'Negative';
  sentimentScore?: number;
}

export default function AdminMeetingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState<MeetingRow[]>([]);

  useEffect(() => {
    async function fetchMeetings() {
      const res = await fetch('/api/admin/meetings');
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const data = await res.json();
      if (res.ok) setMeetings(data.meetings);
      setLoading(false);
    }
    fetchMeetings();
  }, [router]);

  if (loading) {
    return (
      <main className="flex-1 p-4 md:p-8">
        <Card><CardHeader><CardTitle>All Meetings</CardTitle></CardHeader><CardContent><Skeleton className="h-10 w-full"/></CardContent></Card>
      </main>
    );
  }

  return (
    <main className="flex-1 p-4 md:p-8">
      <Card>
        <CardHeader>
          <CardTitle>All Meetings</CardTitle>
        </CardHeader>
        <CardContent>
          {meetings.length === 0 ? (
            <p className="text-muted-foreground">No meetings found.</p>
          ) : (
            <Table className="rounded-md overflow-hidden">
              <TableHeader className="bg-secondary/20">
                <TableRow>
                  <TableHead className="uppercase text-xs tracking-wider">ID</TableHead>
                  <TableHead className="uppercase text-xs tracking-wider">Title</TableHead>
                  <TableHead className="uppercase text-xs tracking-wider">User Email</TableHead>
                  <TableHead className="uppercase text-xs tracking-wider">Date</TableHead>
                  <TableHead className="uppercase text-xs tracking-wider">Items</TableHead>
                  <TableHead className="uppercase text-xs tracking-wider">Sentiment</TableHead>
                  <TableHead className="text-right uppercase text-xs tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {meetings.map(m => (
                  <TableRow key={m.id} className="hover:bg-secondary/10 transition-colors">
                    <TableCell className="font-medium">{m.id}</TableCell>
                    <TableCell>{m.title}</TableCell>
                    <TableCell className="text-muted-foreground">{m.user.email}</TableCell>
                    <TableCell>{new Date(m.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>{m._count.actionItems}</TableCell>
                    <TableCell>
                      {m.sentimentCategory ? (
                        <span className={
                          m.sentimentCategory === 'Positive' ? 'text-green-600' :
                          m.sentimentCategory === 'Negative' ? 'text-red-600' : 'text-yellow-600'
                        }>
                          {m.sentimentCategory} {m.sentimentScore !== undefined && `(${m.sentimentScore.toFixed(2)})`}
                        </span>
                      ) : (
                        'N/A'
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="icon" asChild>
                         <a href={`/admin/meetings/${m.id}`}><Eye className="h-4 w-4"/></a>
                      </Button>
                      <Button variant="destructive" size="icon" onClick={async () => {
                        if (!confirm('Delete this meeting?')) return;
                        const res = await fetch(`/api/admin/meetings/${m.id}`, { method: 'DELETE' });
                        if (res.ok) setMeetings(prev => prev.filter(meet => meet.id !== m.id));
                        else alert('Failed');
                      }}><Trash2 className="h-4 w-4"/></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
} 