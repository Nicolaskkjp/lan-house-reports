import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    const email = String(session.user?.email || '');
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id:true, name:true, email:true, role:true, createdAt:true },
    });
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });
    return NextResponse.json(user);
  } catch (e) {
    console.error('[GET /api/me]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

    const email = String(session.user?.email || '');
    const body = await req.json().catch(() => ({}));
    const name = typeof body?.name === 'string' ? body.name.trim() : '';

    if (!name) return NextResponse.json({ error: 'invalid_name' }, { status: 400 });

    const updated = await prisma.user.update({
      where: { email },
      data: { name },
      select: { id:true, name:true, email:true, role:true, createdAt:true },
    });

    return NextResponse.json(updated);
  } catch (e) {
    console.error('[PATCH /api/me]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
