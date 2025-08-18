'use client';
import { useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';

type UserRow = { id: number; name: string; role: string };
type TypeRow = { id: number; name: string };

export default function NewReportPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [types, setTypes] = useState<TypeRow[]>([]);
  const [userId, setUserId] = useState<number | ''>('');
  const [serviceTypeId, setServiceTypeId] = useState<number | ''>('');
  const [solution, setSolution] = useState('');
  const [saving, setSaving] = useState(false);
  const { success, error } = useToast();

  useEffect(() => {
    fetch('/api/users', { cache: 'no-store' })
      .then(r => r.json()).then(setUsers)
      .catch(console.error);
  }, []);
  useEffect(() => {
    fetch('/api/types', { cache: 'no-store' })
      .then(r => r.json()).then(setTypes)
      .catch(console.error);
  }, []);

  // Converte '' -> '' e números -> number
  const parseSelect = (val: string) => (val === '' ? '' : Number(val));

  const allFilled = userId !== '' && serviceTypeId !== '' && solution.trim().length > 0;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allFilled || saving) return;
    setSaving(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // backend espera 'note' mesmo com label "Solução"
        body: JSON.stringify({ userId, serviceTypeId, note: solution.trim() }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j?.error || `status ${res.status}`);

      success('Relatório criado com sucesso!');
      // reset
      setUserId(''); setServiceTypeId(''); setSolution('');
    } catch (err) {
      console.error(err);
      error('Falha ao criar relatório');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Novo Relatório</h1>

      <form onSubmit={submit} className="card form-grid">
        <div>
          <label className="label">Funcionário</label>
          <select
            className="select"
            value={userId}
            onChange={e => setUserId(parseSelect(e.target.value))}
            required
          >
            <option value="">Selecione...</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Tipo de atendimento</label>
          <select
            className="select"
            value={serviceTypeId}
            onChange={e => setServiceTypeId(parseSelect(e.target.value))}
            required
          >
            <option value="">Selecione...</option>
            {types.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div>
          <label className="label">Solução</label>
          <input
            className="input"
            value={solution}
            onChange={e => setSolution(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn btn--primary" disabled={!allFilled || saving}>
          {saving ? 'Salvando…' : 'Salvar'}
        </button>
      </form>
    </div>
  );
}
