import React, { useState } from 'react'
import { Bar, Sheet } from '../components'
import { BADGES, REWARDS, type RewardDef } from '../config'
import { computeStreak, totalValidatedMinutes, useStore } from '../store'
import { fmtMin } from '../utils'

export function Rewards() {
  const { state } = useStore()
  const totalMin = totalValidatedMinutes(state)
  const streak = computeStreak(state)
  const [viewing, setViewing] = useState<RewardDef | null>(null)

  const progressFor = (r: RewardDef): { value: number; max: number; text: string } => {
    if (r.condition.type === 'hours') {
      const max = r.condition.hours * 60
      return { value: Math.min(totalMin, max), max, text: `${fmtMin(totalMin)} / ${r.condition.hours}h` }
    }
    if (r.condition.type === 'streak') {
      return { value: Math.min(streak.current, r.condition.days), max: r.condition.days, text: `streak ${streak.current} / ${r.condition.days} j` }
    }
    return { value: 0, max: 1, text: 'top 10 mensuel national' }
  }

  return (
    <div className="screen">
      <h2 className="section-title">Récompenses 🎁</h2>
      <p className="muted" style={{ fontSize: 14.5 }}>
        Ton effort débloque du vrai contenu premium Lycéena. Pas de pub — que du mérite.
      </p>

      <div className="stack" style={{ marginTop: 12 }}>
        {REWARDS.map((r) => {
          const unlocked = !!state.unlocks[r.id]
          const p = progressFor(r)
          return (
            <div key={r.id} className={`card reward-row ${unlocked ? 'unlocked' : ''}`}>
              <div className="reward-emoji">{unlocked ? r.emoji : '🔒'}</div>
              <div className="grow">
                <div style={{ fontWeight: 700, fontSize: 15.5 }}>{r.title}</div>
                <div className="muted" style={{ fontSize: 13 }}>{r.desc}</div>
                {!unlocked && (
                  <div style={{ marginTop: 6 }}>
                    <Bar value={p.value} max={p.max} />
                    <div className="faint" style={{ fontSize: 12, marginTop: 3 }}>{p.text}</div>
                  </div>
                )}
                {unlocked && (
                  <button className="btn btn-zap btn-sm" style={{ marginTop: 8 }} onClick={() => setViewing(r)}>
                    {r.kind === 'pdf' ? '📄 Ouvrir les fiches' : r.kind === 'video' ? '▶ Regarder' : r.kind === 'live' ? '🎤 Voir la séance' : '🏅 Détails'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <h3 className="section-title" style={{ marginTop: 20 }}>Badges</h3>
      <div className="badge-grid" style={{ marginTop: 8 }}>
        {BADGES.map((b) => {
          const has = !!state.badges[b.id]
          return (
            <div key={b.id} className={`badge-cell ${has ? '' : 'locked'}`} title={b.desc}>
              <span className="e">{b.emoji}</span>
              <span className="t">{b.title}</span>
            </div>
          )
        })}
      </div>

      <p className="notice center" style={{ marginTop: 16 }}>
        Contenus offerts par <b>Lycéena Academy</b> ·{' '}
        <a href="https://lyceena.tn?utm_source=na9raw&utm_medium=rewards" target="_blank" rel="noreferrer" style={{ color: 'var(--lilac)' }}>
          découvrir le programme complet →
        </a>
      </p>

      {viewing && (
        <Sheet onClose={() => setViewing(null)}>
          <div className="center" style={{ padding: '10px 0' }}>
            <div style={{ fontSize: 58 }}>{viewing.emoji}</div>
            <h2 className="section-title">{viewing.title}</h2>
            <p className="muted">{viewing.desc}</p>
            <div className="invite-preview" style={{ marginTop: 14 }}>
              {viewing.kind === 'video' ? (
                <>
                  <div style={{ fontSize: 44 }}>▶️</div>
                  <p className="muted" style={{ fontSize: 14 }}>
                    Player BunnyCDN (URL signée à expiration) — branché au
                    Milestone 4 avec les contenus sélectionnés par Amal.
                  </p>
                </>
              ) : viewing.kind === 'pdf' ? (
                <>
                  <div style={{ fontSize: 44 }}>📄</div>
                  <p className="muted" style={{ fontSize: 14 }}>
                    Visionneuse PDF (liens signés, filigrane « offert par
                    Lycéena ») — branchée au Milestone 4.
                  </p>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 44 }}>🎟️</div>
                  <p className="muted" style={{ fontSize: 14 }}>
                    Réservé aux top Na9raw — invitation envoyée chaque mois
                    (WhatsApp/email).
                  </p>
                </>
              )}
            </div>
            <p className="faint" style={{ fontSize: 12, marginTop: 10 }}>offert par Lycéena Academy 💜</p>
            <button className="btn btn-zap btn-block" style={{ marginTop: 10 }} onClick={() => setViewing(null)}>OK</button>
          </div>
        </Sheet>
      )}
    </div>
  )
}
