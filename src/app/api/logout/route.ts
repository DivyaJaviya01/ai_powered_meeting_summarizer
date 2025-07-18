import { NextResponse } from 'next/server';

export async function POST() {
  // Clear the token cookie by setting it to expired
  const response = NextResponse.json({ message: 'Logged out' });
  response.headers.set('Set-Cookie', 'token=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict; Secure');
  return response;
} 