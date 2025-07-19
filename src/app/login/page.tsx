'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Shield } from 'lucide-react';
import Image from 'next/image';
import LogoPNG from '../../components/logo.png';
import MeteorShower from '@/components/meteor-shower';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const router = useRouter();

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
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed.');
      } else {
        setSuccess('Login successful! Redirecting...');
        setTimeout(() => router.push('/dashboard'), 1500);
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
        <div className="absolute inset-0 bg-[url('/api/placeholder/1920/1080')] bg-cover bg-center blur-sm opacity-20" />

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
              AI-Powered Meeting Intelligence
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Transform your meetings with intelligent summaries, action item extraction, and automated insights.
              Boost productivity by 200% with SummarAI's advanced meeting analysis.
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
          <CardHeader className="text-center pb-8">
            <CardTitle className="text-2xl font-bold text-card-foreground">
              Log in to Summar<span className="text-primary">AI</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="email" className="text-card-foreground font-medium">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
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
                Log in
              </Button>
            </form>

            <div className="text-center text-sm text-muted-foreground">
              Don't have an account?{' '}
              <a href="/signup" className="text-primary font-medium hover:text-primary/80 transition-colors">Sign up</a>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or</span>
              </div>
            </div>

            {/* Admin login button */}
            <Button
              variant="outline"
              className="w-full h-12 flex items-center justify-center gap-2"
              onClick={() => router.push('/admin/login?from=login')}
            >
              <Shield className="w-5 h-5" />
              Log in as Admin
            </Button>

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

export default LoginPage; 