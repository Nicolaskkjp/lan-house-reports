'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import Icon from '@/components/Icon';

/** helper simples p/ montar className sem espaços extras */
const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');


function Item({
  href, icon, children,
}: { href: string; icon: any; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + '/');
  return (
    <Link
      href={href}
      className={cx('snav__link', active && 'is-active')}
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

  // mobile abre/fecha
  const [openMobile, setOpenMobile] = useState(false);

  return (
    <>
      {/* botão hambúrguer só no mobile */}
      <button
        className="snav__toggle"
        onClick={() => setOpenMobile(v => !v)}
        aria-label="Abrir menu"
        aria-expanded={openMobile}
      >
        <Icon name="menu" />
      </button>

      <aside
        className={cx('snav', openMobile && 'is-open', openMobile && 'is-expanded')}
        role="navigation"
        aria-label="Menu principal"
        suppressHydrationWarning
      >
        {/* Cabeçalho */}
        <div className="snav__head">
          <Link href="/dashboard" className="snav__brand" aria-label="Dashboard">
            <Image
              src="/vr-infinity-logo.png"
              alt="VR Infinity"
              width={160}
              height={40}
              className="brand__logo"
              priority
            />
          </Link>
        </div>

        {/* CTA */}
        <div className="snav__section">
          <Link href="/reports/new" className="snav__cta" aria-label="Novo Relatório">
            <Icon name="plus" />
            <span className="txt">Novo Relatório</span>
          </Link>
        </div>

        {/* Menu */}
        <nav className="snav__menu">
          {role === 'ADMIN' && <Item href="/dashboard" icon="home">Dashboard</Item>}
          {role === 'ADMIN' && <Item href="/reports" icon="list">Relatórios</Item>}
          {role === 'ADMIN' && <Item href="/users" icon="user">Usuários</Item>}
          {role === 'ADMIN' && <Item href="/types" icon="tag">Tipos</Item>}
          {role === 'ADMIN' && <Item href="/settings" icon="settings">Configurações</Item>}
        </nav>

        {/* Rodapé */}
        <div className="snav__footer">
          <div className="user">
            <div className="avatar" aria-hidden>
              {(name.split(' ')[0]?.[0] || 'V')}
              {(name.split(' ')[1]?.[0] || 'R')}
            </div>
            <div className="user__meta">
              <div className="user__name" title={email}>{name}</div>
              <span className="badge">{role || '—'}</span>
            </div>
          </div>

          {/* “Sair” só aparece quando a barra está aberta (hover/expandida) */}
          <button
            className="btn btn--ghost snav__logout"
            onClick={() => signOut({ callbackUrl: '/login' })}
            title="Sair"
          >
            <Icon name="logout" />
            <span className="txt">Sair</span>
          </button>
        </div>
      </aside>

      {openMobile && (
        <div
          className="snav__scrim"
          onClick={() => setOpenMobile(false)}
          aria-hidden
        />
      )}
    </>
  );
}
