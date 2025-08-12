import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

function toInt(v: any, def: number | null = null) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : (def as any);
}

export async function GET(req: Request) {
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
        submittedById: true,          // <- usamos esse ID no front
        user: { select: { id: true, name: true } },
        serviceType: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({ items, total, page, pageSize });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: any = {};
  try { body = await req.json(); } catch {}

  const userId = Number(body?.userId);
  const serviceTypeId = Number(body?.serviceTypeId);
  const noteRaw = typeof body?.note === 'string' ? body.note.trim() : '';
  const note = noteRaw.length ? noteRaw : null;

  if (!userId || !serviceTypeId || !note) {
    return NextResponse.json({ error: 'required fields: userId, serviceTypeId, note' }, { status: 400 });
  }

  const meEmail = String(session.user?.email || '');
  const me = await prisma.user.findUnique({ where: { email: meEmail } });
  if (!me) return NextResponse.json({ error: 'session user not found' }, { status: 404 });

  const exists = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!exists) return NextResponse.json({ error: 'employee not found' }, { status: 404 });

  // ✅ forma mais compatível: usar relação aninhada
  /*const created = await prisma.report.create({
    data: {
      userId,
      serviceTypeId,
      note,
      submittedBy: { connect: { id: me.id } },
    },
  });
  */  

  // Se preferir usar o id direto e seu client já estiver atualizado, esta também funciona:
   const created = await prisma.report.create({
     data: { userId, serviceTypeId, note, submittedById: me.id },
   });

  return NextResponse.json(created);
}
