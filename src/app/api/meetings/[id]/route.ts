import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    let decoded: { userId: number };
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    // @ts-ignore – userId field will exist after migration
    const meeting = await prisma.meeting.findFirst({
      where: { id, userId: decoded.userId },
      include: { actionItems: true },
    } as any);

    if (!meeting) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(meeting);
  } catch (error) {
    console.error('Fetch meeting error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch meeting' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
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

    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    const body = await req.json();
    const { title, transcript, summary, participants, actionItems, manualNotes, sentimentScore, sentimentCategory, negativeSegments } = body;

    // Prepare scalar update fields only if provided
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (transcript !== undefined) updateData.transcript = transcript;
    if (summary !== undefined) updateData.summary = summary;
    if (participants !== undefined) updateData.participants = participants;
    if (manualNotes !== undefined) updateData.manualNotes = manualNotes;
    if (sentimentScore !== undefined) updateData.sentimentScore = sentimentScore;
    if (sentimentCategory !== undefined) updateData.sentimentCategory = sentimentCategory;
    if (negativeSegments !== undefined) updateData.negativeSegments = negativeSegments;

    // Build nested action item operations if provided
    if (Array.isArray(actionItems)) {
      updateData.actionItems = {
        deleteMany: {}, // delete existing action items
        create: actionItems.map((item: any) => ({
          text: item.text,
          assignee: item.assignee || null,
          dueDate: item.dueDate ? new Date(item.dueDate) : null,
          status: item.status || 'Pending',
          priority: item.priority || 'Medium',
        })),
      };
    }

    // Ensure meeting belongs to user
    const existingMeeting = await prisma.meeting.findUnique({ where: { id } });
    if (!existingMeeting || (existingMeeting as any).userId !== decoded.userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const updatedMeeting = await prisma.meeting.update({
      where: { id },
      data: updateData,
      include: { actionItems: true },
    } as any);

    return NextResponse.json({ message: 'Meeting updated', meeting: updatedMeeting });
  } catch (error) {
    console.error('Update meeting error:', error);
    return NextResponse.json(
      { error: (error as any).message || 'Failed to update meeting' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    let decoded: { userId: number };
    try {
      decoded = jwt.verify(token, JWT_SECRET) as { userId: number };
    } catch {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    // Ensure meeting belongs to user
    const existingMeeting = await prisma.meeting.findUnique({ where: { id } });
    if (!existingMeeting || (existingMeeting as any).userId !== decoded.userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await prisma.$transaction([
      prisma.actionItem.deleteMany({ where: { meetingId: id } }),
      prisma.meeting.delete({ where: { id } }),
    ] as any);

    return NextResponse.json({ message: 'Meeting deleted' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    return NextResponse.json(
      { error: (error as any).message || 'Failed to delete meeting' },
      { status: 500 }
    );
  }
} 