'use client';
import { useEffect, useState } from 'react';

type Me = { id:number; name:string; email:string; role:'ADMIN'|'STAFF'; createdAt:string };

export default function SettingsPage() {
  const [me, setMe] = useState<Me | null>(null);
  const [name, setName] = useState('');
  const [savingName, setSavingName] = useState(false);

  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [newPw2, setNewPw2] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  // preferências locais
  const [dashRange, setDashRange] = useState<string>( '');
  const [compact, setCompact] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/me').then(r=>r.json()).then((u:Me)=>{ setMe(u); setName(u.name); });
    // carrega prefs do navegador
    setDashRange(localStorage.getItem('pref.dashboardRange') || '');
    setCompact(localStorage.getItem('pref.compactTable') === '1');
  }, []);

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    const res = await fetch('/api/me', {
      method:'PATCH', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ name }),
    });
    setSavingName(false);
    if (!res.ok) { alert('Erro ao salvar nome'); return; }
    const u = await res.json();
    setMe(u);
    alert('Nome atualizado!');
  };

  const changePw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== newPw2) { alert('Confirmação não confere'); return; }
    setSavingPw(true);
    const res = await fetch('/api/me/password', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ currentPassword: curPw, newPassword: newPw }),
    });
    setSavingPw(false);
    const j = await res.json().catch(()=>({}));
    if (!res.ok) { alert('Erro: ' + (j.error || res.status)); return; }
    setCurPw(''); setNewPw(''); setNewPw2('');
    alert('Senha alterada!');
  };

  const savePrefs = () => {
    if (dashRange) localStorage.setItem('pref.dashboardRange', dashRange);
    else localStorage.removeItem('pref.dashboardRange');
    localStorage.setItem('pref.compactTable', compact ? '1' : '0');
    alert('Preferências salvas neste navegador!');
  };

  return (
    <div className="page" style={{ maxWidth: 760 }}>
      <h1 style={{ fontSize:22, fontWeight:700, marginBottom:12 }}>Configurações</h1>

      {/* Perfil */}
      <div className="card" style={{ marginBottom:12, display:'grid', gap:10 }}>
        <div style={{ display:'flex', gap:12, alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>Perfil</div>
            <div style={{ fontWeight:700 }}>{me?.name}</div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>{me?.email} · <b>{me?.role}</b></div>
          </div>
          <div style={{ fontSize:12, color:'var(--muted)' }}>
            Criado em {me ? new Date(me.createdAt).toLocaleDateString() : '—'}
          </div>
        </div>

        <form onSubmit={saveName} style={{ display:'grid', gap:8 }}>
          <label className="label">Nome</label>
          <input className="input" value={name} onChange={e=>setName(e.target.value)} />
          <button className="btn" disabled={savingName || name.trim()===me?.name}>Salvar nome</button>
        </form>
      </div>

      {/* Senha */}
      <div className="card" style={{ marginBottom:12 }}>
        <div style={{ fontSize:12, color:'var(--muted)', marginBottom:8 }}>Trocar senha</div>
        <form onSubmit={changePw} style={{ display:'grid', gap:8 }}>
          <label className="label">Senha atual</label>
          <input className="input" type="password" value={curPw} onChange={e=>setCurPw(e.target.value)} />

          <label className="label">Nova senha</label>
          <input className="input" type="password" value={newPw} onChange={e=>setNewPw(e.target.value)} />

          <label className="label">Confirmar nova senha</label>
          <input className="input" type="password" value={newPw2} onChange={e=>setNewPw2(e.target.value)} />

          <button className="btn" disabled={savingPw || !curPw || !newPw || !newPw2}>Alterar senha</button>
        </form>
      </div>

      {/* Preferências do navegador */}
      <div className="card" style={{ display:'grid', gap:10 }}>
        <div style={{ fontSize:12, color:'var(--muted)' }}>Preferências (válidas só neste navegador)</div>

        <label className="label">Período padrão do Dashboard</label>
        <select className="select" value={dashRange} onChange={e=>setDashRange(e.target.value)}>
          <option value="">— Nenhum (deixa como está) —</option>
          <option value="today">Hoje</option>
          <option value="7">Últimos 7 dias</option>
          <option value="30">Últimos 30 dias</option>
        </select>

        <label className="label" style={{ display:'flex', alignItems:'center', gap:8 }}>
          <input
            type="checkbox"
            checked={compact}
            onChange={e=>setCompact(e.target.checked)}
            style={{ width:18, height:18 }}
          />
          Tabela compacta em “Relatórios”
        </label>

        <button className="btn" onClick={savePrefs}>Salvar preferências</button>
      </div>
    </div>
  );
}
