import React, { useEffect, useMemo, useState } from 'react'
import { Avatar, Bar, Ring, Sheet } from '../components'
import { BADGES, CHEERS, REWARDS, RULES, SUBJECT_EMOJI, levelForXp, subjectsFor } from '../config'
import { chime, confetti, lofiPlaying, toggleLofi } from '../fx'
import { computeStreak, minutesOnDay, totalValidatedMinutes, useStore } from '../store'
import type { TimerMode } from '../types'
import { clamp, dayKey, fmtClock, fmtMin } from '../utils'

export function Home({ goRewards }: { goRewards: () => void }) {
  const { state, dispatch } = useStore()
  const user = state.user!
  const run = state.running
  const streak = computeStreak(state)
  const lvl = levelForXp(state.xp)

  const [mode, setMode] = useState<TimerMode>('pomodoro')
  const [duration, setDuration] = useState(RULES.pomodoroDefault)
  const subjects = subjectsFor(user.level, user.section)
  const [subject, setSubject] = useState(subjects[0])
  const [taskId, setTaskId] = useState<string | undefined>(undefined)
  const [newTask, setNewTask] = useState('')
  const [lofi, setLofi] = useState(lofiPlaying())
  const cheer = useMemo(() => CHEERS[Math.floor(Math.random() * CHEERS.length)], [state.celebration])

  // célébration : confettis + son au moment où la modale apparaît
  useEffect(() => {
    if (state.celebration && !state.celebration.tooShort) {
      confetti()
      if (state.settings.sound) chime()
    }
  }, [state.celebration])

  const targetSec = run ? (run.targetMin > 0 ? run.targetMin * 60 : 0) : duration * 60
  const progress = run
    ? run.targetMin > 0
      ? run.elapsedSec / (run.targetMin * 60)
      : (run.elapsedSec % 3600) / 3600
    : 0
  const displaySec = run ? (run.targetMin > 0 ? Math.max(0, targetSec - run.elapsedSec) : run.elapsedSec) : duration * 60

  const todayMin = minutesOnDay(state, dayKey())
  const openTasks = state.tasks.filter((t) => !t.done)

  // prochain palier de récompense (teaser sous le timer, spec écran 4)
  const totalMin = totalValidatedMinutes(state)
  const nextHourReward = REWARDS.filter((r) => r.condition.type === 'hours' && !state.unlocks[r.id])
    .map((r) => ({ r, need: (r.condition as { hours: number }).hours * 60 }))
    .sort((a, b) => a.need - b.need)[0]

  const start = () =>
    dispatch({ type: 'START_SESSION', mode, subject, taskId, targetMin: mode === 'chrono' ? 0 : duration })

  return (
    <div className="screen">
      {/* entête */}
      <div className="row" style={{ marginBottom: 14 }}>
        <Avatar id={user.avatarId} size={46} />
        <div className="grow">
          <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 18 }}>Ahla {user.firstName} 👋</div>
          <div className="faint" style={{ fontSize: 13 }}>
            Niv. {lvl.level} · {lvl.title}
          </div>
        </div>
        <span className="pill" title="streak">🔥 {streak.current}</span>
        <span className="pill" style={{ color: 'var(--zap)' }}>⚡ {state.xp} XP</span>
      </div>

      {/* présence live simulée */}
      <div className="row" style={{ justifyContent: 'center', gap: 7, marginBottom: 6 }}>
        <span className="live-dot" />
        <span className="faint ar" style={{ fontSize: 13 }}>{1200 + (new Date().getMinutes() % 47) * 9} تلميذ يقراو معاك توّا</span>
        <span className="tag-demo">DÉMO</span>
      </div>

      {/* choix du mode */}
      {!run && (
        <div className="hstack-scroll" style={{ justifyContent: 'center' }}>
          {([
            ['pomodoro', '🍅 Pomodoro'],
            ['libre', '⏳ Minuteur'],
            ['chrono', '⏱️ Chrono'],
          ] as [TimerMode, string][]).map(([m, label]) => (
            <button key={m} className={`chip ${mode === m ? 'on' : ''}`} onClick={() => setMode(m)}>
              {label}
            </button>
          ))}
        </div>
      )}

      {/* l'anneau — élément central (référence Lilo) */}
      <Ring progress={run ? clamp(progress, 0, 1) : 0}>
        <div className={`ring-time ${run && !run.paused ? '' : ''}`}>{fmtClock(displaySec)}</div>
        <div className="ring-sub">
          {run ? (
            <>
              {SUBJECT_EMOJI[run.subject] ?? '📖'} {run.subject}
              {run.paused && <span style={{ color: 'var(--coral)' }}> · en pause</span>}
            </>
          ) : (
            <>prêt(e) ? yalla 💪</>
          )}
        </div>
        {run && state.settings.demoTime && <span className="pill" style={{ marginTop: 6 }}>⚡ démo ×60</span>}
      </Ring>

      {/* réglages avant lancement */}
      {!run && (
        <div className="stack">
          {mode !== 'chrono' && (
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="iconbtn" onClick={() => setDuration((d) => clamp(d - 5, RULES.pomodoroMin, RULES.pomodoroMax))} aria-label="moins 5 minutes">−</button>
              <span className="bignum" style={{ minWidth: 90, textAlign: 'center' }}>{duration} <span style={{ fontSize: 16 }}>min</span></span>
              <button className="iconbtn" onClick={() => setDuration((d) => clamp(d + 5, RULES.pomodoroMin, RULES.pomodoroMax))} aria-label="plus 5 minutes">+</button>
            </div>
          )}
          <div className="hstack-scroll">
            {subjects.map((s) => (
              <button key={s} className={`chip ${subject === s ? 'on' : ''}`} onClick={() => setSubject(s)}>
                {SUBJECT_EMOJI[s] ?? '📖'} {s}
              </button>
            ))}
          </div>
          {openTasks.length > 0 && (
            <div className="hstack-scroll">
              <button className={`chip ${!taskId ? 'on' : ''}`} onClick={() => setTaskId(undefined)}>Sans tâche</button>
              {openTasks.slice(0, 6).map((t) => (
                <button key={t.id} className={`chip ${taskId === t.id ? 'on' : ''}`} onClick={() => setTaskId(t.id)}>
                  📌 {t.title}
                </button>
              ))}
            </div>
          )}
          <button className="btn btn-zap btn-block" onClick={start}>
            Démarrer la session 🔥
          </button>
        </div>
      )}

      {/* contrôles pendant la session */}
      {run && (
        <div className="stack">
          {run.paused && (
            <div className="notice center">
              Pause &gt; {RULES.pauseGraceMinutes} min = session clôturée à sa durée réelle (règle anti-triche).
            </div>
          )}
          <div className="row">
            {run.paused ? (
              <button className="btn btn-zap grow" onClick={() => dispatch({ type: 'RESUME', now: Date.now() })}>▶ Reprendre</button>
            ) : (
              <button className="btn btn-ghost grow" onClick={() => dispatch({ type: 'PAUSE', now: Date.now() })}>⏸ Pause</button>
            )}
            <button className="btn btn-ghost grow" onClick={() => dispatch({ type: 'STOP_SESSION', now: Date.now() })}>■ Terminer</button>
          </div>
        </div>
      )}

      {/* lofi + progression du jour */}
      <div className="row" style={{ marginTop: 14 }}>
        <button className={`chip ${lofi ? 'on' : ''}`} onClick={() => setLofi(toggleLofi())}>
          {lofi ? '🎧 Lofi ON' : '🎧 Lofi'}
        </button>
        <div className="grow" />
        <span className="faint" style={{ fontSize: 13 }}>
          Aujourd’hui : <b style={{ color: 'var(--ink)' }}>{fmtMin(todayMin)}</b>
          {!streak.todayDone && <> · encore {Math.max(0, RULES.streakDailyMinutes - todayMin)} min pour le streak 🔥</>}
        </span>
      </div>

      {/* teaser prochain déblocage */}
      {nextHourReward && (
        <button className="card row btn-block" style={{ marginTop: 12, textAlign: 'left' }} onClick={goRewards}>
          <span style={{ fontSize: 30 }}>{nextHourReward.r.emoji}</span>
          <div className="grow">
            <div style={{ fontWeight: 600, fontSize: 14.5 }}>
              Encore <span style={{ color: 'var(--zap)' }}>{fmtMin(Math.max(0, nextHourReward.need - totalMin))}</span> → {nextHourReward.r.title} 🎁
            </div>
            <div style={{ marginTop: 6 }}>
              <Bar value={totalMin} max={nextHourReward.need} />
            </div>
          </div>
        </button>
      )}

      {/* tâches */}
      <h3 className="section-title" style={{ marginTop: 18 }}>Mes tâches</h3>
      <div className="stack" style={{ gap: 8 }}>
        <div className="row">
          <input
            className="field grow"
            placeholder="Ex. Réviser chapitre 3..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && newTask.trim()) {
                dispatch({ type: 'ADD_TASK', title: newTask.trim(), subject })
                setNewTask('')
              }
            }}
          />
          <button
            className="iconbtn"
            aria-label="ajouter la tâche"
            onClick={() => {
              if (newTask.trim()) {
                dispatch({ type: 'ADD_TASK', title: newTask.trim(), subject })
                setNewTask('')
              }
            }}
          >
            ＋
          </button>
        </div>
        {state.tasks.slice(0, 8).map((t) => (
          <div key={t.id} className="card row" style={{ padding: '10px 14px', opacity: t.done ? 0.55 : 1 }}>
            <button
              className="iconbtn"
              style={{ borderRadius: '50%', background: t.done ? 'var(--green)' : undefined, color: t.done ? '#062812' : undefined }}
              onClick={() => dispatch({ type: 'TOGGLE_TASK', id: t.id })}
              aria-label={t.done ? 'décocher' : 'cocher (+10 XP)'}
            >
              {t.done ? '✓' : ''}
            </button>
            <div className="grow">
              <div style={{ fontWeight: 500, textDecoration: t.done ? 'line-through' : 'none' }}>{t.title}</div>
              <div className="faint" style={{ fontSize: 12.5 }}>
                {SUBJECT_EMOJI[t.subject] ?? '📖'} {t.subject}
                {t.linkedMinutes ? ` · révisée ${fmtMin(t.linkedMinutes)}` : ''}
              </div>
            </div>
            <button className="iconbtn" style={{ fontSize: 14 }} onClick={() => dispatch({ type: 'DELETE_TASK', id: t.id })} aria-label="supprimer">✕</button>
          </div>
        ))}
        {state.tasks.length === 0 && <div className="notice">Ajoute une tâche et coche-la après ta session : +10 XP ✅</div>}
      </div>

      {/* ————— célébration de fin de session ————— */}
      {state.celebration && (
        <Sheet onClose={() => dispatch({ type: 'DISMISS_CELEBRATION' })}>
          {state.celebration.tooShort ? (
            <div className="celebrate">
              <div className="boom">😅</div>
              <h2 className="section-title">Session trop courte</h2>
              <p className="muted">
                Une session compte à partir de {RULES.sessionValidMinutes} min ({state.celebration.minutes} min faites). Yalla, on remet ça !
              </p>
              <button className="btn btn-zap btn-block" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'DISMISS_CELEBRATION' })}>
                Reprendre 💪
              </button>
            </div>
          ) : (
            <div className="celebrate">
              <div className="boom">🎉</div>
              <h2 className="section-title ar" style={{ fontSize: 24 }}>{cheer}</h2>
              <p className="muted">{fmtMin(state.celebration.minutes)} de révision validées</p>
              <div className="xp-burst">+{state.celebration.xpGained} XP</div>
              {state.celebration.streakExtended && (
                <p style={{ fontSize: 17, marginTop: 6 }}>🔥 Streak : <b>{state.celebration.streakNow} jour{state.celebration.streakNow > 1 ? 's' : ''}</b></p>
              )}
              {state.celebration.levelUp && (
                <p style={{ color: 'var(--mint)', fontWeight: 700, marginTop: 6 }}>
                  ⬆️ Niveau {state.celebration.levelUp} — {levelForXp(state.xp).title} !
                </p>
              )}
              {state.celebration.newBadges.map((id) => {
                const b = BADGES.find((x) => x.id === id)!
                return (
                  <p key={id} style={{ marginTop: 6 }}>
                    {b.emoji} Nouveau badge : <b>{b.title}</b>
                  </p>
                )
              })}
              {state.celebration.newUnlocks.map((id) => {
                const r = REWARDS.find((x) => x.id === id)!
                return (
                  <p key={id} style={{ marginTop: 6, color: 'var(--zap)' }}>
                    🎁 Débloqué : <b>{r.title}</b>
                  </p>
                )
              })}
              {nextHourReward && !state.celebration.newUnlocks.length && (
                <p className="faint" style={{ fontSize: 13.5, marginTop: 10 }}>
                  Encore {fmtMin(Math.max(0, nextHourReward.need - totalMin))} → {nextHourReward.r.emoji} {nextHourReward.r.title}
                </p>
              )}
              <button className="btn btn-zap btn-block" style={{ marginTop: 14 }} onClick={() => dispatch({ type: 'DISMISS_CELEBRATION' })}>
                Continuer
              </button>
            </div>
          )}
        </Sheet>
      )}
    </div>
  )
}
