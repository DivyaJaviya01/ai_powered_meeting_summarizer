'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Shield, ArrowLeft } from 'lucide-react';
import MeteorShower from '@/components/meteor-shower';
import Image from 'next/image';
import LogoPNG from '@/components/logo.png';

// Separate component that uses useSearchParams
const LoginFormWithParams = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();
  const backRoute = searchParams.get('from') === 'signup' ? '/signup' : '/login';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!email || !password) {
      setError('Email and password are required.');
      return;
    }
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: 'admin' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed.');
      } else {
        router.replace(data.redirect || '/admin');
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    }
  };

  return (
    <div className="relative min-h-screen flex bg-gradient-to-br from-background via-background to-muted/20">
      <MeteorShower />
      {/* Left Section - Background with Content */}
      <div className="hidden lg:flex lg:w-1/2 relative">
        {/* Blurred background effect */}
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/1080')] bg-cover bg-center blur-sm opacity-20"></div>

        {/* Content overlay */}
        <div className="relative z-10 flex flex-col justify-between h-full p-12">
          {/* Top - Brand */}
          <div className="flex items-center gap-3">
            <Image src={LogoPNG} alt="SummarAI Logo" width={32} height={32} />
            <span className="text-2xl font-bold text-foreground">
              Summar<span className="text-primary">AI</span>
            </span>
          </div>

          {/* Middle - Main Text */}
          <div className="flex-1 flex flex-col justify-center">
            <h1 className="text-4xl font-bold text-foreground mb-6">
              Admin Portal
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Manage your team's workspaces, users, and settings with SummarAI's powerful admin tools.
            </p>
          </div>

          {/* Bottom - Footer */}
          <div className="text-sm text-muted-foreground">
            <p>©2025 SummarAI Technology Co., Ltd. All rights reserved.</p>
            <div className="flex gap-4 mt-2">
              <a href="/privacy" className="text-primary hover:text-primary/80 transition-colors">Privacy Policy</a>
              <a href="/terms" className="text-primary hover:text-primary/80 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="w-full max-w-md shadow-xl bg-card/60 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2 flex flex-col gap-2 items-stretch">
            <div className="flex justify-start">
              <Button
                variant="ghost"
                size="sm"
                className="flex items-center gap-1 text-muted-foreground"
                onClick={() => router.push(backRoute)}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Login
              </Button>
            </div>
            <CardTitle className="text-2xl font-bold text-card-foreground flex items-center justify-center gap-2 pt-2">
              <Shield className="w-6 h-6" />
              Admin Log in
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-card-foreground font-medium">Admin Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your admin email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="mt-2 h-12 bg-background border-border focus:border-primary"
                />
                {error && <div className="text-destructive text-sm mt-1">{error}</div>}
              </div>

              <div>
                <Label htmlFor="password" className="text-card-foreground font-medium">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  className="mt-2 h-12 bg-background border-border focus:border-primary"
                />
              </div>

              {success && <div className="text-accent text-sm text-center">{success}</div>}

              <Button type="submit" className="w-full h-12 text-lg font-medium" size="lg">
                Log in as Admin
              </Button>
            </form>

            <div className="text-center text-xs text-muted-foreground">
              By logging in, you agree to{' '}
              <a href="/terms" className="text-primary underline font-medium hover:text-primary/80 transition-colors">Terms of Service</a>
              {' '}and{' '}
              <a href="/privacy" className="text-primary underline font-medium hover:text-primary/80 transition-colors">Privacy Policy</a>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// Main component with Suspense wrapper
const AdminLoginPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    }>
      <LoginFormWithParams />
    </Suspense>
  );
};

export default AdminLoginPage;