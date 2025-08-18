'use client';
import { useEffect, useMemo, useState } from 'react';
import { useToast } from '@/components/Toast';

type Row = { id:number; name:string; email:string; role:'ADMIN'|'STAFF'; createdAt:string };

export default function UsersPage() {
  const { success, error } = useToast();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);

  // form de criação
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'ADMIN'|'STAFF'>('STAFF');
  const [password, setPassword] = useState('');

  const [q, setQ] = useState('');

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return rows;
    return rows.filter(r =>
      r.name.toLowerCase().includes(s) ||
      r.email.toLowerCase().includes(s) ||
      r.role.toLowerCase().includes(s),
    );
  }, [q, rows]);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users', { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setRows(data as Row[]);
      else setRows([]);
    } catch (e) {
      console.error(e);
      error('Falha ao carregar usuários');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const createUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) return;
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ name: name.trim(), email: email.trim(), role, password }),
    });
    const j = await res.json().catch(()=>({}));
    if (!res.ok) {
      error(j?.error === 'email_taken' ? 'Email já em uso' : 'Erro ao criar');
      return;
    }
    success('Usuário criado!');
    setName(''); setEmail(''); setPassword('');
    load();
  };

  const updateUser = async (id:number, data: Partial<Pick<Row,'name'|'email'|'role'>>) => {
    const res = await fetch(`/api/users?id=${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) });
    const j = await res.json().catch(()=>({}));
    if (!res.ok) {
      error(j?.error === 'email_taken' ? 'Email já em uso' : (j?.error || 'Erro ao atualizar'));
      return;
    }
    success('Atualizado!');
    load();
  };

  const changeRole = async (id:number, current:'ADMIN'|'STAFF') => {
    const next = current === 'ADMIN' ? 'STAFF' : 'ADMIN';
    if (!confirm(`Trocar função para ${next}?`)) return;
    updateUser(id, { role: next });
  };

  const rename = async (id:number, oldName:string) => {
    const novo = prompt('Novo nome', oldName);
    if (novo === null) return;
    const nm = novo.trim();
    if (!nm || nm === oldName) return;
    updateUser(id, { name: nm });
  };

  const changeEmail = async (id:number, oldEmail:string) => {
    const novo = prompt('Novo email', oldEmail);
    if (novo === null) return;
    const em = novo.trim().toLowerCase();
    if (!em || em === oldEmail) return;
    updateUser(id, { email: em });
  };

  const resetPassword = async (id:number) => {
    const novo = prompt('Nova senha (mínimo 6 caracteres)');
    if (novo === null) return;
    if (novo.length < 6) { error('Senha curta'); return; }
    const res = await fetch(`/api/users?id=${id}`, { method:'PATCH', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ password: novo }) });
    if (res.ok) { success('Senha alterada!'); } else { error('Falha ao alterar senha'); }
  };

  const removeUser = async (id:number) => {
    if (!confirm('Excluir usuário? Esta ação não pode ser desfeita.')) return;
    const res = await fetch(`/api/users?id=${id}`, { method:'DELETE' });
    const j = await res.json().catch(()=>({}));
    if (!res.ok) {
      error(j?.error === 'has_reports'
        ? 'Usuário possui relatórios vinculados — exclusão bloqueada.'
        : 'Erro ao excluir'
      );
      return;
    }
    success('Excluído!');
    load();
  };

  const genPass = () => {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    let s=''; for(let i=0;i<10;i++) s += abc[Math.floor(Math.random()*abc.length)];
    setPassword(s);
  };

  return (
    <div className="page" style={{ maxWidth: 960 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginRight:'auto' }}>Usuários</h1>
        <input className="input" placeholder="Buscar por nome, email ou função…" value={q} onChange={e=>setQ(e.target.value)} style={{ maxWidth: 320 }}/>
      </div>

      {/* Criar */}
      <form onSubmit={createUser} className="card" style={{ display:'grid', gridTemplateColumns:'1fr 1fr 140px 1fr 140px', gap:8, marginBottom:12 }}>
        <input className="input" placeholder="Nome" value={name} onChange={e=>setName(e.target.value)} required />
        <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <select className="select" value={role} onChange={e=>setRole(e.target.value as 'ADMIN'|'STAFF')}>
          <option value="STAFF">STAFF</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <div style={{ display:'flex', gap:8 }}>
          <input className="input" placeholder="Senha inicial" value={password} onChange={e=>setPassword(e.target.value)} required />
        </div>
        <div style={{ display:'flex', gap:8 }}>
          <button type="button" className="btn" onClick={genPass}>Gerar</button>
          <button type="submit" className="btn btn--primary">Criar</button>
        </div>
      </form>

      {/* Tabela */}
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th style={{ width: 220 }}>Nome</th>
              <th>Email</th>
              <th style={{ width: 100 }}>Função</th>
              <th style={{ width: 160 }}>Criado em</th>
              <th style={{ width: 290 }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {!loading && filtered.map(u => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td><span className="badge">{u.role}</span></td>
                <td>{new Date(u.createdAt).toLocaleString()}</td>
                <td style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                  <button className="btn" onClick={()=>rename(u.id, u.name)}>Renomear</button>
                  <button className="btn" onClick={()=>changeEmail(u.id, u.email)}>Trocar email</button>
                  <button className="btn" onClick={()=>changeRole(u.id, u.role)}>{u.role==='ADMIN'?'Tornar STAFF':'Tornar ADMIN'}</button>
                  <button className="btn" onClick={()=>resetPassword(u.id)}>Alterar senha</button>
                  <button className="btn btn--danger" onClick={()=>removeUser(u.id)}>Excluir</button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length===0 && (
              <tr><td colSpan={5} style={{ color:'var(--muted)', padding:14 }}>Nenhum usuário encontrado.</td></tr>
            )}
            {loading && (
              <tr><td colSpan={5} style={{ color:'var(--muted)', padding:14 }}>Carregando…</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
