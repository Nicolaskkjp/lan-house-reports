'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';

function Item({ href, icon, children }: { href: string; icon: any; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + '/');
  // data-tip vira tooltip quando a barra está colapsada
  return (
    <Link
      href={href}
      className={`snav__link ${active ? 'is-active' : ''}`}
      data-tip={typeof children === 'string' ? children : undefined}
      aria-current={active ? 'page' : undefined}
    >
      <Icon name={icon} />
      <span className="txt">{children}</span>
    </Link>
  );
}

export default function SideNav() {
  const { data } = useSession();
  const role = (data as any)?.role as 'ADMIN' | 'STAFF' | undefined;
  const name = data?.user?.name || 'Usuário';
  const email = data?.user?.email || '';

  const [openMobile, setOpenMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // fecha menu mobile ao navegar
  useEffect(() => { setOpenMobile(false); }, [pathname]);

  // persiste colapso
  useEffect(() => { setCollapsed(localStorage.getItem('ui.sidenav.collapsed') === '1'); }, []);
  const toggleCollapse = () => {
    const v = !collapsed;
    setCollapsed(v);
    localStorage.setItem('ui.sidenav.collapsed', v ? '1' : '0');
  };

  // ESC fecha menu mobile
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenMobile(false); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  // trava scroll quando menu mobile aberto
  useEffect(() => {
    document.body.style.overflow = openMobile ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [openMobile]);

  return (
    <>
      <button
        className="snav__toggle"
        onClick={() => setOpenMobile(v => !v)}
        aria-label="Abrir menu"
        aria-expanded={openMobile}
      >
        <Icon name="menu" />
      </button>

      <aside
        className={`snav ${openMobile ? 'is-open' : ''} ${collapsed ? 'is-collapsed' : ''}`}
        role="navigation"
        aria-label="Menu principal"
      >
        <div className="snav__head">
          <Link href="/dashboard" className="snav__brand" aria-label="Ir ao dashboard">
            <Image
              src="/vr-infinity-logo.png"
              alt="VR Infinity"
              width={160}
              height={40}
              className="brand__logo"
              priority
            />
          </Link>
          <button
            className="btn btn--ghost snav__collapse"
            onClick={toggleCollapse}
            title={collapsed ? 'Expandir' : 'Recolher'}
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}
          >
            <Icon name={collapsed ? 'chevron-right' : 'chevron-left'} />
          </button>
        </div>

        <nav className="snav__menu">
          <Item href="/dashboard" icon="home">Dashboard</Item>
          <Item href="/reports" icon="list">Relatórios</Item>
          <Item href="/reports/new" icon="plus">Novo</Item>
          {role === 'ADMIN' && <Item href="/types" icon="tag">Tipos</Item>}
          <Item href="/settings" icon="settings">Configurações</Item>
        </nav>

        <div className="snav__footer">
          <div className="user">
            <div className="avatar" aria-hidden>
              {(name.split(' ')[0]?.[0] || 'V')}{(name.split(' ')[1]?.[0] || 'R')}
            </div>
            <div className="user__meta">
              <div className="user__name" title={email}>{name}</div>
              <span className="badge">{role || '—'}</span>
            </div>
          </div>
          <button
            className="btn btn--ghost"
            onClick={() => signOut({ callbackUrl: '/login' })}
            title="Sair"
          >
            <Icon name="logout" />
            <span className="txt">Sair</span>
          </button>
        </div>
      </aside>

      {openMobile && <div className="snav__scrim" onClick={() => setOpenMobile(false)} aria-hidden />}
    </>
  );
}
