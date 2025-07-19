"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AdminDashboard() {

  return (
    <main className="flex-1 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8 animate-fade-in-up">
        <Card>
          <CardHeader>
            <CardTitle>Admin Dashboard</CardTitle>
            <CardDescription>
              Manage users, meetings, and application settings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Button asChild variant="outline" className="h-24 text-lg font-medium">
                <Link href="/admin/users">Manage Users</Link>
              </Button>
              {/* Placeholder for future admin tools */}
              <Button asChild variant="outline" className="h-24 text-lg font-medium">
                <Link href="/admin/statistics">View Statistics</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
} 