import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';
import { verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const token = req.cookies.get('admin_token')?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const meetings = await prisma.meeting.findMany({
    include: {
      user: { select: { id: true, email: true } },
      _count: { select: { actionItems: true } },
    },
    orderBy: { createdAt: 'desc' },
  } as any);

  return NextResponse.json({ meetings });
} 