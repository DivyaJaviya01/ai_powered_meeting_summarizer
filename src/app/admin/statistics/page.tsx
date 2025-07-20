'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Users, CalendarCheck2, ListTodo, PieChart as PieIcon, BarChart2 } from 'lucide-react';
import { ChartContainer } from '@/components/ui/chart';
import { Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer, BarChart } from 'recharts';

interface StatsResp {
  userCount: number;
  meetingCount: number;
  actionItemCount: number;
  pendingActionCount: number;
  avgSentimentScore: number | null;
  avgSentimentCategory: string;
  sentimentDistribution: Record<'Positive' | 'Neutral' | 'Negative', number>;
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
        <Card className="bg-card-gradient border-border/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Users</CardTitle>
            <Users className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="text-3xl font-bold">{stats.userCount}</CardContent>
        </Card>
        <Card className="bg-card-gradient border-border/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Meetings</CardTitle>
            <CalendarCheck2 className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="text-3xl font-bold">{stats.meetingCount}</CardContent>
        </Card>
        <Card className="bg-card-gradient border-border/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>Action Items</CardTitle>
            <ListTodo className="h-6 w-6 text-primary" />
          </CardHeader>
          <CardContent className="text-3xl font-bold">{stats.actionItemCount}</CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="bg-card-gradient border-border/30">
          <CardHeader className="flex items-center gap-2 pb-4">
            <BarChart2 className="h-5 w-5 text-primary" />
            <CardTitle>Platform Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[{ name: 'Metrics', Users: stats.userCount, Meetings: stats.meetingCount, Actions: stats.pendingActionCount }]}> 
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Tooltip
                    cursor={{ fill: 'hsla(0,0%,100%,0.04)' }}
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))', fontSize: '0.75rem' }}
                    itemStyle={{ color: 'inherit' }}
                    labelStyle={{ color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}
                  />
                  <Bar dataKey="Users" fill="#38BDF8" radius={[4,4,0,0]} activeBar={{ style: { fill: '#7DD3FC' } }} />
                  <Bar dataKey="Meetings" fill="#8B5CF6" radius={[4,4,0,0]} activeBar={{ style: { fill: '#C4B5FD' } }} />
                  <Bar dataKey="Actions" fill="#F59E0B" radius={[4,4,0,0]} activeBar={{ style: { fill: '#FBBF24' } }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card-gradient border-border/30">
          <CardHeader className="flex items-center gap-2 pb-4">
            <PieIcon className="h-5 w-5 text-primary" />
            <CardTitle>Sentiment Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={Object.entries(stats.sentimentDistribution).map(([k,v])=>({name:k,value:v}))} dataKey="value" nameKey="name" outerRadius={90} innerRadius={50} label>
                    <Cell name="Positive" fill="#10b981" />
                    <Cell name="Neutral" fill="#eab308" />
                    <Cell name="Negative" fill="#ef4444" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-card-gradient border-border/30">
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