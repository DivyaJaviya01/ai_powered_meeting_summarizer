"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    async function doLogout() {
      try {
        await fetch('/api/logout', { method: 'POST' });
      } catch (err) {
        // ignore
      } finally {
        router.replace('/login');
      }
    }
    doLogout();
  }, [router]);

  return null;
} 