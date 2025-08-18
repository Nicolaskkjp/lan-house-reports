'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/components/Toast';

type TypeRow = { id: number; name: string; active: boolean };

export default function TypesPage() {
  const { success, error } = useToast();
  const [rows, setRows] = useState<TypeRow[]>([]);
  const [name, setName] = useState('');

  // Carrega lista
  const load = async () => {
    try {
      const res = await fetch('/api/types', { cache: 'no-store' });
      const data = await res.json().catch(() => []);
      const list: TypeRow[] = Array.isArray(data) ? data : (data.items || data.types || []);
      setRows(list || []);
    } catch (e) {
      console.error(e);
      error('Falha ao carregar tipos');
    }
  };

  useEffect(() => { load(); }, []);

  // ADICIONAR
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;

    const res = await fetch('/api/types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: n }),
    });

    if (res.ok) {
      success('Tipo adicionado!');
      setName('');
      load();
    } else {
      const j = await res.json().catch(() => ({}));
      error(j?.error || 'Falha ao adicionar');
    }
  };

  // DESATIVAR (DELETE)
  const deactivate = async (id: number) => {
    if (!confirm('Desativar este tipo?')) return;
    const res = await fetch(`/api/types?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      success('Tipo desativado!');
      load();
    } else {
      error('Erro ao desativar');
    }
  };

  // RENOMEAR (PATCH)
  const rename = async (id: number, oldName: string) => {
    const novo = prompt('Novo nome', oldName);
    if (novo === null) return;               // cancelado
    const newName = novo.trim();
    if (!newName || newName === oldName) return;

    const res = await fetch(`/api/types?id=${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName }),
    });

    if (res.ok) {
      success('Tipo renomeado!');
      load();
    } else {
      const j = await res.json().catch(() => ({}));
      error(j?.error || 'Falha ao renomear');
    }
  };

  // REATIVAR (PUT)
  const reactivate = async (id: number) => {
    const res = await fetch(`/api/types?id=${id}`, { method: 'PUT' });
    if (res.ok) {
      success('Tipo reativado!');
      load();
    } else {
      error('Erro ao reativar');
    }
  };

  return (
    <div className="page" style={{ maxWidth: 720 }}>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 12 }}>Tipos de atendimento</h1>

      <form onSubmit={add} className="card" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <input
          className="input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Novo tipo..."
          required
        />
        <button type="submit" className="btn btn--primary">Adicionar</button>
      </form>

      <div className="card">
        <table className="table">
          <thead>
            <tr><th>Nome</th><th>Status</th><th>Ações</th></tr>
          </thead>
          <tbody>
            {rows.map(t => (
              <tr key={t.id}>
                <td className="types__name">{t.name}</td>
                <td>{t.active ? 'Ativo' : 'Inativo'}</td>
                <td className="types__actions" style={{ display:'flex', gap:8 }}>
                  <button className="btn" onClick={() => rename(t.id, t.name)}>Renomear</button>
                  {t.active
                    ? <button className="btn btn--outline" onClick={() => deactivate(t.id)}>Desativar</button>
                    : <button className="btn btn--primary" onClick={() => reactivate(t.id)}>Reativar</button>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={3} style={{ color:'var(--muted)', padding:16 }}>Nenhum tipo cadastrado.</td></tr>
            )}
          </tbody>
        </table>
        <p style={{ marginTop:8, fontSize:12, color:'var(--muted)' }}>
          Desativar não apaga dados (soft delete). Você pode reativar quando quiser.
        </p>
      </div>
    </div>
  );
}
