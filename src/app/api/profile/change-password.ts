import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

async function changeUserPassword(userId: number, currentPassword: string, newPassword: string) {
  // Validate input parameters
  if (!userId || !currentPassword || !newPassword) {
    return { error: 'Missing required parameters', status: 400 };
  }

  // Validate new password strength
  if (newPassword.length < 8) {
    return { error: 'New password must be at least 8 characters long', status: 400 };
  }

  // Prevent user from setting the same password
  if (currentPassword === newPassword) {
    return { error: 'New password must be different from current password', status: 400 };
  }

  try {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return { error: 'User not found', status: 404 };
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      return { error: 'Current password is incorrect', status: 401 };
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    return { message: 'Password updated successfully', status: 200 };
  } catch (error) {
    console.error('Error changing password:', error);
    return { error: 'Internal server error', status: 500 };
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Verify JWT token with proper error handling
    let decoded: { userId: number, email: string };
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: number, email: string };
    } catch (jwtError) {
      // JWT verification failed - token is invalid/expired
      return NextResponse.json({ error: 'Invalid or expired token' }, { status: 401 });
    }

    // Validate decoded token structure
    if (!decoded.userId || typeof decoded.userId !== 'number') {
      return NextResponse.json({ error: 'Invalid token payload' }, { status: 401 });
    }

    const { currentPassword, newPassword } = await req.json();
    
    // Input validation
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Current and new password are required' }, { status: 400 });
    }

    // Validate input types
    if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
      return NextResponse.json({ error: 'Passwords must be strings' }, { status: 400 });
    }

    const result = await changeUserPassword(decoded.userId, currentPassword, newPassword);
    
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ message: result.message });
    
  } catch (error) {
    // Log the actual error for debugging (but don't expose it)
    console.error('Password change error:', error);
    
    // Return appropriate error based on error type
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
    }
    
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}