import { NextResponse } from 'next/server';
import { PrismaClient } from '../../../../generated/prisma';

const prisma = new PrismaClient();

export async function GET(request: Request, context: any) {
  try {
    const { params } = await context;
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    const meeting = await prisma.meeting.findUnique({
      where: { id },
      include: { actionItems: true },
    });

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

export async function PUT(req: Request, context: any) {
  try {
    const { params } = await context;
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    const body = await req.json();
    const { title, transcript, summary, participants, actionItems, manualNotes } = body;

    // Prepare scalar update fields only if provided
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (transcript !== undefined) updateData.transcript = transcript;
    if (summary !== undefined) updateData.summary = summary;
    if (participants !== undefined) updateData.participants = participants;
    if (manualNotes !== undefined) updateData.manualNotes = manualNotes;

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

    const updatedMeeting = await prisma.meeting.update({
      where: { id },
      data: updateData,
      include: { actionItems: true },
    });

    return NextResponse.json({ message: 'Meeting updated', meeting: updatedMeeting });
  } catch (error) {
    console.error('Update meeting error:', error);
    return NextResponse.json(
      { error: (error as any).message || 'Failed to update meeting' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: any) {
  try {
    const { params } = await context;
    const id = Number(params.id);
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.actionItem.deleteMany({ where: { meetingId: id } }),
      prisma.meeting.delete({ where: { id } }),
    ]);

    return NextResponse.json({ message: 'Meeting deleted' });
  } catch (error) {
    console.error('Delete meeting error:', error);
    return NextResponse.json(
      { error: (error as any).message || 'Failed to delete meeting' },
      { status: 500 }
    );
  }
} 