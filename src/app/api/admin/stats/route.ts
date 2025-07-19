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

  const [userCount, meetingCount, actionItemCount] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.meeting.count(),
    prisma.actionItem.count(),
  ]);

  const latestMeetings = await prisma.meeting.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, title: true, createdAt: true, user: { select: { email: true } } },
  } as any);

  return NextResponse.json({ stats: { userCount, meetingCount, actionItemCount, latestMeetings } });
} 