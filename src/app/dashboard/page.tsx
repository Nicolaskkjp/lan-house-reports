'use client';
import { useEffect, useState } from 'react';
import { PieChart, Pie, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function DashboardPage() {
  const [data, setData] = useState<{name:string; value:number}[]>([]);
  useEffect(() => { fetch('/api/stats').then(r=>r.json()).then(d=>setData(d.byType||[])); }, []);

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Dashboard</h1>
      <div style={{ width:'100%', height: 360, border:'1px solid #eee', borderRadius:12 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie dataKey="value" data={data} outerRadius={120} label />
            <Tooltip />
            {data.map((_, i) => <Cell key={i} />)}
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div style={{ marginTop: 12, display:'flex', gap:12 }}>
        <a href="/reports/new" style={{ padding:8, border:'1px solid #ddd', borderRadius:8 }}>Novo relatório</a>
        <a href="/reports" style={{ padding:8, border:'1px solid #ddd', borderRadius:8 }}>Ver lista</a>
      </div>
    </div>
  );
}
