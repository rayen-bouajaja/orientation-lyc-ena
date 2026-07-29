import React, { useMemo, useState } from 'react'
import { Avatar, Bar, Sheet } from '../components'
import { AVATARS } from '../config'
import { botProgressMin, challengeEndsAt, computeStreak, useStore } from '../store'
import type { Challenge, ChallengeType } from '../types'
import { fmtMin, uid } from '../utils'

const TYPE_META: Record<ChallengeType, { emoji: string; label: string; desc: string }> = {
  hours: { emoji: '🎯', label: 'Objectif d’heures', desc: 'Atteins X heures avant la fin' },
  race: { emoji: '🏎️', label: 'Speed Race', desc: 'Le premier à X heures gagne' },
  streak: { emoji: '🔥', label: 'Streak Challenge', desc: 'Le dernier streak vivant gagne' },
}

const BOT_NAMES: [string, number][] = [['Maryouma.tn', 7], ['9raya_machine', 2], ['BacWarrior', 5], ['Malek.tn', 3], ['Sirin✨', 8], ['FirasTop', 10]]

export function Challenges() {
  const { state, dispatch } = useStore()
  const user = state.user!
  const now = Date.now()
  const [creating, setCreating] = useState(false)
  const [invite, setInvite] = useState<Challenge | null>(null)

  // Défi officiel épinglé (créé côté back-office en prod — simulé ici)
  const official: Challenge = useMemo(() => {
    const startOfMonth = new Date()
    startOfMonth.setDate(1); startOfMonth.setHours(0, 0, 0, 0)
    return {
      id: 'official-monthly',
      type: 'hours',
      title: 'Défi National 🇹🇳 · 30h ce mois-ci',
      targetHours: 30,
      durationDays: 30,
      startAt: startOfMonth.getTime(),
      official: true,
      inviteCode: 'NATIONAL',
      participants: [],
    }
  }, [])
  const joinedOfficial = state.challenges.some((c) => c.id === official.id)

  const active = state.challenges.filter((c) => challengeEndsAt(c) > now)
  const past = state.challenges.filter((c) => challengeEndsAt(c) <= now)

  return (
    <div className="screen">
      <h2 className="section-title">Défis 🏁</h2>
      <p className="muted" style={{ fontSize: 14.5 }}>Défie sa7bek, ou la Tunisie entière.</p>

      <div className="stack" style={{ marginTop: 12 }}>
        {!joinedOfficial && (
          <div className="card card-strong challenge-card">
            <span className="decor">🇹🇳</span>
            <span className="pill official-tag">⭐ Défi officiel</span>
            <h3 style={{ fontSize: 18, margin: '8px 0 4px' }}>{official.title}</h3>
            <p className="muted" style={{ fontSize: 14 }}>30 heures ce mois-ci. Récompenses renforcées à la clé 🎁</p>
            <button className="btn btn-zap btn-block btn-sm" style={{ marginTop: 10 }} onClick={() => {
              dispatch({ type: 'CREATE_CHALLENGE', challenge: { ...official, participants: [{ pseudo: user.pseudo, avatarId: user.avatarId, isMe: true, progressMin: 0, joinedAt: now }, ...BOT_NAMES.slice(0, 3).map(([p, a], i) => ({ pseudo: p, avatarId: a, isMe: false, isBot: true, progressMin: 0, joinedAt: now }))] } })
            }}>
              Rejoindre le défi national
            </button>
          </div>
        )}

        <button className="btn btn-ghost btn-block" onClick={() => setCreating(true)}>
          ＋ Créer un défi (3 taps, promis)
        </button>

        {active.map((c) => <ChallengeCard key={c.id} c={c} onInvite={() => setInvite(c)} />)}

        {active.length === 0 && (
          <div className="notice center">Aucun défi actif. Crée le tien et envoie le lien à sa7bek 😈</div>
        )}

        {past.length > 0 && (
          <>
            <h3 className="section-title" style={{ fontSize: 16 }}>Terminés</h3>
            {past.map((c) => <ChallengeCard key={c.id} c={c} onInvite={() => {}} ended />)}
          </>
        )}
      </div>

      {creating && <CreateSheet onClose={() => setCreating(false)} onCreated={(c) => { setCreating(false); setInvite(c) }} />}
      {invite && <InviteSheet c={invite} onClose={() => setInvite(null)} />}
    </div>
  )
}

function ChallengeCard({ c, onInvite, ended }: { c: Challenge; onInvite: () => void; ended?: boolean }) {
  const { state } = useStore()
  const now = Date.now()
  const targetMin = c.targetHours * 60
  const streak = computeStreak(state)
  const daysLeft = Math.max(0, Math.ceil((challengeEndsAt(c) - now) / 86_400_000))

  const rows = c.participants
    .map((p, i) => ({
      ...p,
      prog: c.type === 'streak' ? (p.isMe ? streak.current * 24 * 60 : botProgressMin(c, i, now) / 3) : p.isMe ? p.progressMin : botProgressMin(c, i, now),
    }))
    .sort((a, b) => b.prog - a.prog)

  return (
    <div className="card challenge-card">
      <span className="decor">{TYPE_META[c.type].emoji}</span>
      <div className="row">
        {c.official && <span className="pill official-tag">⭐ officiel</span>}
        <span className="pill">{TYPE_META[c.type].emoji} {TYPE_META[c.type].label}</span>
        <span className="pill">{ended ? 'terminé' : `${daysLeft} j restants`}</span>
      </div>
      <h3 style={{ fontSize: 17, margin: '8px 0 2px' }}>{c.title}</h3>
      {c.wonAwarded && <p style={{ color: 'var(--zap)', fontWeight: 700 }}>🏆 Gagné ! XP encaissé.</p>}
      <div className="stack" style={{ gap: 6, marginTop: 8 }}>
        {rows.map((p, idx) => (
          <div key={p.pseudo} className={`leader-row ${p.isMe ? 'me' : ''}`} style={{ padding: '6px 10px' }}>
            <span className="leader-rank">{idx + 1}</span>
            <Avatar id={p.avatarId} size={30} />
            <span className="grow" style={{ fontSize: 14.5, fontWeight: p.isMe ? 700 : 500 }}>
              {p.pseudo} {p.isBot && <span className="tag-demo">BOT DÉMO</span>}
            </span>
            <span style={{ fontSize: 13.5, fontVariantNumeric: 'tabular-nums' }}>
              {c.type === 'streak' ? `${p.isMe ? streak.current : Math.floor(p.prog / (24 * 60))} j 🔥` : fmtMin(Math.min(p.prog, targetMin))}
            </span>
          </div>
        ))}
      </div>
      {c.type !== 'streak' && (
        <div style={{ marginTop: 8 }}>
          <Bar value={rows.find((r) => r.isMe)?.prog ?? 0} max={targetMin} />
          <div className="faint center" style={{ fontSize: 12.5, marginTop: 4 }}>
            objectif : {c.targetHours}h en {c.durationDays} jours
          </div>
        </div>
      )}
      {!ended && !c.official && (
        <button className="btn btn-ghost btn-block btn-sm" style={{ marginTop: 10 }} onClick={onInvite}>
          🔗 Inviter des amis
        </button>
      )}
      <div className="faint center" style={{ fontSize: 12, marginTop: 6 }}>
        Encouragements : 👏 🔥 💪 (emoji uniquement — pas de texte libre)
      </div>
    </div>
  )
}

function CreateSheet({ onClose, onCreated }: { onClose: () => void; onCreated: (c: Challenge) => void }) {
  const { state, dispatch } = useStore()
  const user = state.user!
  const [type, setType] = useState<ChallengeType | null>(null)
  const [target, setTarget] = useState(30)
  const [days, setDays] = useState(30)

  const create = () => {
    const t = type!
    const title =
      t === 'hours' ? `${target}h en ${days} jours 🎯` :
      t === 'race' ? `Premier à ${target}h 🏎️` :
      `Dernier streak vivant · ${days} jours 🔥`
    const c: Challenge = {
      id: uid(),
      type: t,
      title,
      targetHours: t === 'streak' ? 0 : target,
      durationDays: days,
      startAt: Date.now(),
      official: false,
      inviteCode: uid().slice(0, 6).toUpperCase(),
      participants: [
        { pseudo: user.pseudo, avatarId: user.avatarId, isMe: true, progressMin: 0, joinedAt: Date.now() },
        // en prototype, 2 amis-bots rejoignent pour montrer la mécanique
        ...BOT_NAMES.slice(3, 5).map(([p, a]) => ({ pseudo: p, avatarId: a, isMe: false, isBot: true, progressMin: 0, joinedAt: Date.now() })),
      ],
    }
    dispatch({ type: 'CREATE_CHALLENGE', challenge: c })
    onCreated(c)
  }

  return (
    <Sheet onClose={onClose}>
      <h2 className="section-title">Nouveau défi</h2>
      <div className="stack" style={{ marginTop: 10 }}>
        <div className="label">1 · Type</div>
        {(Object.keys(TYPE_META) as ChallengeType[]).map((t) => (
          <button key={t} className={`chip ${type === t ? 'on' : ''}`} style={{ justifyContent: 'flex-start' }} onClick={() => setType(t)}>
            {TYPE_META[t].emoji} <b>{TYPE_META[t].label}</b>&nbsp;<span className="faint">— {TYPE_META[t].desc}</span>
          </button>
        ))}
        {type && (
          <>
            <div className="label">2 · Objectif</div>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              {type !== 'streak' && [10, 20, 30, 50].map((h) => (
                <button key={h} className={`chip ${target === h ? 'on' : ''}`} onClick={() => setTarget(h)}>{h}h</button>
              ))}
              {[7, 14, 30].map((d) => (
                <button key={d} className={`chip ${days === d ? 'on' : ''}`} onClick={() => setDays(d)}>{d} jours</button>
              ))}
            </div>
            <div className="label">3 · C’est tout 😎</div>
            <button className="btn btn-zap btn-block" onClick={create}>Créer + lien d’invitation 🔗</button>
          </>
        )}
      </div>
    </Sheet>
  )
}

/** Aperçu de la page publique d'invitation (spec écran 7) + lien à copier. */
function InviteSheet({ c, onClose }: { c: Challenge; onClose: () => void }) {
  const { state } = useStore()
  const user = state.user!
  const [copied, setCopied] = useState(false)
  const link = `https://na9raw.tn/d/${c.inviteCode}`

  return (
    <Sheet onClose={onClose}>
      <h2 className="section-title">Envoie ça à sa7bek 😈</h2>
      <div className="invite-preview" style={{ marginTop: 12 }}>
        <div className="faint" style={{ fontSize: 12 }}>aperçu de la page publique ↓</div>
        <div style={{ margin: '10px 0' }}><Avatar id={user.avatarId} size={56} /></div>
        <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 20 }}>
          {user.pseudo} te défie 🏁
        </div>
        <p className="muted" style={{ margin: '4px 0 12px' }}>{c.title}</p>
        <div className="btn btn-zap" style={{ pointerEvents: 'none', display: 'inline-flex' }}>Rejoindre le défi</div>
        <div className="faint" style={{ fontSize: 11.5, marginTop: 10 }}>
          na9raw.tn · gratuit · nouveau compte → direct dans le défi
        </div>
      </div>
      <button
        className="btn btn-ghost btn-block"
        style={{ marginTop: 12 }}
        onClick={async () => {
          try { await navigator.clipboard.writeText(`${user.pseudo} te défie sur Na9raw : ${c.title} → ${link}`) } catch { /* clipboard indisponible */ }
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        }}
      >
        {copied ? '✓ Copié !' : `📋 Copier le lien · ${link}`}
      </button>
      <p className="notice" style={{ marginTop: 10 }}>
        Prototype : le lien deviendra une vraie page publique d’acquisition au
        Milestone 3 (chaque lien partagé = un canal d’acquisition).
      </p>
      <button className="btn btn-zap btn-block" style={{ marginTop: 10 }} onClick={onClose}>Yalla</button>
    </Sheet>
  )
}
