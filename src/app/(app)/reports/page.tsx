'use client';
import { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/Icon';


type Row = {
  id: number;
  createdAt: string;
  note: string | null;
  user: { id:number; name:string };
  serviceType: { id:number; name:string };
  submittedById: number | null;
};
type Opt = { id:number; name:string };

export default function ReportsPage() {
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

  const params = useMemo(() => {
    const p = new URLSearchParams();
    p.set('page', String(page));
    p.set('pageSize', String(pageSize));
    if (q) p.set('q', q);
    if (userId) p.set('userId', String(userId));
    if (typeId) p.set('typeId', String(typeId));
    if (start) p.set('start', start);
    if (end) p.set('end', end);
    return p.toString();
  }, [page, pageSize, q, userId, typeId, start, end]);

  const load = async () => {
    try {
      const res = await fetch(`/api/reports?${params}`, { cache: 'no-store' });
  
      // Se a resposta não for JSON (ex.: HTML de redirect), trate como erro.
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
      alert('Falha ao carregar relatórios. Veja o console para detalhes.');
    }
  };
  

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const nameById = useMemo(()=>Object.fromEntries(users.map(u=>[u.id,u.name])),[users]);

  const exportCSV = () => {
    const header = ['Data','Tipo','Funcionário','Registrado por','Solução'];
    const lines = rows.map(r=>[
      new Date(r.createdAt).toLocaleString(),
      r?.serviceType?.name || '',
      r?.user?.name || '',
      r?.submittedById ? (nameById as any)[r.submittedById] ?? '-' : '-',
      String(r?.note||'').replace(/\n/g,' ')
    ]);
    const csv = [header,...lines].map(a=>a.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type:'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = 'relatorios.csv'; a.click(); URL.revokeObjectURL(url);
  };

  const resetFilters = () => { setQ(''); setUserId(''); setTypeId(''); setStart(''); setEnd(''); setPage(1); };


  const [compact, setCompact] = useState(false);
  useEffect(() => { setCompact(localStorage.getItem('pref.compactTable') === '1'); }, []);


  return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
        <h1 style={{ fontSize:22, fontWeight:700, marginRight:'auto' }}>Relatórios</h1>
        <a href="/reports/new" className="btn btn--primary"><Icon name="plus" />Novo</a>
        <button onClick={exportCSV} className="btn btn--outline"><Icon name="list" />Exportar CSV</button>
    </div>

      <div className="card" style={{ display:'grid', gap:8, gridTemplateColumns:'1fr 220px 220px 170px 170px 140px', marginBottom:12 }}>
        <input className="input" placeholder="Buscar em Solução..." value={q} onChange={e=>{setQ(e.target.value); setPage(1);}} />
        <select className="select" value={userId} onChange={e=>{setUserId(Number(e.target.value)||''); setPage(1);}}>
          <option value="">Funcionário</option>
          {users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select className="select" value={typeId} onChange={e=>{setTypeId(Number(e.target.value)||''); setPage(1);}}>
          <option value="">Tipo</option>
          {types.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <input className="input" type="date" value={start} onChange={e=>{setStart(e.target.value); setPage(1);}} />
        <input className="input" type="date" value={end} onChange={e=>{setEnd(e.target.value); setPage(1);}} />
        <div style={{ display:'flex', gap:8 }}>
          <button className="btn" onClick={load}>Filtrar</button>
          <button className="btn btn--ghost" onClick={resetFilters}>Limpar</button>
        </div>
      </div>

      <div className="card" style={{ overflowX:'auto' }}>
        <table className={`table ${compact ? 'compact' : ''}`} style={{ minWidth:900 }}>
          <thead>
            <tr><th>Data/Hora</th><th>Tipo</th><th>Funcionário</th><th>Registrado por</th><th>Solução</th></tr>
          </thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id}>
                <td>{new Date(r.createdAt).toLocaleString()}</td>
                <td>{r?.serviceType?.name}</td>
                <td>{r?.user?.name}</td>
                <td>{r?.submittedById ? (nameById as any)[r.submittedById] ?? '-' : '-'}</td>
                <td>{r?.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ marginTop:12, display:'flex', gap:8, alignItems:'center' }}>
        <button className="btn" disabled={page<=1} onClick={()=>setPage(p=>p-1)}>← Anterior</button>
        <span>Página {page} de {pages}</span>
        <button className="btn" disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Próxima →</button>
      </div>
    </div>
  );
}
