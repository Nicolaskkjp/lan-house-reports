'use client';
import { useEffect, useMemo, useState } from 'react';
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from 'recharts';

type Opt = { id:number; name:string };

export default function DashboardPage() {
  const [data, setData] = useState<{name:string; value:number}[]>([]);
  const [users, setUsers] = useState<Opt[]>([]);
  const [types, setTypes] = useState<Opt[]>([]);
  const [userId, setUserId] = useState<number | ''>('');
  const [typeId, setTypeId] = useState<number | ''>('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  useEffect(() => { fetch('/api/users').then(r=>r.json()).then(setUsers); }, []);
  useEffect(() => { fetch('/api/types').then(r=>r.json()).then(setTypes); }, []);

  const qs = useMemo(()=>{
    const p = new URLSearchParams();
    if (start) p.set('start', start);
    if (end) p.set('end', end);
    if (userId) p.set('userId', String(userId));
    if (typeId) p.set('typeId', String(typeId));
    return p.toString();
  }, [start, end, userId, typeId]);

  const load = () => fetch(`/api/stats?${qs}`).then(r=>r.json()).then(d=>setData(d.byType||[]));
  useEffect(()=>{ load(); }, [qs]);

  const setRange = (days: number) => {
    const now = new Date();
    const to = now.toISOString().slice(0,10);
    const from = new Date(now.getTime() - (days-1)*24*3600*1000).toISOString().slice(0,10);
    setStart(from); setEnd(to);
  };

  return (
    <div className="page">
      <h1 style={{ fontSize:24, fontWeight:700, marginBottom:12 }}>Dashboard</h1>

      <div className="card" style={{ display:'flex', gap:8, flexWrap:'wrap', marginBottom:12 }}>
        <button className="btn" onClick={()=>setRange(1)}>Hoje</button>
        <button className="btn" onClick={()=>setRange(7)}>Últimos 7d</button>
        <button className="btn" onClick={()=>setRange(30)}>Últimos 30d</button>
        <input className="input" type="date" value={start} onChange={e=>setStart(e.target.value)} style={{ maxWidth:200 }} />
        <input className="input" type="date" value={end} onChange={e=>setEnd(e.target.value)} style={{ maxWidth:200 }} />
        <select className="select" value={userId} onChange={e=>setUserId(Number(e.target.value)||'')} style={{ maxWidth:220 }}>
          <option value="">Funcionário</option>
          {users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
        <select className="select" value={typeId} onChange={e=>setTypeId(Number(e.target.value)||'')} style={{ maxWidth:220 }}>
          <option value="">Tipo</option>
          {types.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <button className="btn" onClick={load}>Aplicar</button>
        <button className="btn btn--ghost" onClick={()=>{setStart(''); setEnd(''); setUserId(''); setTypeId('');}}>Limpar</button>
      </div>

      <div className="card" style={{ width:'100%', height: 360 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie dataKey="value" data={data} outerRadius={120} label />
            <Tooltip />
            {data.map((_, i) => <Cell key={i} />)}
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginTop:12, display:'flex', gap:8 }}>
        <a href="/reports/new" className="btn">Novo relatório</a>
        <a href="/reports" className="btn">Ver lista</a>
      </div>
    </div>
  );
}
