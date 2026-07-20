import React, { useMemo, useState } from 'react'
import { Avatar } from '../components'
import { AVATARS, LEVELS, RULES } from '../config'
import { useStore } from '../store'
import { addDays, dayKey, fmtMin } from '../utils'

type Scope = 'friends' | 'national' | 'gov'
type Period = 'week' | 'month'

const NAMES = ['Maryouma.tn', '9raya_machine', 'BacWarrior', 'Sirin✨', 'FirasTop', 'Nour_stud', 'MedAmin', 'Lina.bch', 'Yassine07', 'Khouloud', 'Rania_bac', 'AzizGmr', 'Selim.k', 'Meriem19', 'WassimPro', 'Ines_math', 'Hamza_sc', 'EyaTop', 'Ghofrane', 'Omar.tn', 'Chaima_sf', 'Baha2007', 'Molka⭐', 'AhmedKs', 'Sarra.n', 'IlyesGL', 'Rim_svt', 'TahaBz', 'Emna.99', 'SkanderX']

/** Classement simulé (précalculé par Cloud Function en prod — spec §10). */
function mockRows(scope: Scope, period: Period, seedStr: string) {
  const seed = seedStr.split('').reduce((a, c) => a + c.charCodeAt(0), 7)
  const n = scope === 'friends' ? 6 : 30
  const base = period === 'week' ? 500 : 2000
  return Array.from({ length: n }, (_, i) => {
    const r = Math.abs(Math.sin(seed + i * 13.7))
    return {
      pseudo: NAMES[(seed + i) % NAMES.length],
      avatarId: (seed + i) % AVATARS.length,
      minutes: Math.round(base * (1 - i / (n + 6)) * (0.7 + r * 0.6)),
    }
  }).sort((a, b) => b.minutes - a.minutes)
}

export function Leaderboard() {
  const { state } = useStore()
  const user = state.user!
  const [scope, setScope] = useState<Scope>('national')
  const [period, setPeriod] = useState<Period>('week')

  // mes minutes réelles sur la période, avec le plafond anti-triche 8h/jour (spec §9.1)
  const myMinutes = useMemo(() => {
    const today = dayKey()
    const days = period === 'week' ? 7 : 30
    let total = 0
    for (let i = 0; i < days; i++) {
      const k = addDays(today, -i)
      const m = state.sessions.filter((s) => dayKey(s.endedAt) === k).reduce((a, s) => a + s.validatedMinutes, 0)
      total += Math.min(m, RULES.rankingDailyCapMinutes)
    }
    return total
  }, [state.sessions, period])

  const levelLabel = LEVELS.find((l) => l.id === user.level)?.short ?? ''
  const rows = useMemo(() => {
    const bots = mockRows(scope, period, scope + period + user.level)
    const all = [...bots, { pseudo: user.pseudo, avatarId: user.avatarId, minutes: myMinutes, me: true as const }]
    return all.sort((a, b) => b.minutes - a.minutes).map((r, i) => ({ ...r, rank: i + 1 }))
  }, [scope, period, myMinutes, user])

  const me = rows.find((r) => 'me' in r && r.me)!
  const podium = rows.slice(0, 3)

  if (user.optOutNational && scope !== 'friends') {
    return (
      <div className="screen">
        <Header scope={scope} setScope={setScope} period={period} setPeriod={setPeriod} hasGov={!!user.governorate} />
        <div className="notice center" style={{ marginTop: 20 }}>
          Tu as choisi de ne pas apparaître dans les classements publics.
          Tu peux réactiver ça dans Profil → Paramètres. Les défis entre amis restent visibles.
        </div>
      </div>
    )
  }

  return (
    <div className="screen">
      <Header scope={scope} setScope={setScope} period={period} setPeriod={setPeriod} hasGov={!!user.governorate} />

      <p className="center faint" style={{ fontSize: 13, margin: '6px 0' }}>
        {scope === 'national' ? `Tous les ${levelLabel} de Tunisie` : scope === 'gov' ? user.governorate : 'Tes amis'} ·{' '}
        {period === 'week' ? 'cette semaine (reset lundi 00h)' : 'ce mois'} <span className="tag-demo">DÉMO</span>
      </p>

      <div className="podium">
        {[podium[1], podium[0], podium[2]].filter(Boolean).map((p) => (
          <div key={p.rank} className={`col p${p.rank}`}>
            <Avatar id={p.avatarId} size={p.rank === 1 ? 64 : 48} />
            <div style={{ fontSize: 13, fontWeight: 700, maxWidth: 90, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {p.rank === 1 && '👑 '}{p.pseudo}
            </div>
            <div className="base">
              <span>{p.rank}</span>
              <span style={{ fontSize: 11.5, fontFamily: 'var(--body)', fontWeight: 500, color: 'var(--ink-dim)' }}>{fmtMin(p.minutes)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="stack" style={{ gap: 4 }}>
        {rows.slice(3, 25).map((r) => (
          <div key={r.rank} className={`leader-row ${'me' in r && r.me ? 'me' : ''}`}>
            <span className="leader-rank">{r.rank}</span>
            <Avatar id={r.avatarId} size={34} />
            <span className="grow" style={{ fontWeight: 'me' in r && r.me ? 700 : 500, fontSize: 15 }}>
              {r.pseudo} {'me' in r && r.me ? '(toi)' : ''}
            </span>
            <span style={{ fontVariantNumeric: 'tabular-nums', fontSize: 14 }}>{fmtMin(r.minutes)}</span>
          </div>
        ))}
      </div>

      {/* ta position, toujours épinglée */}
      <div style={{ position: 'sticky', bottom: 0, paddingTop: 10 }}>
        <div className="leader-row me" style={{ background: 'var(--night-2)', border: '1.5px solid var(--zap)', boxShadow: '0 -6px 24px rgba(16,10,33,0.8)' }}>
          <span className="leader-rank" style={{ color: 'var(--zap)' }}>{me.rank}</span>
          <Avatar id={user.avatarId} size={34} />
          <span className="grow" style={{ fontWeight: 700 }}>{user.pseudo} (toi)</span>
          <span style={{ fontVariantNumeric: 'tabular-nums' }}>{fmtMin(me.minutes)}</span>
        </div>
      </div>
    </div>
  )
}

function Header(props: { scope: Scope; setScope: (s: Scope) => void; period: Period; setPeriod: (p: Period) => void; hasGov: boolean }) {
  return (
    <>
      <h2 className="section-title">Classements 🏆</h2>
      <div className="hstack-scroll" style={{ marginTop: 8 }}>
        <button className={`chip ${props.scope === 'friends' ? 'on' : ''}`} onClick={() => props.setScope('friends')}>👥 Amis</button>
        <button className={`chip ${props.scope === 'national' ? 'on' : ''}`} onClick={() => props.setScope('national')}>🇹🇳 National</button>
        <button className={`chip ${props.scope === 'gov' ? 'on' : ''}`} onClick={() => props.setScope('gov')} disabled={!props.hasGov} style={{ opacity: props.hasGov ? 1 : 0.4 }}>
          📍 Gouvernorat
        </button>
        <span style={{ width: 8 }} />
        <button className={`chip ${props.period === 'week' ? 'on' : ''}`} onClick={() => props.setPeriod('week')}>Hebdo</button>
        <button className={`chip ${props.period === 'month' ? 'on' : ''}`} onClick={() => props.setPeriod('month')}>Mensuel</button>
      </div>
    </>
  )
}
