import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      transcript,
      summary,
      participants,
      actionItems,
      manualNotes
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