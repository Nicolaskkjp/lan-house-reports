import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcrypt';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

    const { currentPassword, newPassword } = await req.json().catch(() => ({}));
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return NextResponse.json({ error: 'invalid_password' }, { status: 400 });
    }

    const email = String(session.user?.email || '');
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: 'not_found' }, { status: 404 });

    const ok = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!ok) return NextResponse.json({ error: 'wrong_password' }, { status: 400 });

    const hash = await bcrypt.hash(String(newPassword), 10);
    await prisma.user.update({ where: { email }, data: { passwordHash: hash } });

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error('[POST /api/me/password]', e);
    return NextResponse.json({ error: 'internal_error' }, { status: 500 });
  }
}
