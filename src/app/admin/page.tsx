"use client";

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, History, Smile, ListTodo } from 'lucide-react';

type Stats = {
  userCount: number;
  meetingCount: number;
  pendingActionCount: number;
  avgSentimentScore: number | null;
  avgSentimentCategory: 'Positive' | 'Neutral' | 'Negative' | 'N/A';
  latestMeetings: { id: number; title: string; createdAt: string; user: { email: string } }[];
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch('/api/admin/stats');
        if (!res.ok) return;
        const data = await res.json();
        setStats(data.stats);
      } catch (err) {
        console.error('Failed to load stats');
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const CardSkeleton = () => (
    <div className="h-32 rounded-lg bg-muted/30 animate-pulse" />
  );

  return (
    <main className="flex-1 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-fade-in-up">
        {/* Welcome Banner */}
        <Card className="bg-card-gradient border-primary/30">
          <CardContent className="py-6 text-lg font-medium flex items-center gap-2">
            <span className="text-2xl">👋</span> Welcome back, <span className="font-semibold">Admin</span>! Here's a quick overview of your platform.
          </CardContent>
        </Card>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : (
            stats && (
              <>
                <Card className="bg-card-gradient border-border/40">
                  <CardContent className="p-6 flex items-center gap-4">
                    <Users className="w-8 h-8 text-primary shrink-0" />
                    <div>
                      <p className="text-2xl font-bold">{stats.userCount}</p>
                      <p className="text-sm text-muted-foreground">Total Users</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card-gradient border-border/40">
                  <CardContent className="p-6 flex items-center gap-4">
                    <History className="w-8 h-8 text-primary shrink-0" />
                    <div>
                      <p className="text-2xl font-bold">{stats.meetingCount}</p>
                      <p className="text-sm text-muted-foreground">Total Meetings</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card-gradient border-border/40">
                  <CardContent className="p-6 flex items-center gap-4">
                    <Smile className="w-8 h-8 text-primary shrink-0" />
                    <div>
                      <p className="text-2xl font-bold">{stats.avgSentimentCategory}</p>
                      <p className="text-sm text-muted-foreground">Average Sentiment</p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-card-gradient border-border/40">
                  <CardContent className="p-6 flex items-center gap-4">
                    <ListTodo className="w-8 h-8 text-primary shrink-0" />
                    <div>
                      <p className="text-2xl font-bold">{stats.pendingActionCount}</p>
                      <p className="text-sm text-muted-foreground">Pending Actions</p>
                    </div>
                  </CardContent>
                </Card>
              </>
            )
          )}
        </div>

        {/* Recent Activity */}
        {stats && stats.latestMeetings.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Meetings</CardTitle>
              <CardDescription>Latest meetings created across the platform.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.latestMeetings.map(m => (
                <div key={m.id} className="flex justify-between items-center text-sm bg-secondary/20 p-3 rounded-md">
                  <div className="flex-1">
                    <p className="font-medium text-foreground truncate max-w-xs sm:max-w-none">{m.title}</p>
                    <p className="text-muted-foreground text-xs">by {m.user.email}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleDateString()}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Existing Buttons */}
        <Card>
          <CardHeader>
            <CardTitle>Admin Tools</CardTitle>
            <CardDescription>Quick access to common admin functions.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button asChild variant="outline" className="h-16 text-base font-medium">
                <Link href="/admin/users">Manage Users</Link>
              </Button>
              <Button asChild variant="outline" className="h-16 text-base font-medium">
                <Link href="/admin/statistics">View Statistics</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
} 