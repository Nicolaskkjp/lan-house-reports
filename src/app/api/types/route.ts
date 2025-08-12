import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const all = url.searchParams.get('all') === '1';
  const rows = await prisma.serviceType.findMany({
    where: all ? {} : { active: true },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if ((session as any).role !== 'ADMIN') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const { name } = await req.json();
  if (!name || typeof name !== 'string') return NextResponse.json({ error: 'invalid name' }, { status: 400 });

  const created = await prisma.serviceType.create({ data: { name } });
  return NextResponse.json(created);
}
