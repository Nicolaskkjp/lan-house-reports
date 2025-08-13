'use client';
import { useEffect, useState } from 'react';

type UserRow = { id: number; name: string; role: string };
type TypeRow = { id: number; name: string };

export default function NewReportPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [types, setTypes] = useState<TypeRow[]>([]);
  const [userId, setUserId] = useState<number | ''>('');
  const [serviceTypeId, setServiceTypeId] = useState<number | ''>('');
  const [solution, setSolution] = useState('');

  useEffect(() => { fetch('/api/users').then(r=>r.json()).then(setUsers); }, []);
  useEffect(() => { fetch('/api/types').then(r=>r.json()).then(setTypes); }, []);

  const allFilled = !!userId && !!serviceTypeId && solution.trim().length > 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allFilled) return;
    const res = await fetch('/api/reports', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: Number(userId), serviceTypeId: Number(serviceTypeId), note: solution.trim() }),
    });
    if (res.ok) { alert('Relatório criado!'); setUserId(''); setServiceTypeId(''); setSolution(''); }
    else { const j = await res.json().catch(()=>({})); alert('Erro: ' + (j.error || res.status)); }
  };

  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Novo Relatório</h1>
      <form onSubmit={submit} className="card form-grid">
        <div>
          <label className="label">Funcionário</label>
          <select className="select" value={userId} onChange={e=>setUserId(Number(e.target.value))} required>
            <option value="">Selecione...</option>
            {users.map(u=> <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Tipo de atendimento</label>
          <select className="select" value={serviceTypeId} onChange={e=>setServiceTypeId(Number(e.target.value))} required>
            <option value="">Selecione...</option>
            {types.map(t=> <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Solução</label>
          <input className="input" value={solution} onChange={e=>setSolution(e.target.value)} required />
        </div>

        <button type="submit" className={`btn btn--primary`} disabled={!allFilled}>Salvar</button>
      </form>

      <div style={{ marginTop: 16 }}>
        <a href="/types" style={{ textDecoration:'underline' }}>Gerenciar tipos de atendimento</a>
      </div>
    </div>
  );
}
