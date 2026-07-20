import React, { useMemo, useState } from 'react'
import { SUBJECT_EMOJI, levelForXp } from '../config'
import { computeStreak, totalValidatedMinutes, useStore } from '../store'
import { addDays, dayKey, fmtMin } from '../utils'

export function Stats() {
  const { state } = useStore()
  const user = state.user!
  const streak = computeStreak(state)
  const totalMin = totalValidatedMinutes(state)
  const lvl = levelForXp(state.xp)
  const [shared, setShared] = useState(false)

  const byDay = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of state.sessions) m[dayKey(s.endedAt)] = (m[dayKey(s.endedAt)] ?? 0) + s.validatedMinutes
    return m
  }, [state.sessions])

  // 18 semaines de heatmap, colonne = semaine (façon GitHub)
  const weeks = useMemo(() => {
    const cols: { key: string; min: number }[][] = []
    const today = new Date()
    const end = dayKey(today)
    let d = addDays(end, -(17 * 7 + today.getDay()))
    for (let w = 0; w < 18; w++) {
      const col: { key: string; min: number }[] = []
      for (let i = 0; i < 7; i++) {
        col.push({ key: d, min: byDay[d] ?? 0 })
        d = addDays(d, 1)
      }
      cols.push(col)
    }
    return cols
  }, [byDay])

  const last7 = useMemo(() => {
    let t = 0
    for (let i = 0; i < 7; i++) t += byDay[addDays(dayKey(), -i)] ?? 0
    return t
  }, [byDay])
  const last30 = useMemo(() => {
    let t = 0
    for (let i = 0; i < 30; i++) t += byDay[addDays(dayKey(), -i)] ?? 0
    return t
  }, [byDay])

  const record = state.sessions.reduce((a, s) => Math.max(a, s.validatedMinutes), 0)

  const bySubject = useMemo(() => {
    const m: Record<string, number> = {}
    for (const s of state.sessions) m[s.subject] = (m[s.subject] ?? 0) + s.validatedMinutes
    return Object.entries(m).sort((a, b) => b[1] - a[1])
  }, [state.sessions])
  const maxSubject = bySubject[0]?.[1] ?? 1

  const lvlClass = (min: number) => (min === 0 ? '' : min < 25 ? 'l1' : min < 60 ? 'l2' : min < 120 ? 'l3' : 'l4')

  // Carte Story partageable (1080×1920, générée côté client — spec §5.7)
  const shareCard = async () => {
    const cv = document.createElement('canvas')
    cv.width = 1080
    cv.height = 1920
    const x = cv.getContext('2d')!
    const g = x.createLinearGradient(0, 0, 0, 1920)
    g.addColorStop(0, '#241847')
    g.addColorStop(1, '#100a21')
    x.fillStyle = g
    x.fillRect(0, 0, 1080, 1920)
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(255,255,255,${0.15 + (i % 5) * 0.08})`
      x.beginPath()
      x.arc((i * 173) % 1080, (i * 311) % 1920, 2 + (i % 3), 0, 7)
      x.fill()
    }
    x.textAlign = 'center'
    x.fillStyle = '#f4f0ff'
    x.font = '700 64px "Baloo 2", sans-serif'
    x.fillText(user.pseudo, 540, 460)
    x.font = '400 250px sans-serif'
    x.fillText('🔥', 540, 830)
    x.fillStyle = '#ffd166'
    x.font = '800 220px "Baloo 2", sans-serif'
    x.fillText(String(streak.current), 540, 1120)
    x.fillStyle = '#f4f0ff'
    x.font = '700 72px "Baloo 2", sans-serif'
    x.fillText(`jour${streak.current > 1 ? 's' : ''} de streak`, 540, 1230)
    x.fillStyle = '#b6a9d6'
    x.font = '500 52px "Rubik", sans-serif'
    x.fillText(`${fmtMin(totalMin)} de révision au total`, 540, 1350)
    x.fillStyle = '#a78bfa'
    x.font = '700 58px "Baloo 2", sans-serif'
    x.fillText('Na9raw · نقراو', 540, 1720)
    x.fillStyle = '#7d6fa0'
    x.font = '400 40px "Rubik", sans-serif'
    x.fillText('on révise ensemble — na9raw.tn', 540, 1790)
    const url = cv.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `na9raw-streak-${streak.current}.png`
    a.click()
    setShared(true)
    setTimeout(() => setShared(false), 2500)
  }

  return (
    <div className="screen">
      <h2 className="section-title">Tes stats 📊</h2>

      <div className="row" style={{ marginTop: 10, gap: 10 }}>
        {[
          { v: `🔥 ${streak.current}`, l: 'streak' },
          { v: fmtMin(totalMin), l: 'total' },
          { v: `Nv.${lvl.level}`, l: lvl.title },
        ].map((s) => (
          <div key={s.l} className="card grow center" style={{ padding: '14px 8px' }}>
            <div className="bignum" style={{ fontSize: 24 }}>{s.v}</div>
            <div className="label" style={{ marginTop: 4 }}>{s.l}</div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <span className="label">Activité · 18 semaines</span>
          <span className="faint" style={{ fontSize: 12 }}>+ foncé = + de révision</span>
        </div>
        <div className="heatmap">
          {weeks.map((col, i) => (
            <React.Fragment key={i}>
              {col.map((c) => (
                <i key={c.key} className={lvlClass(c.min)} title={`${c.key} · ${fmtMin(c.min)}`} />
              ))}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div className="row" style={{ marginTop: 12, gap: 10 }}>
        {[
          { v: fmtMin(last7), l: '7 derniers jours' },
          { v: fmtMin(last30), l: '30 derniers jours' },
          { v: record ? fmtMin(record) : '—', l: 'record session' },
        ].map((s) => (
          <div key={s.l} className="card grow center" style={{ padding: '12px 6px' }}>
            <div style={{ fontFamily: 'var(--display)', fontWeight: 800, fontSize: 19 }}>{s.v}</div>
            <div className="faint" style={{ fontSize: 11.5, marginTop: 2 }}>{s.l}</div>
          </div>
        ))}
      </div>

      {bySubject.length > 0 && (
        <div className="card" style={{ marginTop: 12 }}>
          <span className="label">Par matière</span>
          <div className="stack" style={{ gap: 10, marginTop: 10 }}>
            {bySubject.slice(0, 6).map(([sub, min]) => (
              <div key={sub}>
                <div className="row" style={{ justifyContent: 'space-between', fontSize: 14, marginBottom: 4 }}>
                  <span>{SUBJECT_EMOJI[sub] ?? '📖'} {sub}</span>
                  <span className="muted">{fmtMin(min)}</span>
                </div>
                <div className="progress"><i style={{ width: `${(min / maxSubject) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}

      <button className="btn btn-zap btn-block" style={{ marginTop: 14 }} onClick={shareCard}>
        {shared ? '✓ Image téléchargée !' : '📸 Partager ma carte Story (1080×1920)'}
      </button>
      <p className="notice" style={{ marginTop: 8 }}>
        La carte se télécharge en image — poste-la en Story Insta/WhatsApp.
        Templates finaux par Khalil (M4).
      </p>
    </div>
  )
}
