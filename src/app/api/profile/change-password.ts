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
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: number, email: string };
    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Current and new password are required' }, { status: 400 });
    }
    const result = await changeUserPassword(decoded.userId, currentPassword, newPassword);
    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ message: result.message });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update password' }, { status: 400 });
  }
} 