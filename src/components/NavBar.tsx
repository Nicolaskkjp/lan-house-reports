'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import Image from 'next/image';

function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + '/');
  return (
    <Link className={`nav-link ${active ? 'nav-link--active' : ''}`} href={href}>
      {children}
    </Link>
  );
}

export default function NavBar() {
  const { data } = useSession();
  const role = (data as any)?.role as 'ADMIN' | 'STAFF' | undefined;
  const name = data?.user?.name || 'Usuário';
  const [open, setOpen] = useState(false);

  return (
    <header className="nav">
      <div className="container nav__inner">
      <Link href="/dashboard" className="nav__brand">
        <Image src="/vrinfinity.jpg" alt="VR Infinity" width={150} height={40} className="nav__logo" priority />
        <span className="nav__brandText">VR Infinity</span>
    </Link>
        <button className="nav__burger" onClick={() => setOpen(v => !v)} aria-label="Menu">
          ☰
        </button>

        <nav className={`nav__menu ${open ? 'is-open' : ''}`}>
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/reports">Relatórios</NavLink>
          <NavLink href="/reports/new">Novo</NavLink>
          {/* Só ADMIN enxerga Tipos (CRUD) */}
          {role === 'ADMIN' && <NavLink href="/types">Tipos</NavLink>}
        </nav>

        <div className="nav__user">
          <span className="badge">{role || '—'}</span>
          <span className="nav__username" title={data?.user?.email || ''}>{name}</span>
          <button className="btn btn--ghost" onClick={() => signOut({ callbackUrl: '/login' })}>
            Sair
          </button>
        </div>
      </div>
    </header>
  );
}
