import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../generated/prisma';
import { verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
  const token = req.cookies.get('token')?.value;
  const payload = verifyToken(token);
  if (!payload) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const userId = payload.userId;
  const [meetingCount, actionItemCount, completedItems] = await Promise.all([
    prisma.meeting.count({ where: { userId } }),
    prisma.actionItem.count({ where: { meeting: { userId } } } as any),
    prisma.actionItem.count({ where: { meeting: { userId }, status: 'Completed' } } as any),
  ]);

  return NextResponse.json({ stats: { meetingCount, actionItemCount, completedItems } });
} 