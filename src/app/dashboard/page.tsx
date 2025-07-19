
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Meeting } from '@/app/types';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Trash2, Pencil, Eye, FileDown, Search } from 'lucide-react';
import { generateMeetingPdf } from '@/lib/pdf';

export default function DashboardPage() {
  const router = useRouter();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch('/api/profile');
        if (res.status === 401) {
          router.replace('/login');
          return;
        }
      } catch (error) {
        router.replace('/login');
        return;
      }
    }
    checkAuth();
  }, [router]);

  useEffect(() => {
    async function fetchMeetings() {
      try {
        const res = await fetch('/api/meetings');
        if (res.status === 401 || res.status === 403) {
          router.replace('/login');
          return;
        }
        const data = await res.json();
        if (res.ok) {
          setMeetings(data.meetings);
        } else {
          console.error(data.error);
        }
      } catch (error) {
        console.error('Failed to fetch meetings', error);
      } finally {
        setLoading(false);
      }
    }
    fetchMeetings();
  }, []);

  const deleteMeeting = async (id: string) => {
    try {
      const res = await fetch(`/api/meetings/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        console.error(data.error || 'Failed to delete meeting');
        return;
      }
      // Optimistically update UI
      setMeetings(prev => prev.filter(m => m.id !== id));
    } catch (error) {
      console.error('Failed to delete meeting', error);
    }
  }

  const downloadReport = (meeting: Meeting) => {
    generateMeetingPdf(meeting);
  };

  const filteredMeetings = meetings.filter(meeting => 
    meeting.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
     return <AppLayout><LoadingSkeleton /></AppLayout>;
  }

  return (
    <AppLayout>
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto animate-fade-in-up">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle>Meeting History</CardTitle>
                    <CardDescription>A list of your past analyzed meetings.</CardDescription>
                  </div>
                  <div className="relative w-full sm:max-w-xs">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                          placeholder="Search meetings..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10"
                      />
                  </div>
              </div>
            </CardHeader>
            <CardContent>
              {filteredMeetings.length === 0 ? (
                <div className="text-center py-12">
                   {meetings.length > 0 ? (
                    <p className="text-muted-foreground mb-4">No meetings found for your search.</p>
                  ) : (
                    <>
                      <p className="text-muted-foreground mb-4">You haven't analyzed any meetings yet.</p>
                      <Button asChild>
                        <Link href="/">Analyze New Meeting</Link>
                      </Button>
                    </>
                  )}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMeetings.map((meeting) => (
                      <TableRow key={meeting.id}>
                        <TableCell className="font-medium">{meeting.title}</TableCell>
                        <TableCell>
                          {new Date(meeting.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                           <Button variant="outline" size="icon" asChild>
                            <Link href={`/meeting/${meeting.id}`}>
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View</span>
                            </Link>
                          </Button>
                           <Button variant="outline" size="icon" asChild>
                            <Link href={`/meeting/${meeting.id}/edit`}>
                              <Pencil className="h-4 w-4" />
                               <span className="sr-only">Edit</span>
                            </Link>
                          </Button>
                          <Button variant="outline" size="icon" onClick={() => downloadReport(meeting)}>
                            <FileDown className="h-4 w-4" />
                            <span className="sr-only">Download PDF</span>
                          </Button>
                          <Button variant="destructive" size="icon" onClick={() => deleteMeeting(meeting.id)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </AppLayout>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-4 md:p-8">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
