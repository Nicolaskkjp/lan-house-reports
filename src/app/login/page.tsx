'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import Image from 'next/image';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await signIn('credentials', { redirect: false, email, password });
    if (res?.error) setError('Credenciais inválidas');
    else window.location.href = '/dashboard';
  };

  return (
    <div className="page auth-center">
      <form onSubmit={onSubmit} className="card" style={{ width: 360, display:'grid', gap:12, padding:'20px 18px' }}>
        <Image src="/vrinfinity.png" alt="VR Infinity" width={180} height={48} className="login__logo" />
        <h1 style={{ fontSize: 20, fontWeight: 700, textAlign:'center' }}>Entrar</h1>

        <label className="label">Email</label>
        <input className="input" value={email} onChange={(e)=>setEmail(e.target.value)} />

        <label className="label">Senha</label>
        <input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} />

        {error && <div style={{ color:'#f87171', fontSize:12, textAlign:'center' }}>{error}</div>}

        <button type="submit" className="btn">Entrar</button>
      </form>
    </div>
  );
}
