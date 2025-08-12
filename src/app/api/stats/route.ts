import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function toInt(v: any) {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const start = url.searchParams.get('start');
  const end = url.searchParams.get('end');
  const userId = toInt(url.searchParams.get('userId'));
  const typeId = toInt(url.searchParams.get('typeId'));

  const where: any = {};
  if (start || end) {
    where.createdAt = {};
    if (start) where.createdAt.gte = new Date(start);
    if (end) where.createdAt.lte = new Date(end);
  }
  if (userId) where.userId = userId;
  if (typeId) where.serviceTypeId = typeId;

  const byType = await prisma.report.groupBy({
    by: ['serviceTypeId'],
    _count: { _all: true },
    where,
  });

  const types = await prisma.serviceType.findMany();
  const map = new Map(types.map(t => [t.id, t.name]));
  const result = byType.map(r => ({ name: map.get(r.serviceTypeId) ?? '?', value: r._count._all }));

  return NextResponse.json({ byType: result });
}
