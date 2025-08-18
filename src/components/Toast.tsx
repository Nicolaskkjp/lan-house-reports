'use client';
import React, { createContext, useContext, useMemo, useRef, useState } from 'react';

type ToastKind = 'success' | 'error' | 'info';
type ToastItem = { id: number; kind: ToastKind; msg: string; };
type ToastCtx = {
  show: (msg: string, kind?: ToastKind) => void;
  success: (msg: string) => void;
  error: (msg: string) => void;
  info: (msg: string) => void;
};

const Ctx = createContext<ToastCtx | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(1);

  const api = useMemo<ToastCtx>(() => ({
    show: (msg, kind = 'info') => {
      const id = idRef.current++;
      setItems(prev => [...prev, { id, kind, msg }]);
      setTimeout(() => setItems(prev => prev.filter(t => t.id !== id)), 3500);
    },
    success: (msg) => api.show(msg, 'success'),
    error: (msg) => api.show(msg, 'error'),
    info: (msg) => api.show(msg, 'info'),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), []);

  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toast__wrap" aria-live="polite" aria-atomic="true">
        {items.map(t => (
          <div key={t.id} className={`toast toast--${t.kind}`}>
            <span className="toast__dot" />
            <div className="toast__msg">{t.msg}</div>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast deve ser usado dentro de <ToastProvider>');
  return ctx;
}
