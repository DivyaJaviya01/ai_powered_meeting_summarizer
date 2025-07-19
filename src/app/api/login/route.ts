import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export async function POST(req: NextRequest) {
  try {
    const { email, password, role } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }
    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    // If admin login is requested, ensure user is admin
    if (role === 'admin' && (user as any).role !== 'ADMIN') {
      return NextResponse.json({ error: 'Not authorized as admin.' }, { status: 403 });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    // Generate JWT
    const token = jwt.sign({ userId: user.id, email: user.email, role: (user as any).role }, JWT_SECRET, { expiresIn: '7d' });
    const isAdminLogin = role === 'admin' || (user as any).role === 'ADMIN';
    // Set JWT as HTTP-only cookie
    const redirectPath = isAdminLogin ? '/admin' : '/dashboard';
    const response = NextResponse.json({ message: 'Login successful', redirect: redirectPath, user: { id: user.id, email: user.email, role: (user as any).role } }, { status: 200 });

    const cookieName = isAdminLogin ? 'admin_token' : 'token';
    response.cookies.set({
      name: cookieName,
      value: token,
      httpOnly: true,
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      secure: process.env.NODE_ENV === 'production',
    });
    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
} 