import React, { useState } from 'react'
import { Avatar, Sheet } from '../components'
import { BADGES, GOVERNORATES, LEVELS, SECTIONS, levelForXp } from '../config'
import { computeStreak, totalValidatedMinutes, useStore } from '../store'
import { fmtMin } from '../utils'

export function Profile() {
  const { state, dispatch } = useStore()
  const user = state.user!
  const lvl = levelForXp(state.xp)
  const streak = computeStreak(state)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [showAbout, setShowAbout] = useState(false)
  const myBadges = BADGES.filter((b) => state.badges[b.id])

  const Toggle = ({ on, onChange, label, desc }: { on: boolean; onChange: (v: boolean) => void; label: string; desc?: string }) => (
    <button className="card row btn-block" style={{ textAlign: 'left' }} onClick={() => onChange(!on)} role="switch" aria-checked={on}>
      <div className="grow">
        <div style={{ fontWeight: 600, fontSize: 15 }}>{label}</div>
        {desc && <div className="faint" style={{ fontSize: 12.5 }}>{desc}</div>}
      </div>
      <span
        aria-hidden
        style={{
          width: 48, height: 28, borderRadius: 999, padding: 3, flexShrink: 0,
          background: on ? 'var(--zap)' : 'var(--card-strong)', transition: 'background 0.2s',
          display: 'inline-flex', justifyContent: on ? 'flex-end' : 'flex-start',
        }}
      >
        <i style={{ width: 22, height: 22, borderRadius: '50%', background: on ? 'var(--zap-ink)' : 'var(--ink-faint)', transition: 'all 0.2s' }} />
      </span>
    </button>
  )

  return (
    <div className="screen">
      <div className="center" style={{ paddingTop: 8 }}>
        <Avatar id={user.avatarId} size={84} />
        <h2 className="section-title" style={{ marginTop: 8 }}>{user.pseudo}</h2>
        <div className="muted" style={{ fontSize: 14 }}>
          {LEVELS.find((l) => l.id === user.level)?.label}
          {user.section ? ` · ${SECTIONS.find((s) => s.id === user.section)?.label}` : ''}
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 10, gap: 8 }}>
          <span className="pill">Nv.{lvl.level} · {lvl.title}</span>
          <span className="pill">🔥 {streak.current} (record {streak.best})</span>
          <span className="pill">⏱ {fmtMin(totalValidatedMinutes(state))}</span>
        </div>
      </div>

      {myBadges.length > 0 && (
        <>
          <h3 className="section-title" style={{ marginTop: 18 }}>Mes badges</h3>
          <div className="hstack-scroll">
            {myBadges.map((b) => (
              <span key={b.id} className="pill" style={{ fontSize: 14 }}>{b.emoji} {b.title}</span>
            ))}
          </div>
        </>
      )}

      <h3 className="section-title" style={{ marginTop: 18 }}>Paramètres</h3>
      <div className="stack" style={{ gap: 8 }}>
        <div className="card">
          <div className="label" style={{ marginBottom: 6 }}>📱 Téléphone (récap WhatsApp du vendredi)</div>
          <input
            className="field"
            type="tel"
            placeholder="+216 -- --- ---"
            defaultValue={user.phone ?? ''}
            onBlur={(e) => dispatch({ type: 'UPDATE_USER', patch: { phone: e.target.value.trim() || undefined } })}
          />
        </div>
        <div className="card">
          <div className="label" style={{ marginBottom: 6 }}>📍 Gouvernorat (classement régional)</div>
          <select
            className="field"
            value={user.governorate ?? ''}
            onChange={(e) => dispatch({ type: 'UPDATE_USER', patch: { governorate: e.target.value || undefined } })}
          >
            <option value="">— non renseigné —</option>
            {GOVERNORATES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <Toggle
          on={!user.optOutNational}
          onChange={(v) => dispatch({ type: 'UPDATE_USER', patch: { optOutNational: !v } })}
          label="Apparaître dans le classement national"
          desc="Si désactivé : seuls tes défis entre amis restent visibles"
        />
        <Toggle
          on={state.settings.sound}
          onChange={(v) => dispatch({ type: 'SET_SETTINGS', patch: { sound: v } })}
          label="Sons de célébration"
        />
        <Toggle
          on={state.settings.demoTime}
          onChange={(v) => dispatch({ type: 'SET_SETTINGS', patch: { demoTime: v } })}
          label="⚡ Mode démo (temps ×60)"
          desc="1 seconde réelle = 1 minute de révision — pour tester le prototype sans attendre. À désactiver pour réviser vraiment !"
        />
      </div>

      <h3 className="section-title" style={{ marginTop: 18 }}>À propos</h3>
      <div className="stack" style={{ gap: 8 }}>
        <button className="card row btn-block" style={{ textAlign: 'left' }} onClick={() => setShowAbout(true)}>
          <span style={{ fontSize: 22 }}>💜</span>
          <div className="grow" style={{ fontWeight: 600, fontSize: 15 }}>À propos · CGU · Confidentialité</div>
          <span className="faint">›</span>
        </button>
        <button className="btn btn-danger btn-block" onClick={() => setConfirmDelete(true)}>
          Supprimer mon compte
        </button>
      </div>

      {confirmDelete && (
        <Sheet onClose={() => setConfirmDelete(false)}>
          <div className="center">
            <div style={{ fontSize: 52 }}>🗑️</div>
            <h2 className="section-title">Supprimer ton compte ?</h2>
            <p className="muted" style={{ fontSize: 14.5 }}>
              Toutes tes données (sessions, streak, XP, badges) seront effacées
              de ce navigateur. En production : purge complète sous 30 jours.
              C’est définitif.
            </p>
            <button className="btn btn-danger btn-block" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'DELETE_ACCOUNT' })}>
              Oui, tout supprimer
            </button>
            <button className="btn btn-ghost btn-block" style={{ marginTop: 8 }} onClick={() => setConfirmDelete(false)}>
              Non, je reste 💪
            </button>
          </div>
        </Sheet>
      )}

      {showAbout && (
        <Sheet onClose={() => setShowAbout(false)}>
          <h2 className="section-title">À propos de Na9raw</h2>
          <div className="stack" style={{ marginTop: 10, fontSize: 14.5, color: 'var(--ink-dim)' }}>
            <p>
              <b style={{ color: 'var(--ink)' }}>Na9raw (نقراو)</b> est une
              web-app 100% gratuite pour réviser avec un timer, des streaks et
              des défis entre amis. <b style={{ color: 'var(--lilac)' }}>Un projet de Lycéena Academy</b> (Youthna SARL).
            </p>
            <p>
              <b style={{ color: 'var(--ink)' }}>Pour les parents :</b> pas de
              messagerie privée, pas de photo de profil, pas de nom complet
              public, pas de géolocalisation fine. Le public ne voit qu’un
              pseudo, un avatar illustré et un niveau scolaire.
            </p>
            <p>
              <b style={{ color: 'var(--ink)' }}>Données :</b> prénom, email,
              niveau scolaire (obligatoires) ; téléphone et gouvernorat
              (facultatifs). Suppression de compte en libre-service, purge sous
              30 jours. Consentement marketing explicite et jamais pré-coché.
            </p>
            <p className="faint" style={{ fontSize: 12.5 }}>
              Prototype MVP — les CGU et la politique de confidentialité
              complètes seront validées par le juridique avant tout lancement
              public (spec §9.4).
            </p>
          </div>
          <button className="btn btn-zap btn-block" style={{ marginTop: 12 }} onClick={() => setShowAbout(false)}>OK</button>
        </Sheet>
      )}
    </div>
  )
}
