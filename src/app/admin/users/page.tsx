"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';

interface UserRow {
  id: number;
  name: string | null;
  email: string;
  createdAt: string;
}

export default function AdminUsersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserRow[]>([]);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const res = await fetch('/api/admin/users');
        if (res.status === 401) {
          router.replace('/admin/login');
          return;
        }
        if (res.status === 403) {
          router.replace('/login');
          return;
        }
        const data = await res.json();
        if (res.ok) {
          setUsers(data.users);
        } else {
          console.error(data.error);
        }
      } catch (err) {
        console.error('Failed to fetch users', err);
      } finally {
        setLoading(false);
      }
    }
    fetchUsers();
  }, [router]);

  if (loading) {
    return (
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto animate-fade-in-up">
          <Card>
            <CardHeader>
              <CardTitle>All Users</CardTitle>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full mt-2" />
              <Skeleton className="h-10 w-full mt-2" />
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto animate-fade-in-up">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Registered Users</CardTitle>
                <Button variant="outline" onClick={() => router.back()}>Back</Button>
              </div>
            </CardHeader>
            <CardContent>
              {users.length === 0 ? (
                <p className="text-muted-foreground">No users found.</p>
              ) : (
                <Table className="rounded-md overflow-hidden">
                  <TableHeader className="bg-secondary/20">
                    <TableRow>
                      <TableHead className="uppercase text-xs tracking-wider">ID</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider">User</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider">Email</TableHead>
                      <TableHead className="uppercase text-xs tracking-wider">Registered</TableHead>
                      <TableHead className="text-right uppercase text-xs tracking-wider">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => {
                      const initials = (u.name || u.email).split(' ').map(n => n[0]).slice(0,2).join('').toUpperCase();
                      return (
                        <TableRow key={u.id} className="hover:bg-secondary/10 transition-colors">
                          <TableCell className="font-medium">{u.id}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="text-xs bg-primary/20 text-primary-foreground font-semibold">{initials}</AvatarFallback>
                              </Avatar>
                              <span>{u.name || '-'}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">{u.email}</TableCell>
                          <TableCell>{new Date(u.createdAt).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <Button variant="destructive" size="icon" onClick={async () => {
                              if (!confirm('Delete this user?')) return;
                              const res = await fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' });
                              if (res.ok) {
                                setUsers(prev => prev.filter(user => user.id !== u.id));
                              } else {
                                const data = await res.json();
                                alert(data.error || 'Failed');
                              }
                            }}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      )})}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
  );
} 