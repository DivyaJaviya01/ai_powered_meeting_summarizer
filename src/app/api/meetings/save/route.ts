import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export async function POST(req: NextRequest) {
  try {
    // Authenticate user via JWT cookie
    const token = req.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    let decoded: { userId: number };
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      transcript,
      summary,
      participants,
      actionItems,
      manualNotes,
      sentimentScore,
      sentimentCategory,
      negativeSegments
    } = body;

    if (!title || !transcript || !summary) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const meeting = await prisma.meeting.create({
      data: {
        title,
        transcript,
        summary,
        participants: participants || [],
        manualNotes: manualNotes || null,
        sentimentScore: sentimentScore ?? null,
        sentimentCategory: sentimentCategory ?? null,
        negativeSegments: negativeSegments ?? [],
        // @ts-ignore – property added in next Prisma migration
        userId: decoded.userId,
        actionItems: {
          create: (actionItems || []).map((item: any) => ({
            text: item.text,
            assignee: item.assignee || null,
            dueDate: item.dueDate ? new Date(item.dueDate) : null,
            status: item.status || 'Pending',
            priority: item.priority || 'Medium',
          })),
        },
      },
      include: { actionItems: true },
    });

    return NextResponse.json({ message: 'Meeting saved', meeting });
  } catch (error) {
    console.error('Save meeting error:', error);
    return NextResponse.json({ error: (error as any).message || 'Failed to save meeting' }, { status: 500 });
  }
} 