'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, CalendarCheck2, ListTodo } from 'lucide-react';

interface StatsResp {
  userCount: number;
  meetingCount: number;
  actionItemCount: number;
  latestMeetings: {
    id: number;
    title: string;
    createdAt: string;
    user: { email: string };
  }[];
}

export default function AdminStatsPage() {
  const router = useRouter();
  const [stats, setStats] = useState<StatsResp | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const res = await fetch('/api/admin/stats');
      if (res.status === 401) {
        router.replace('/admin/login');
        return;
      }
      const data = await res.json();
      if (res.ok) setStats(data.stats);
      setLoading(false);
    }
    fetchStats();
  }, [router]);

  if (loading) {
    return <main className="p-8"><Skeleton className="h-10 w-48"/></main>;
  }

  if (!stats) return <main className="p-8">Failed to load stats</main>;

  return (
    <main className="flex-1 p-4 md:p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Users</CardTitle>
            <Users className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="text-3xl font-bold">{stats.userCount}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Meetings</CardTitle>
            <CalendarCheck2 className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="text-3xl font-bold">{stats.meetingCount}</CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Action Items</CardTitle>
            <ListTodo className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="text-3xl font-bold">{stats.actionItemCount}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Meetings</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.latestMeetings.length === 0 ? (
            <p className="text-muted-foreground">No recent meetings.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>User</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stats.latestMeetings.map(m => (
                  <TableRow key={m.id}>
                    <TableCell>{m.id}</TableCell>
                    <TableCell>{m.title}</TableCell>
                    <TableCell>{m.user.email}</TableCell>
                    <TableCell>{new Date(m.createdAt).toLocaleDateString()}</TableCell>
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