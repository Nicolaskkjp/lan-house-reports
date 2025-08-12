import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if ((session as any).role !== 'ADMIN') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const id = Number(params.id);
  if (!id) return NextResponse.json({ error: 'invalid id' }, { status: 400 });

  const body = await req.json().catch(()=>({}));
  const data: any = {};
  if (typeof body.name === 'string' && body.name.trim()) data.name = body.name.trim();
  if (typeof body.active === 'boolean') data.active = body.active;

  if (!Object.keys(data).length) return NextResponse.json({ error: 'no changes' }, { status: 400 });

  const updated = await prisma.serviceType.update({ where: { id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  if ((session as any).role !== 'ADMIN') return NextResponse.json({ error: 'forbidden' }, { status: 403 });

  const id = Number(params.id);
  if (!id) return NextResponse.json({ error: 'invalid id' }, { status: 400 });

  const updated = await prisma.serviceType.update({
    where: { id },
    data: { active: false },
  });
  return NextResponse.json(updated);
}
