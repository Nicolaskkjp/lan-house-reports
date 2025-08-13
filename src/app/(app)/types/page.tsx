'use client';
import { useEffect, useState } from 'react';

type TypeRow = { id:number; name:string; active:boolean };

export default function TypesPage() {
  const [rows, setRows] = useState<TypeRow[]>([]);
  const [name, setName] = useState('');

  const load = () => fetch('/api/types?all=1').then(r=>r.json()).then(setRows);
  useEffect(() => { load(); }, []);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/types', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name }) });
    if (res.ok) { setName(''); load(); } else alert('Erro ao adicionar');
  };

  const deactivate = async (id:number) => {
    if (!confirm('Desativar este tipo?')) return;
    const res = await fetch(`/api/types/${id}`, { method:'DELETE' });
    if (res.ok) load(); else alert('Erro');
  };

  const rename = async (id:number, oldName:string) => {
    const novo = prompt('Novo nome:', oldName);
    if (!novo || novo.trim()===oldName) return;
    const res = await fetch(`/api/types/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name: novo }) });
    if (res.ok) load(); else alert('Erro ao renomear');
  };

  const reactivate = async (id:number) => {
    const res = await fetch(`/api/types/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ active: true }) });
    if (res.ok) load(); else alert('Erro ao reativar');
  };

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <h1 style={{ fontSize:22, fontWeight:700, marginBottom:12 }}>Tipos de atendimento</h1>
  
      <form onSubmit={add} className="card" style={{ display:'flex', gap:8, marginBottom:12 }}>
        <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Novo tipo..." required />
        <button type="submit" className="btn">Adicionar</button>
      </form>
  
      <div className="card">
        <table className="table">
          <thead><tr><th>Nome</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            {rows.map(t=>(
              <tr key={t.id}>
                <td className="types__name">{t.name}</td>
                <td>{t.active ? 'Ativo' : 'Inativo'}</td>
                <td className="types__actions">
                  <button className="btn" onClick={()=>rename(t.id, t.name)}>Renomear</button>
                  {t.active
                    ? <button className="btn btn--ghost" onClick={()=>deactivate(t.id)}>Desativar</button>
                    : <button className="btn" onClick={()=>reactivate(t.id)}>Reativar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ marginTop:8, fontSize:12, color:'var(--muted)' }}>
          Desativar não apaga dados: é um <b>soft delete</b>. Reativar volta a aparecer no formulário.
        </p>
      </div>
    </div>
  );
}
