// src/app/page.tsx
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/login');

  const role = (session as any).role;
  if (role === 'ADMIN') redirect('/dashboard');
  redirect('/reports/new'); // STAFF (ou qualquer outro) vai pra cá
}
