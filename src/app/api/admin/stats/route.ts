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

  const [userCount, meetingCount, pendingActionCount, avgSentimentAgg, sentimentGroups] = await Promise.all([
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.meeting.count(),
    prisma.actionItem.count({ where: { status: { notIn: ['Done', 'Completed', 'Resolved'] } } }),
    prisma.meeting.aggregate({ _avg: { sentimentScore: true } }),
    prisma.meeting.groupBy({
      by: ['sentimentCategory'],
      _count: { _all: true },
    }) as any,
  ] as const);

  const avgSentimentScore = avgSentimentAgg._avg.sentimentScore ?? null;
  let avgSentimentCategory: 'Positive' | 'Neutral' | 'Negative' | 'N/A' = 'N/A';
  if (avgSentimentScore !== null) {
    if (avgSentimentScore > 0.1) avgSentimentCategory = 'Positive';
    else if (avgSentimentScore < -0.1) avgSentimentCategory = 'Negative';
    else avgSentimentCategory = 'Neutral';
  }

  const latestMeetings = await prisma.meeting.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: { id: true, title: true, createdAt: true, user: { select: { email: true } } },
  } as any);

  const sentimentDistribution = {
    Positive: 0,
    Neutral: 0,
    Negative: 0,
  } as Record<'Positive' | 'Neutral' | 'Negative', number>;

  (sentimentGroups as any[]).forEach(g => {
    const key = g.sentimentCategory as 'Positive' | 'Neutral' | 'Negative' | null;
    if (key && sentimentDistribution.hasOwnProperty(key)) {
      sentimentDistribution[key] = g._count._all;
    }
  });

  return NextResponse.json({ stats: { userCount, meetingCount, actionItemCount: pendingActionCount, pendingActionCount, avgSentimentScore, avgSentimentCategory, sentimentDistribution, latestMeetings } });
} 