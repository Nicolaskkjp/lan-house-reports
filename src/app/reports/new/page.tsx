'use client';
import { useEffect, useState } from 'react';

export default function NewReportPage() {
  const [types, setTypes] = useState<{id:number; name:string}[]>([]);
  const [serviceTypeId, setServiceTypeId] = useState<number | ''>('');
  const [note, setNote] = useState('');

  useEffect(() => {
    fetch('/api/types').then(r=>r.json()).then(setTypes);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceTypeId) return alert('Escolha um tipo');
    const res = await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceTypeId: Number(serviceTypeId), note: note || undefined }),
    });
    if (res.ok) { alert('Relatório criado!'); setServiceTypeId(''); setNote(''); }
    else { const j = await res.json().catch(()=>({})); alert('Erro: ' + (j.error || res.status)); }
  };

  return (
    <div style={{ padding: 16, maxWidth: 520 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Novo Relatório</h1>
      <form onSubmit={submit} style={{ display: 'grid', gap: 12 }}>
        <label>
          <div style={{ fontSize: 12, color: '#555' }}>Tipo de atendimento</div>
          <select
            value={serviceTypeId}
            onChange={(e)=>setServiceTypeId(Number(e.target.value))}
            style={{ width:'100%', padding: 8 }}
          >
            <option value="">Selecione...</option>
            {types.map(t=> <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>

        <label>
          <div style={{ fontSize: 12, color: '#555' }}>Observações (opcional)</div>
          <input value={note} onChange={e=>setNote(e.target.value)} style={{ width:'100%', padding: 8 }} />
        </label>

        <button type="submit" style={{ padding: 10, borderRadius: 8 }}>Salvar</button>
      </form>
    </div>
  );
}
