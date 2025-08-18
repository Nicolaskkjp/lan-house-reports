import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

function toInt(v: any, def: number | null = null) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : (def as any);
}

// LISTAR (GET)
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const page = toInt(url.searchParams.get('page'), 1)!;
    const pageSize = toInt(url.searchParams.get('pageSize'), 25)!;
    const q = url.searchParams.get('q')?.trim() || '';
    const userId = toInt(url.searchParams.get('userId'));
    const typeId = toInt(url.searchParams.get('typeId'));
    const start = url.searchParams.get('start');
    const end = url.searchParams.get('end');

    const where: any = {};
    if (q) where.note = { contains: q, mode: 'insensitive' };
    if (userId) where.userId = userId;
    if (typeId) where.serviceTypeId = typeId;
    if (start || end) {
      where.createdAt = {};
      if (start) where.createdAt.gte = new Date(start);
      if (end) where.createdAt.lte = new Date(end);
    }

    const [total, items] = await Promise.all([
      prisma.report.count({ where }),
      prisma.report.findMany({
        where,
        select: {
          id: true,
          createdAt: true,
          note: true,
          userId: true,
          serviceTypeId: true,
          submittedById: true,
          user: { select: { id: true, name: true } },
          serviceType: { select: { id: true, name: true } },
          submittedBy: { select: { id: true, name: true } }, // 👈 relação correta
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({ items, total, page, pageSize });
  } catch (e) {
    console.error('[GET /api/reports]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}

// CRIAR (POST)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const userId = Number(body?.userId);
    const serviceTypeId = Number(body?.serviceTypeId);
    const note = typeof body?.note === 'string' ? body.note.trim() : '';

    if (!userId || !serviceTypeId || !note) {
      return NextResponse.json(
        { error: 'required fields: userId, serviceTypeId, note' },
        { status: 400 },
      );
    }

    const meEmail = String(session.user?.email || '');
    const me = await prisma.user.findUnique({
      where: { email: meEmail },
      select: { id: true },
    });
    if (!me) return NextResponse.json({ error: 'session user not found' }, { status: 404 });

    const exists = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
    if (!exists) return NextResponse.json({ error: 'employee not found' }, { status: 404 });

    const created = await prisma.report.create({
      data: {
        userId,
        serviceTypeId,
        note,
        submittedById: me.id, // 👈 trilha de auditoria
      },
      select: { id: true, createdAt: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (e) {
    console.error('[POST /api/reports]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
