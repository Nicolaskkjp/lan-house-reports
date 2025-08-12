'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';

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
    <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }}>
      <form onSubmit={onSubmit} style={{ width: 320, padding: 20, border: '1px solid #ddd', borderRadius: 12 }}>
        <h1 style={{ fontSize: 20, marginBottom: 12 }}>Entrar</h1>
        <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Email</label>
        <input value={email} onChange={e=>setEmail(e.target.value)} style={{ width:'100%', padding:8, marginBottom:12 }} />
        <label style={{ display: 'block', fontSize: 12, marginBottom: 4 }}>Senha</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} style={{ width:'100%', padding:8, marginBottom:12 }} />
        {error && <div style={{ color:'red', fontSize:12, marginBottom:12 }}>{error}</div>}
        <button type="submit" style={{ width:'100%', padding:10, borderRadius:8 }}>Entrar</button>
      </form>
    </div>
  );
}
