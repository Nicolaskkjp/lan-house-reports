'use client';
import { useEffect, useState } from 'react';

export default function ReportsPage() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => { fetch('/api/reports').then(r=>r.json()).then(setRows); }, []);

  const downloadCSV = () => {
    const header = ['Data','Tipo','Funcionário','Obs'];
    const lines = rows.map(r => [
      new Date(r.createdAt).toLocaleString(),
      r?.serviceType?.name || '',
      r?.user?.name || '',
      String(r?.note || '').replace(/\n/g, ' ')
    ]);
    const csv = [header, ...lines].map(a=>a.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type:'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'relatorios.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom: 12 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Relatórios</h1>
        <a href="/reports/new" style={{ padding:8, border:'1px solid #ddd', borderRadius:8 }}>Novo</a>
        <button onClick={downloadCSV} style={{ padding:8, border:'1px solid #ddd', borderRadius:8 }}>Exportar CSV</button>
      </div>
      <div style={{ overflowX:'auto' }}>
        <table style={{ minWidth: 720 }}>
          <thead>
            <tr><th>Data/Hora</th><th>Tipo</th><th>Funcionário</th><th>Obs</th></tr>
          </thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id}>
                <td>{new Date(r.createdAt).toLocaleString()}</td>
                <td>{r?.serviceType?.name}</td>
                <td>{r?.user?.name}</td>
                <td>{r?.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
