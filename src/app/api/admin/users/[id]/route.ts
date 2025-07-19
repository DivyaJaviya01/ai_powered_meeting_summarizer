import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '../../../../../generated/prisma';
import { verifyToken } from '@/lib/auth';

const prisma = new PrismaClient();

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const token = req.cookies.get('admin_token')?.value;
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const id = Number(params.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  }

  // Prevent deleting admin accounts
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || (user as any).role === 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  await prisma.$transaction([
    prisma.actionItem.deleteMany({ where: { meeting: { userId: id } } } as any),
    prisma.meeting.deleteMany({ where: { userId: id } }),
    prisma.user.delete({ where: { id } }),
  ] as any);

  return NextResponse.json({ message: 'User deleted' });
} 