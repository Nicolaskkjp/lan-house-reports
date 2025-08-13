'use client';

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const chars = (parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '');
  return chars.toUpperCase();
}
function hashColor(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  const base = Math.abs(h) % 360;
  return `hsl(${base}, 70%, 45%)`;
}

export default function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  const bg = hashColor(name || 'VR');
  const style: React.CSSProperties = {
    width: size, height: size, borderRadius: '50%',
    display: 'grid', placeItems: 'center',
    fontWeight: 700, fontSize: Math.max(10, Math.floor(size * 0.45)),
    color: 'white', background: bg, border: '1px solid rgba(255,255,255,.15)',
  };
  return <div style={style} title={name}>{initials(name || 'VR')}</div>;
}
