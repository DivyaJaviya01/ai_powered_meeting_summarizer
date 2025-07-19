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
    // Set JWT as HTTP-only cookie
    const response = NextResponse.json({ message: 'Login successful', user: { id: user.id, email: user.email, role: (user as any).role } }, { status: 200 });

    const secureFlag = process.env.NODE_ENV === 'production' ? 'Secure' : '';
    const cookie = `token=${token}; HttpOnly; Path=/; Max-Age=604800; SameSite=Strict${secureFlag ? '; ' + secureFlag : ''}`;
    response.headers.set('Set-Cookie', cookie);
    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
} 