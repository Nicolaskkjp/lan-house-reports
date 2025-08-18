import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import bcrypt from 'bcrypt';

async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session) return { error: NextResponse.json({ error: 'unauthorized' }, { status: 401 }) };
  const me = await prisma.user.findUnique({
    where: { email: String(session.user?.email || '') },
    select: { id: true, role: true },
  });
  if (!me) return { error: NextResponse.json({ error: 'session_user_not_found' }, { status: 404 }) };
  return { me };
}

function isAdmin(role?: string | null) {
  return role === 'ADMIN';
}

// GET /api/users
// - ADMIN: id, name, email, role, createdAt
// - não-admin: id, name (para selects)
export async function GET() {
  try {
    const { me, error } = await requireSession();
    if (error) return error;
    if (isAdmin(me!.role)) {
      const users = await prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        select: { id: true, name: true, email: true, role: true, createdAt: true },
      });
      return NextResponse.json(users);
    } else {
      const users = await prisma.user.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true },
      });
      return NextResponse.json(users);
    }
  } catch (e) {
    console.error('[GET /api/users]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}

// POST /api/users  (ADMIN)
// body: { name, email, role:'ADMIN'|'STAFF', password }
export async function POST(req: Request) {
  try {
    const { me, error } = await requireSession();
    if (error) return error;
    if (!isAdmin(me!.role)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const role = String(body?.role || 'STAFF').toUpperCase() as 'ADMIN'|'STAFF';
    const password = String(body?.password || '');

    if (!name || !email || !password || (role !== 'ADMIN' && role !== 'STAFF')) {
      return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    }

    const exists = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (exists) return NextResponse.json({ error: 'email_taken' }, { status: 409 });

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: { name, email, role, passwordHash },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    console.error('[POST /api/users]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}

// PATCH /api/users?id=123  (ADMIN)
// body: { name?, email?, role? ('ADMIN'|'STAFF'), password? }
export async function PATCH(req: Request) {
  try {
    const { me, error } = await requireSession();
    if (error) return error;
    if (!isAdmin(me!.role)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

    const url = new URL(req.url);
    const id = Number(url.searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'missing_id' }, { status: 400 });

    const body = await req.json().catch(() => ({}));
    const data: any = {};
    if (typeof body?.name === 'string' && body.name.trim()) data.name = body.name.trim();
    if (typeof body?.email === 'string' && body.email.trim()) data.email = String(body.email).trim().toLowerCase();
    if (typeof body?.role === 'string') {
      const r = String(body.role).toUpperCase();
      if (r === 'ADMIN' || r === 'STAFF') data.role = r;
    }
    if (typeof body?.password === 'string' && body.password.length >= 6) {
      data.passwordHash = await bcrypt.hash(String(body.password), 10);
    }

    if (!Object.keys(data).length) {
      return NextResponse.json({ error: 'no_changes' }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    return NextResponse.json(updated);
  } catch (e) {
    // email duplicado cai aqui
    if ((e as any)?.code === 'P2002') {
      return NextResponse.json({ error: 'email_taken' }, { status: 409 });
    }
    console.error('[PATCH /api/users]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}

// DELETE /api/users?id=123  (ADMIN)
// - bloqueia se houver relatórios vinculados (para evitar erro de FK)
export async function DELETE(req: Request) {
  try {
    const { me, error } = await requireSession();
    if (error) return error;
    if (!isAdmin(me!.role)) return NextResponse.json({ error: 'forbidden' }, { status: 403 });

    const url = new URL(req.url);
    const id = Number(url.searchParams.get('id'));
    if (!id) return NextResponse.json({ error: 'missing_id' }, { status: 400 });

    const refs = await prisma.report.count({
      where: { OR: [{ userId: id }, { submittedById: id }] },
    });
    if (refs > 0) {
      return NextResponse.json({ error: 'has_reports' }, { status: 409 });
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[DELETE /api/users]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
