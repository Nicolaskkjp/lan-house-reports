'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Icon from '@/components/Icon';

export default function LoginPage() {
  const router = useRouter();
  const search = useSearchParams();

  const [email, setEmail] = useState('admin@local');
  const [password, setPassword] = useState('admin123');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr(null);

    const res = await signIn('credentials', {
      redirect: false,           // tratamos o fluxo aqui
      email,
      password,
    });

    setLoading(false);

    if (!res || res.error) {
      setErr('Email ou senha inválidos');
      return;
    }

    // Se tinha uma rota protegida de destino, respeita.
    // Senão manda pra "/" e deixa app/page.tsx decidir pelo cargo.
    const callbackUrl = search.get('callbackUrl') || '/';
    router.replace(callbackUrl);
  };

  return (
    <div className="login">
      <form onSubmit={onSubmit} className="login__card" autoComplete="on">
        <div className="login__brand">
          <Image
            src="/vr-infinity-logo.png"
            alt="VR Infinity"
            width={160}
            height={40}
            className="login__logo"
            priority
          />
        </div>

        <h1 className="login__title">Entrar</h1>

        <div className="field">
          <label className="label" htmlFor="email">Email</label>
          <span className="i" aria-hidden><Icon name="user" /></span>
          <input
            id="email"
            className="input"
            type="email"
            placeholder="ex: admin@local"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="password">Senha</label>
          <span className="i" aria-hidden><Icon name="lock" /></span>
          <input
            id="password"
            className="input"
            type={showPw ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={(e)=>setPassword(e.target.value)}
            required
          />
          <button
            type="button"
            className="toggle-pw"
            onClick={()=>setShowPw(v=>!v)}
            aria-label={showPw ? 'Ocultar senha' : 'Mostrar senha'}
          >
            {showPw ? 'Ocultar' : 'Mostrar'}
          </button>
        </div>

        {err && <div className="login__error">{err}</div>}

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
