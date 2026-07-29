import React, { useMemo } from 'react'
import { createPortal } from 'react-dom'
import { AVATARS } from './config'

export function Avatar({ id, size = 44 }: { id: number; size?: number }) {
  const a = AVATARS[id % AVATARS.length]
  return (
    <span className="avatar" style={{ ['--sz' as string]: `${size}px`, background: a.bg }} aria-hidden>
      {a.emoji}
    </span>
  )
}

export function Ring({ progress, size = 280, stroke = 16, children }: { progress: number; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const off = c * (1 - Math.min(1, Math.max(0, progress)))
  return (
    <div className="ringwrap" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffd166" />
            <stop offset="100%" stopColor="#ff6b9d" />
          </linearGradient>
        </defs>
        <circle className="ring-bg" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} />
        <circle className="ring-fg" cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={off} />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  )
}

export function Sheet({ onClose, children }: { onClose?: () => void; children: React.ReactNode }) {
  // Portail vers <body> : l'écran animé derrière crée un contexte d'empilement
  // qui coincerait la modale sous la barre de navigation.
  return createPortal(
    <div className="sheet-backdrop" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="sheet" role="dialog" aria-modal="true">{children}</div>
    </div>,
    document.body,
  )
}

export function Stars() {
  const stars = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({ left: `${(i * 37 + 13) % 100}%`, top: `${(i * 53 + 7) % 100}%`, delay: `${(i % 7) * 0.5}s` })),
    [],
  )
  return (
    <div className="stars" aria-hidden>
      {stars.map((s, i) => (
        <i key={i} style={{ left: s.left, top: s.top, animationDelay: s.delay }} />
      ))}
    </div>
  )
}

export function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(value)} aria-valuemax={Math.round(max)}>
      <i style={{ width: `${Math.min(100, (value / Math.max(1, max)) * 100)}%` }} />
    </div>
  )
}
