
'use client';

import { useState, useEffect, useRef } from 'react';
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
          setProfile((prev) => ({ ...prev, name: data.name, email: data.email }));
        } else {
          // fallback to localStorage or default
          const savedProfile = localStorage.getItem('userProfile');
          if (savedProfile) {
            setProfile(JSON.parse(savedProfile));
          } else {
            setProfile(defaultProfile);
          }
        }
      } catch (error) {
        // fallback to localStorage or default
        const savedProfile = localStorage.getItem('userProfile');
        if (savedProfile) {
          setProfile(JSON.parse(savedProfile));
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
        setProfile(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };


  const handleSaveChanges = async () => {
    setIsSaving(true);
    
    if (password && password !== confirmPassword) {
      toast({
        title: "Passwords do not match",
        variant: "destructive",
      });
      setIsSaving(false);
      return;
    }

    try {
      localStorage.setItem('userProfile', JSON.stringify(profile));
      // In a real app, you would also save the password here
      if (password) {
         console.log("Password updated (simulation)");
      }
      toast({ title: "Profile Updated Successfully" });
    } catch (error) {
       console.error("Could not save profile to localStorage", error);
       toast({
         title: "Failed to save profile",
         description: "An error occurred while saving.",
         variant: "destructive",
       });
    } finally {
        setIsSaving(false);
        setPassword('');
        setConfirmPassword('');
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

  const getInitials = (name: string) => {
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
                    <AvatarImage src={profile.avatar} alt={profile.name} />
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

              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="name" className="font-medium">Full Name</label>
                  <Input
                    id="name"
                    name="name"
                    value={profile.name}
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
                    value={profile.email}
                    onChange={handleProfileChange}
                    disabled={isSaving}
                  />
                </div>
              </div>
              
              <Separator />

               <div className="space-y-4">
                 <h3 className="text-lg font-medium">Change Password</h3>
                 <div className="space-y-2">
                    <label htmlFor="password">New Password</label>
                    <Input
                      id="password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isSaving}
                    />
                 </div>
                 <div className="space-y-2">
                    <label htmlFor="confirmPassword">Confirm New Password</label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      disabled={isSaving}
                    />
                 </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button onClick={handleSaveChanges} disabled={isSaving}>
                  {isSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </AppLayout>
  );
}
