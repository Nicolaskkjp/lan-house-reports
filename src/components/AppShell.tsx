'use client';
import { usePathname } from 'next/navigation';
import SideNav from '@/components/SideNav';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  const hide = pathname === '/login' || pathname.startsWith('/login/');
  if (hide) return <main className="content content--auth">{children}</main>;
  return (
    <div className="shell">
      <SideNav />
      <main className="content">{children}</main>
    </div>
  );
}
