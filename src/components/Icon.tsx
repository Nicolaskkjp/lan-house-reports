'use client';
import React from 'react';

type IconName =
  | 'home' | 'list' | 'plus' | 'tag'
  | 'settings' | 'logout' | 'user' | 'chart'
  | 'chevron-left' | 'chevron-right' | 'menu'
  | 'lock';


export default function Icon({
  name, size = 18, stroke = 1.8, className = '',
}: { name: IconName; size?: number; stroke?: number; className?: string }) {
  const common: React.SVGProps<SVGSVGElement> = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', strokeWidth: stroke,
    strokeLinecap: 'round', strokeLinejoin: 'round', className,
  };
  switch (name) {
    case 'home':     return (<svg {...common}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>);
    case 'list':     return (<svg {...common}><path d="M8 6h12M8 12h12M8 18h12"/><path d="M3 6h.01M3 12h.01M3 18h.01"/></svg>);
    case 'plus':     return (<svg {...common}><path d="M12 5v14M5 12h14"/></svg>);
    case 'tag':      return (<svg {...common}><path d="M20.59 13.41 12 22l-8-8V4h10l6.59 6.59z"/><circle cx="7.5" cy="8.5" r="1.5"/></svg>);
    case 'settings': return (<svg {...common}><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.08a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.08a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06A2 2 0 1 1 7.03 3.4l.06.06c.48.48 1.18.62 1.82.33A1.65 1.65 0 0 0 10.42 2H10.5a2 2 0 1 1 4 0v.08a1.65 1.65 0 0 0 1 1.51c.64.29 1.34.15 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82c.29.64.15 1.34-.33 1.82l-.06.06c-.43.43-1.02.64-1.61.58"/></svg>);
    case 'logout':   return (<svg {...common}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/></svg>);
    case 'user':     return (<svg {...common}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>);
    case 'chart':    return (<svg {...common}><path d="M3 3v18h18"/><path d="M7 16V8"/><path d="M12 16V4"/><path d="M17 16v-6"/></svg>);
    default:         return (<svg {...common}><circle cx="12" cy="12" r="9"/></svg>);
    case 'chevron-left':
  return (<svg {...common}><path d="M15 18l-6-6 6-6"/></svg>);
case 'chevron-right':
  return (<svg {...common}><path d="M9 6l6 6-6 6"/></svg>);
case 'menu':
  return (<svg {...common}><path d="M3 6h18M3 12h18M3 18h18"/></svg>);
case 'lock':
  return (<svg {...common}><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>);

  }
}
