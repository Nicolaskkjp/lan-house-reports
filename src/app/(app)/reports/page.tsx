'use client';
import { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/Icon';
import { useToast } from '@/components/Toast';

type Row = {
  id: number;
  createdAt: string;
  note: string | null;
  user: { id:number; name:string };
  serviceType: { id:number; name:string };
  submittedById: number | null;               // a API também pode mandar submittedBy {id,name}; se quiser, dá pra usar direto
};
type Opt = { id:number; name:string };

export default function ReportsPage() {
  const { success, error } = useToast();

  const [rows, setRows] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);

  const [page, setPage] = useState(1);
  const pageSize = 25;

  const [users, setUsers] = useState<Opt[]>([]);
  const [types, setTypes] = useState<Opt[]>([]);

  const [q, setQ] = useState('');
  const [userId, setUserId] = useState<number | ''>('');
  const [typeId, setTypeId] = useState<number | ''>('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  // Converte select '' -> '' | number
  const parseSelect = (v: string) => (v === '' ? '' : Number(v));

  // params da busca
  const params = useMemo(() => {
    const p = new URLSearchParams();
    p.set('page', String(page));
    p.set('pageSize', String(pageSize));
    if (q) p.set('q', q);
    if (userId !== '') p.set('userId', String(userId));
    if (typeId !== '') p.set('typeId', String(typeId));
    if (start) p.set('start', start);
    if (end) p.set('end', end);
    return p.toString();
  }, [page, pageSize, q, userId, typeId, start, end]);

  // carrega lista
  const load = async () => {
    try {
      const res = await fetch(`/api/reports?${params}`, { cache: 'no-store' });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        const text = await res.text();
        throw new Error(`Resposta não-JSON (status ${res.status}): ${text.slice(0,200)}`);
      }
      const d = await res.json();
      setRows(d.items || []);
      setTotal(d.total || 0);
    } catch (e) {
      console.error('Falha ao carregar /api/reports:', e);
      error('Falha ao carregar relatórios');
    }
  };

  // carrega users/types (para filtros + CSV)
  useEffect(() => {
    fetch('/api/users', { cache: 'no-store' })
      .then(r => r.json())
      .then((arr) => {
        const list: Opt[] = Array.isArray(arr) ? arr.map((x:any)=>({ id:x.id, name:x.name })) : [];
        setUsers(list);
      })
      .catch(console.error);

    fetch('/api/types', { cache: 'no-store' })
      .then(r => r.json())
      .then((arr) => {
        const list: Opt[] = Array.isArray(arr) ? arr.map((x:any)=>({ id:x.id, name:x.name })) : [];
        setTypes(list);
      })
      .catch(console.error);
  }, []);

  // auto-carrega quando filtros/página mudarem
  useEffect(() => { load(); }, [params]);

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const nameById = useMemo(
    () => Object.fromEntries(users.map(u => [u.id, u.name])),
    [users]
  );

  // export CSV
  const exportCSV = () => {
    const header = ['Data','Tipo','Funcionário','Registrado por','Solução'];
    const lines = rows.map(r=>[
      new Date(r.createdAt).toLocaleString(),
      r?.serviceType?.name || '',
      r?.user?.name || '',
      r?.submittedById ? (nameById as any)[r.submittedById] ?? '-' : '-',
      String(r?.note||'').replace(/\n/g,' ')
    ]);
    const csv = [header,...lines]
      .map(a=>a.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type:'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'relatorios.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setQ(''); setUserId(''); setTypeId(''); setStart(''); setEnd('');
    setPage(1);
  };

  // regra de 24h
  const canDelete = (r: Row) => {
    const age = Date.now() - new Date(r.createdAt).getTime();
    return age <= 24 * 60 * 60 * 1000;
  };

  const removeReport = async (id:number) => {
    if (!confirm('Excluir este relatório? (permitido apenas até 24h após o registro)')) return;
    const res = await fetch(`/api/reports?id=${id}`, { method: 'DELETE' });
    const j = await res.json().catch(()=> ({}));
    if (!res.ok) {
      if (j?.error === 'too_old') error('Relatório com mais de 24h — exclusão bloqueada.');
      else if (j?.error === 'forbidden') error('Você não tem permissão para excluir este relatório.');
      else error('Falha ao excluir');
      return;
    }
    success('Relatório excluído!');
    load();
  };

  const [compact, setCompact] = useState(false);
  useEffect(() => { setCompact(localStorage.getItem('pref.compactTable') === '1'); }, []);

  return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginRight:'auto' }}>Relatórios</h1>
        <a href="/reports/new" className="btn btn--primary"><Icon name="plus" />Novo</a>
        <button onClick={exportCSV} className="btn btn--outline"><Icon name="list" />Exportar CSV</button>
      </div>

      {/* filtros */}
      <div className="card" style={{ display:'grid', gap:8, gridTemplateColumns:'1fr 220px 220px 170px 170px 140px', marginBottom:8 }}>
        <input className="input" placeholder="Buscar em Solução..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} />
        <select className="select" value={userId} onChange={e=>{setUserId(parseSelect(e.target.value)); setPage(1);}}>
          <option value="">Funcionário</option>
          {users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select className="select" value={typeId} onChange={e=>{setTypeId(parseSelect(e.target.value)); setPage(1);}}>
          <option value="">Tipo</option>
          {types.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <input className="input" type="date" value={start} onChange={e=>{setStart(e.target.value); setPage(1);}} />
        <input className="input" type="date" value={end} onChange={e=>{setEnd(e.target.value); setPage(1);}} />
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn" onClick={()=>{ setPage(1); load(); }}>Filtrar</button>
          <button className="btn btn--ghost" onClick={resetFilters}>Limpar</button>
        </div>
      </div>

      {/* total */}
      <div style={{ color:'var(--muted)', marginBottom:8 }}>
        {total} relatório(s) encontrados
      </div>

      {/* tabela */}
      <div className="card" style={{ overflowX:'auto' }}>
        <table className={`table ${compact ? 'compact' : ''}`} style={{ minWidth:1000 }}>
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Tipo</th>
              <th>Funcionário</th>
              <th>Registrado por</th>
              <th>Solução</th>
              <th style={{width:140}}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id}>
                <td>{new Date(r.createdAt).toLocaleString()}</td>
                <td>{r?.serviceType?.name}</td>
                <td>{r?.user?.name}</td>
                <td>{r?.submittedById ? (nameById as any)[r.submittedById] ?? '-' : '-'}</td>
                <td>{r?.note}</td>
                <td style={{ display:'flex', gap:8 }}>
                  <button
                    className="btn btn--danger"
                    onClick={()=>removeReport(r.id)}
                    disabled={!canDelete(r)}
                    title={canDelete(r) ? 'Excluir' : 'Só pode excluir até 24h após criado'}
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={6} style={{ color:'var(--muted)', padding:14 }}>Nenhum relatório encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* paginação */}
      <div style={{ marginTop:12, display:'flex', gap:8, alignItems:'center' }}>
        <button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>← Anterior</button>
        <span>Página {page} de {pages}</span>
        <button className="btn" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Próxima →</button>
      </div>
    </div>
  );
}
