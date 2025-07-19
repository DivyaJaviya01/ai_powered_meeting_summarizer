'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { CalendarCheck2, FileText, ListTodo } from 'lucide-react';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';

interface Stats {
  meetingCount: number;
  actionItemCount: number;
  completedItems: number;
}

export default function AnalysisPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const res = await fetch('/api/stats');
      if (res.status === 401) {
        router.replace('/login');
        return;
      }
      const data = await res.json();
      if (res.ok) setStats(data.stats);
      setLoading(false);
    }
    fetchStats();
  }, [router]);

  if (loading) return <main className="p-8"><Skeleton className="h-10 w-48" /></main>;
  if (!stats) return <main className="p-8">Failed to load</main>;

  const completionRate = stats.actionItemCount === 0 ? 0 : Math.round((stats.completedItems / stats.actionItemCount) * 100);

  return (
    <AppLayout>
      <Header />
      <main className="flex-1 p-4 md:p-8">
       <div className="max-w-7xl mx-auto animate-fade-in-up space-y-8">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <CardTitle>Your Analysis</CardTitle>
                <CardDescription>High-level overview of your activity.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>Meetings</CardTitle>
                  <CalendarCheck2 className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent className="text-3xl font-bold">{stats.meetingCount}</CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>Action Items</CardTitle>
                  <FileText className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent className="text-3xl font-bold">{stats.actionItemCount}</CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle>Completion %</CardTitle>
                  <ListTodo className="h-5 w-5 text-primary" />
                </CardHeader>
                <CardContent className="text-3xl font-bold">{completionRate}%</CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
       </div>
      </main>
    </AppLayout>
  );
} 