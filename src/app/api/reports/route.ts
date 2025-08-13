import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';

function toInt(v: any, def: number | null = null) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : (def as any);
}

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
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return NextResponse.json({ items, total, page, pageSize });
  } catch (err) {
    console.error('[GET /api/reports] erro:', err);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
