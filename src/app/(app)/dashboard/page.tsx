'use client';
import { useEffect, useMemo, useState } from 'react';
import Icon from '@/components/Icon';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

type Opt = { id:number; name:string };

type Kpis = { today:number; last7d:number; last30d:number; total:number };
type Dash = {
  rangeDays: number;
  perDay: { date:string; value:number }[];
  byType: { name:string; value:number }[];
  byUser: { name:string; value:number }[];
  byHour: { hour:number; value:number }[];
  byWeekday: { name:string; value:number }[];
  leader: { name:string; value:number };
};

const COLORS = ['#4f46e5', '#22c55e', '#f59e0b', '#ef4444', '#06b6d4', '#a855f7'];

export default function DashboardPage() {
  const [kpis, setKpis] = useState<Kpis>({ today:0, last7d:0, last30d:0, total:0 });
  const [dash, setDash] = useState<Dash | null>(null);
  const [days, setDays] = useState<7 | 30 | 90>(7);

  // filtros existentes (mantive se quiser reaproveitar)
  const [users, setUsers] = useState<Opt[]>([]);
  const [types, setTypes] = useState<Opt[]>([]);
  const [userId, setUserId] = useState<number | ''>('');
  const [typeId, setTypeId] = useState<number | ''>('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  useEffect(() => { fetch('/api/users').then(r=>r.json()).then(setUsers); }, []);
  useEffect(() => { fetch('/api/types').then(r=>r.json()).then(setTypes); }, []);
  useEffect(() => { fetch('/api/stats/kpis').then(r=>r.json()).then(setKpis); }, []);

  // preferencia local de range
  useEffect(() => {
    const pref = localStorage.getItem('pref.dashboardRange');
    if (pref === 'today') { const d = new Date().toISOString().slice(0,10); setStart(d); setEnd(d); setDays(7); }
    if (pref === '7') setDays(7 as any);
    if (pref === '30') setDays(30 as any);
  }, []);

  const qs = useMemo(()=>{
    const p = new URLSearchParams();
    if (start) p.set('start', start);
    if (end) p.set('end', end);
    if (userId) p.set('userId', String(userId));
    if (typeId) p.set('typeId', String(typeId));
    return p.toString();
  }, [start, end, userId, typeId]);

  // carrega estatísticas do dashboard
  const loadDash = () => fetch(`/api/stats/dashboard?days=${days}`).then(r=>r.json()).then(setDash);
  useEffect(()=>{ loadDash(); }, [days]);

  // carrega pizza por tipo (existente) se você quiser manter; não é necessário aqui
  const setRange = (d: 7|30|90) => setDays(d);

  return (
    <div className="page">
      <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
        <h1 style={{ fontSize:24, fontWeight:800, marginRight:'auto' }}>Dashboard</h1>
        <div className="btn-group" style={{ display:'flex', gap:8 }}>
          <button className={`btn ${days===7?'btn--primary':''}`} onClick={()=>setRange(7)}>7 dias</button>
          <button className={`btn ${days===30?'btn--primary':''}`} onClick={()=>setRange(30)}>30 dias</button>
          <button className={`btn ${days===90?'btn--primary':''}`} onClick={()=>setRange(90)}>90 dias</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpis">
        <div className="card kpi"><div className="kpi__label">Total de Atendimentos</div><div className="kpi__value">{kpis.total}</div></div>
        <div className="card kpi"><div className="kpi__label">Atendimentos Hoje</div><div className="kpi__value">{kpis.today}</div></div>
        <div className="card kpi"><div className="kpi__label">Últimos 7 dias</div><div className="kpi__value">{kpis.last7d}</div></div>
        <div className="card kpi"><div className="kpi__label">Últimos 30 dias</div><div className="kpi__value">{kpis.last30d}</div></div>
      </div>

      {/* Atendente destaque */}
      <div className="card" style={{ marginBottom:12 }}>
        <div style={{ fontSize:18, fontWeight:800, marginBottom:6 }}>
          🏅 Atendente destaque ({days}d)
        </div>
        <div style={{ fontSize:20, color:'var(--brand)', fontWeight:800 }}>{dash?.leader?.name || '—'}</div>
        <div style={{ color:'var(--muted)', marginTop:4 }}>
          com {dash?.leader?.value ?? 0} atendimentos no período selecionado
        </div>
      </div>

      {/* Linha: Atendimentos por dia (grande) */}
      <div className="card" style={{ width:'100%', height: 340, marginBottom:12 }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, fontWeight:800, marginBottom:6 }}>
          <Icon name="chart"/><span>Atendimentos por Dia</span>
        </div>
        <div style={{ color:'var(--muted)', marginBottom:8 }}>Evolução diária no período selecionado</div>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={dash?.perDay || []}>
            <CartesianGrid strokeOpacity={0.2} />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Line type="monotone" dataKey="value" dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Grid 2 colunas: Tipos (barra) + Por atendente (pizza) */}
      <div className="grid-2">
        <div className="card" style={{ height: 320 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, fontWeight:800, marginBottom:6 }}>
            <Icon name="list"/><span>Tipos de Atendimento Mais Comuns</span>
          </div>
          <div style={{ color:'var(--muted)', marginBottom:8 }}>Top 5 tipos no período</div>
          <ResponsiveContainer width="100%" height="75%">
            <BarChart data={dash?.byType || []}>
              <CartesianGrid strokeOpacity={0.2} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value">
                {(dash?.byType || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ height: 320 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, fontWeight:800, marginBottom:6 }}>
            <Icon name="user"/><span>Relatórios por Atendente</span>
          </div>
          <div style={{ color:'var(--muted)', marginBottom:8 }}>Participação por atendente</div>
          <ResponsiveContainer width="100%" height="75%">
            <PieChart>
              <Pie dataKey="value" data={dash?.byUser || []} innerRadius={60} outerRadius={100} label>
                {(dash?.byUser || []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Grid 2 colunas: Por hora + Por dia da semana */}
      <div className="grid-2">
        <div className="card" style={{ height: 300 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, fontWeight:800, marginBottom:6 }}>
            <Icon name="chart"/><span>Atendimentos por Hora do Dia</span>
          </div>
          <ResponsiveContainer width="100%" height="75%">
            <BarChart data={dash?.byHour || []}>
              <CartesianGrid strokeOpacity={0.2} />
              <XAxis dataKey="hour" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ height: 300 }}>
          <div style={{ display:'flex', alignItems:'center', gap:8, fontWeight:800, marginBottom:6 }}>
            <Icon name="chart"/><span>Atendimentos por Dia da Semana</span>
          </div>
          <ResponsiveContainer width="100%" height="75%">
            <BarChart data={dash?.byWeekday || []}>
              <CartesianGrid strokeOpacity={0.2} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
