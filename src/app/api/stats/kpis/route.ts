import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return startOfDay(d);
}

export async function GET() {
  const [today, last7d, last30d, total] = await Promise.all([
    prisma.report.count({ where: { createdAt: { gte: startOfDay() } } }),
    prisma.report.count({ where: { createdAt: { gte: daysAgo(6) } } }),   // hoje + 6 dias anteriores
    prisma.report.count({ where: { createdAt: { gte: daysAgo(29) } } }),  // hoje + 29 dias anteriores
    prisma.report.count(),
  ]);
  return NextResponse.json({ today, last7d, last30d, total });
}
