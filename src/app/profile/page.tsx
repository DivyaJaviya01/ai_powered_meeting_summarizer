
'use client';

import { useState, useEffect, useRef } from 'react';
import bcrypt from 'bcryptjs';
import { useToast } from '@/hooks/use-toast';
import type { UserProfile } from '@/app/types';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Save, User, Upload } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { useRouter } from 'next/navigation';

const defaultProfile: UserProfile = {
  name: 'Alex Doe',
  email: 'alex.doe@example.com',
  avatar: '',
};

export default function ProfilePage() {
  const { toast } = useToast();
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // useEffect for fetching profile, with [router] as dependency
  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch('/api/profile');
        if (res.status === 401) {
          router.replace('/login');
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setProfile((prev) => ({
            ...prev,
            name: data.name ?? '',
            email: data.email ?? '',
            avatar: data.avatar ?? '',
          }));
        } else {
          // fallback to localStorage or default
          const savedProfile = localStorage.getItem('userProfile');
          if (savedProfile) {
            const parsed = JSON.parse(savedProfile);
            setProfile({
              ...defaultProfile,
              ...parsed,
              name: parsed.name ?? '',
              email: parsed.email ?? '',
              avatar: parsed.avatar ?? '',
            });
          } else {
            setProfile(defaultProfile);
          }
        }
      } catch (error) {
        // fallback to localStorage or default
        const savedProfile = localStorage.getItem('userProfile');
        if (savedProfile) {
          const parsed = JSON.parse(savedProfile);
          setProfile({
            ...defaultProfile,
            ...parsed,
            name: parsed.name ?? '',
            email: parsed.email ?? '',
            avatar: parsed.avatar ?? '',
          });
        } else {
          setProfile(defaultProfile);
        }
      }
    }
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setProfile(prev => ({ ...prev, avatar: base64 }));
        // Clear the file input so the same file can be re-uploaded
        if (fileInputRef.current) fileInputRef.current.value = '';
      };
      reader.readAsDataURL(file);
    }
  };


  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      // Validate email
      if (!profile.email || !profile.email.includes('@')) {
        toast({ title: 'Invalid email address', variant: 'destructive' });
        setIsSaving(false);
        return;
      }
      // Validate name
      if (!profile.name || profile.name.trim().length < 2) {
        toast({ title: 'Name is too short', variant: 'destructive' });
        setIsSaving(false);
        return;
      }
      // Update profile (name, email, avatar)
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profile.name, email: profile.email, avatar: profile.avatar }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Failed to update profile', variant: 'destructive' });
        setIsSaving(false);
        return;
      }
      setProfile((prev) => ({ ...prev, name: data.name, email: data.email, avatar: data.avatar }));
      toast({ title: 'Profile Updated Successfully' });
    } catch (error) {
      toast({ title: 'Failed to update profile', variant: 'destructive' });
    } finally {
      setIsSaving(false);
    }
  };

  // Password change logic
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const handleChangePassword = async () => {
    setIsChangingPassword(true);
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast({ title: 'All password fields are required', variant: 'destructive' });
      setIsChangingPassword(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast({ title: 'New passwords do not match', variant: 'destructive' });
      setIsChangingPassword(false);
      return;
    }
    if (newPassword.length < 6) {
      toast({ title: 'New password must be at least 6 characters', variant: 'destructive' });
      setIsChangingPassword(false);
      return;
    }
    try {
      const res = await fetch('/api/profile/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Failed to change password', variant: 'destructive' });
        setIsChangingPassword(false);
        return;
      }
      toast({ title: 'Password updated successfully' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      toast({ title: 'Failed to change password', variant: 'destructive' });
    } finally {
      setIsChangingPassword(false);
    }
  };
  
  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
      toast({ title: 'Logged out successfully' });
      setTimeout(() => router.push('/login'), 1000);
    } catch (error) {
      toast({ title: 'Logout failed', variant: 'destructive' });
    }
  };

  const getInitials = (name: string | undefined | null) => {
    if (!name) return '';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <AppLayout>
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-2xl mx-auto animate-fade-in-up">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>User Profile</CardTitle>
                <CardDescription>Manage your account settings and profile information.</CardDescription>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </CardHeader>
            <CardContent className="space-y-8">
               <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={profile.avatar ?? ''} alt={profile.name} />
                    <AvatarFallback>{getInitials(profile.name)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-grow">
                     <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                        <Upload className="mr-2 h-4 w-4" />
                        Change Picture
                     </Button>
                     <p className="text-xs text-muted-foreground mt-2">PNG, JPG, GIF up to 5MB.</p>
                     <Input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/png, image/jpeg, image/gif"
                        onChange={handleFileChange}
                     />
                  </div>
               </div>
               
               <Separator />

              <form onSubmit={e => { e.preventDefault(); handleSaveChanges(); }} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="font-medium">Full Name</label>
                  <Input
                    id="name"
                    name="name"
                    value={profile.name ?? ''}
                    onChange={handleProfileChange}
                    disabled={isSaving}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="email" className="font-medium">Email Address</label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={profile.email ?? ''}
                    onChange={handleProfileChange}
                    disabled={isSaving}
                  />
                </div>
                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </form>
              <Separator />

              <form onSubmit={e => { e.preventDefault(); handleChangePassword(); }} className="space-y-4">
                <h3 className="text-lg font-medium">Change Password</h3>
                <div className="space-y-2">
                  <label htmlFor="currentPassword">Current Password</label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    disabled={isChangingPassword}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="newPassword">New Password</label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    disabled={isChangingPassword}
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="confirmNewPassword">Confirm New Password</label>
                  <Input
                    id="confirmNewPassword"
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    disabled={isChangingPassword}
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <Button type="submit" disabled={isChangingPassword}>
                    {isChangingPassword ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    {isChangingPassword ? 'Changing...' : 'Change Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </AppLayout>
  );
}
