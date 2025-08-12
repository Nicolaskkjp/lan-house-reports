import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET() {
  const items = await prisma.report.findMany({
    include: { serviceType: true, user: true },
    orderBy: { createdAt: 'desc' },
    take: 300,
  });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const serviceTypeId = Number(body?.serviceTypeId);
  const note = typeof body?.note === 'string' ? body.note : null;
  if (!serviceTypeId) return NextResponse.json({ error: 'serviceTypeId required' }, { status: 400 });

  const email = String(session.user?.email || '');
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return NextResponse.json({ error: 'user not found' }, { status: 404 });

  const created = await prisma.report.create({
    data: { userId: user.id, serviceTypeId, note },
  });
  return NextResponse.json(created);
}
