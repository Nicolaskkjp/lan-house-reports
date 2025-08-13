import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// util: início do dia
function startOfDay(d = new Date()) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
function addDays(d: Date, n: number) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
const weekLabels = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const days = Math.max(1, Math.min(90, Number(url.searchParams.get('days')) || 7));
    const end = startOfDay(); // hoje 00:00
    const start = addDays(end, -(days - 1)); // inclui hoje

    // pega só o que precisamos para agregar
    const reports = await prisma.report.findMany({
      where: { createdAt: { gte: start } },
      select: {
        createdAt: true,
        serviceType: { select: { name: true } },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    // base de dias com zero
    const perDay: { date: string; value: number }[] = [];
    for (let i = 0; i < days; i++) {
      const d = addDays(start, i);
      perDay.push({ date: d.toISOString().slice(0, 10), value: 0 });
    }

    const byType = new Map<string, number>();
    const byUser = new Map<string, number>();
    const byHour = Array.from({ length: 24 }, () => 0);
    const byWeekday = Array.from({ length: 7 }, () => 0);

    for (const r of reports) {
      const dayKey = r.createdAt.toISOString().slice(0, 10);
      const p = perDay.find((x) => x.date === dayKey);
      if (p) p.value++;

      const t = r.serviceType?.name || '—';
      byType.set(t, (byType.get(t) || 0) + 1);

      const u = r.user?.name || '—';
      byUser.set(u, (byUser.get(u) || 0) + 1);

      const h = new Date(r.createdAt).getHours();
      byHour[h]++;

      const wd = new Date(r.createdAt).getDay(); // 0=dom
      byWeekday[wd]++;
    }

    // top tipos (5)
    const byTypeArr = [...byType.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);

    const byUserArr = [...byUser.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const leader = byUserArr[0] ?? { name: '—', value: 0 };

    const byHourArr = byHour.map((v, h) => ({ hour: h, value: v }));
    const byWeekdayArr = byWeekday.map((v, i) => ({ name: weekLabels[i], value: v }));

    return NextResponse.json({
      rangeDays: days,
      perDay,
      byType: byTypeArr,
      byUser: byUserArr,
      byHour: byHourArr,
      byWeekday: byWeekdayArr,
      leader,
    });
  } catch (e) {
    console.error('[GET /api/stats/dashboard]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
