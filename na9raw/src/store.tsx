import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react'
import type { AppState, Challenge, RunningSession, StudySession, Task, TimerMode, User } from './types'
import { BADGES, REWARDS, RULES, XP, levelForXp } from './config'
import { addDays, dayKey, isoWeek, uid } from './utils'

const STORAGE_KEY = 'na9raw_v1'

// En mode démo, 1 seconde réelle = 60 secondes de révision (pour tester le
// produit sans attendre 25 vraies minutes). Désactivable dans Profil.
export const DEMO_MULT = 60

export const initialState: AppState = {
  user: null,
  onboarded: false,
  xp: 0,
  sessions: [],
  running: null,
  tasks: [],
  streakDays: {},
  frozenDays: {},
  badges: {},
  unlocks: {},
  challenges: [],
  xpEvents: [],
  settings: { sound: true, demoTime: true, lofi: false },
}

// ————————————————— Sélecteurs (logique de lecture) —————————————————

export const totalValidatedMinutes = (s: AppState) => s.sessions.reduce((a, x) => a + x.validatedMinutes, 0)

export const minutesOnDay = (s: AppState, key: string) =>
  s.sessions.filter((x) => dayKey(x.endedAt) === key).reduce((a, x) => a + x.validatedMinutes, 0)

/** Streak courant : jours consécutifs validés, avec tolérance d'1 jour gelé par semaine ISO (spec §5.3). */
export function computeStreak(s: AppState): { current: number; best: number; todayDone: boolean; frozenToday: Set<string> } {
  const today = dayKey()
  const todayDone = !!s.streakDays[today]
  const frozen = new Set<string>()
  const count = (from: string): number => {
    let c = 0
    let d = from
    const freezeUsed = new Set<string>()
    for (let i = 0; i < 400; i++) {
      if (s.streakDays[d]) {
        c++
        d = addDays(d, -1)
      } else {
        const [y, m, dd] = d.split('-').map(Number)
        const wk = isoWeek(new Date(y, m - 1, dd))
        if (!freezeUsed.has(wk) && c > 0) {
          freezeUsed.add(wk)
          frozen.add(d)
          d = addDays(d, -1)
        } else break
      }
    }
    return c
  }
  const current = todayDone ? count(today) : count(addDays(today, -1))
  // meilleur streak : approximation en scannant tous les jours validés
  let best = current
  for (const k of Object.keys(s.streakDays)) best = Math.max(best, count(k))
  return { current, best, todayDone, frozenToday: frozen }
}

const sessionXpGrantedOn = (s: AppState, key: string) =>
  s.xpEvents.filter((e) => e.reason.startsWith('session') && dayKey(e.at) === key).reduce((a, e) => a + e.amount, 0)

const tasksXpCountOn = (s: AppState, key: string) => s.xpEvents.filter((e) => e.reason === 'task' && dayKey(e.at) === key).length

// Progression simulée des bots dans un défi (prototype : côté serveur en vrai)
export function botProgressMin(ch: Challenge, botIndex: number, now: number): number {
  const seed = ch.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0) + botIndex * 7
  const ratePerHour = 20 + (seed % 35) // 20–55 min de révision par heure réelle écoulée (démo)
  const hours = Math.max(0, (now - ch.startAt) / 3_600_000)
  const target = ch.targetHours * 60
  return Math.min(Math.round(hours * ratePerHour), Math.round(target * (0.85 + (seed % 10) / 100)))
}

export function challengeEndsAt(ch: Challenge): number {
  return ch.startAt + ch.durationDays * 86_400_000
}

// ————————————————— Événements de gameplay —————————————————

export type CelebrationPayload = {
  minutes: number
  xpGained: number
  newBadges: string[]
  newUnlocks: string[]
  streakNow: number
  streakExtended: boolean
  levelUp: number | null
  tooShort?: boolean
}

type Action =
  | { type: 'SIGNUP'; user: User }
  | { type: 'UPDATE_USER'; patch: Partial<User> }
  | { type: 'SET_SETTINGS'; patch: Partial<AppState['settings']> }
  | { type: 'START_SESSION'; mode: TimerMode; subject: string; targetMin: number; taskId?: string }
  | { type: 'TICK'; now: number }
  | { type: 'PAUSE'; now: number }
  | { type: 'RESUME'; now: number }
  | { type: 'STOP_SESSION'; now: number }
  | { type: 'DISMISS_CELEBRATION' }
  | { type: 'ADD_TASK'; title: string; subject: string }
  | { type: 'TOGGLE_TASK'; id: string }
  | { type: 'DELETE_TASK'; id: string }
  | { type: 'CREATE_CHALLENGE'; challenge: Challenge }
  | { type: 'JOIN_CHALLENGE'; id: string }
  | { type: 'CHECK_CHALLENGES'; now: number }
  | { type: 'DELETE_ACCOUNT' }

export interface StoreShape extends AppState {
  celebration: CelebrationPayload | null
}

function grantXp(s: StoreShape, amount: number, reason: string): StoreShape {
  if (amount <= 0) return s
  return { ...s, xp: s.xp + amount, xpEvents: [...s.xpEvents, { at: Date.now(), amount, reason }] }
}

function checkBadgesAndUnlocks(s: StoreShape, collect: { newBadges: string[]; newUnlocks: string[] }): StoreShape {
  let st = s
  const now = Date.now()
  const totalMin = totalValidatedMinutes(st)
  const { current: streak } = computeStreak(st)
  const nightSessions = st.sessions.filter((x) => new Date(x.startedAt).getHours() >= 21).length
  const earlySessions = st.sessions.filter((x) => new Date(x.startedAt).getHours() < 8).length
  const sundays = new Set(st.sessions.filter((x) => new Date(x.endedAt).getDay() === 0).map((x) => dayKey(x.endedAt))).size
  const tasksDone = st.tasks.filter((t) => t.done).length
  const joined = st.challenges.length > 0
  const won = st.challenges.some((c) => c.wonAwarded)

  const cond: Record<string, boolean> = {
    'first-session': st.sessions.length >= 1,
    'streak-3': streak >= 3,
    'streak-7': streak >= 7,
    'streak-30': streak >= 30,
    'hours-10': totalMin >= 600,
    'hours-50': totalMin >= 3000,
    'night-owl': nightSessions >= 10,
    'early-bird': earlySessions >= 5,
    'first-challenge': joined,
    'challenge-won': won,
    'tasks-20': tasksDone >= 20,
    'sunday': sundays >= 4,
  }
  for (const b of BADGES) {
    if (cond[b.id] && !st.badges[b.id]) {
      st = { ...st, badges: { ...st.badges, [b.id]: now } }
      collect.newBadges.push(b.id)
    }
  }
  for (const r of REWARDS) {
    if (st.unlocks[r.id]) continue
    const ok =
      r.condition.type === 'hours' ? totalMin >= r.condition.hours * 60 :
      r.condition.type === 'streak' ? streak >= r.condition.days :
      false // top10 : attribué manuellement chaque mois (back-office)
    if (ok) {
      st = { ...st, unlocks: { ...st.unlocks, [r.id]: now } }
      collect.newUnlocks.push(r.id)
    }
  }
  return st
}

/** Clôture d'une session : validation, XP, streak, badges, défis. */
function finalizeSession(s: StoreShape, run: RunningSession, now: number): StoreShape {
  const minutes = Math.floor(run.elapsedSec / 60)
  const levelBefore = levelForXp(s.xp).level
  let st: StoreShape = { ...s, running: null }

  if (minutes < RULES.sessionValidMinutes) {
    return { ...st, celebration: { minutes, xpGained: 0, newBadges: [], newUnlocks: [], streakNow: computeStreak(st).current, streakExtended: false, levelUp: null, tooShort: true } }
  }

  const session: StudySession = {
    id: uid(), mode: run.mode, subject: run.subject, taskId: run.taskId,
    startedAt: run.startedAt, validatedMinutes: minutes, endedAt: now,
  }
  st = { ...st, sessions: [...st.sessions, session] }

  // XP de session : 1 XP / 5 min, bonus Pomodoro, plafond quotidien (spec §5.4)
  let xpGained = 0
  {
    let amount = Math.floor(minutes / 5) * XP.perFiveMinutes
    if (run.mode === 'pomodoro') amount = Math.round(amount * (1 + XP.pomodoroBonusPct / 100))
    const already = sessionXpGrantedOn(st, dayKey(now))
    amount = Math.max(0, Math.min(amount, XP.dailySessionCapXp - already))
    st = grantXp(st, amount, 'session')
    xpGained += amount
  }

  // Tâche liée : marquée « révisée » avec le temps passé (spec §5.2)
  if (run.taskId) {
    st = { ...st, tasks: st.tasks.map((t) => (t.id === run.taskId ? { ...t, linkedMinutes: (t.linkedMinutes ?? 0) + minutes } : t)) }
  }

  // Streak : jour validé si ≥ 25 min aujourd'hui (spec §5.3)
  const today = dayKey(now)
  const wasDone = !!st.streakDays[today]
  let streakExtended = false
  if (!wasDone && minutesOnDay(st, today) >= RULES.streakDailyMinutes) {
    st = { ...st, streakDays: { ...st.streakDays, [today]: true } }
    st = grantXp(st, XP.dailyStreakBonus, 'streak')
    xpGained += XP.dailyStreakBonus
    streakExtended = true
    const cur = computeStreak(st).current
    const milestones: Record<number, number> = { 3: 15, 7: 30, 14: 50, 30: 100, 60: 150, 100: 300 }
    if (milestones[cur]) {
      st = grantXp(st, milestones[cur], 'streak-milestone')
      xpGained += milestones[cur]
    }
  }

  // Progression dans les défis actifs (heures / course)
  st = {
    ...st,
    challenges: st.challenges.map((c) => {
      if (challengeEndsAt(c) < now || c.type === 'streak') return c
      return { ...c, participants: c.participants.map((p) => (p.isMe ? { ...p, progressMin: p.progressMin + minutes } : p)) }
    }),
  }
  st = settleChallenges(st, now, (amount, reason) => { xpGained += amount; return null }) as StoreShape
  // (settleChallenges gère l'XP en interne ; le callback ne sert qu'au cumul affiché)

  const collect = { newBadges: [] as string[], newUnlocks: [] as string[] }
  st = checkBadgesAndUnlocks(st, collect)

  const streakNow = computeStreak(st).current
  const levelAfter = levelForXp(st.xp).level
  return {
    ...st,
    celebration: {
      minutes, xpGained, newBadges: collect.newBadges, newUnlocks: collect.newUnlocks,
      streakNow, streakExtended, levelUp: levelAfter > levelBefore ? levelAfter : null,
    },
  }
}

/** Vérifie les victoires de défis (objectif atteint / premier arrivé). */
function settleChallenges(s: StoreShape, now: number, onXp?: (amount: number, reason: string) => unknown): StoreShape {
  let st = s
  for (const c of st.challenges) {
    if (c.wonAwarded) continue
    const me = c.participants.find((p) => p.isMe)
    if (!me) continue
    const targetMin = c.targetHours * 60
    let won = false
    if (c.type === 'hours' && me.progressMin >= targetMin) won = true
    if (c.type === 'race' && me.progressMin >= targetMin) {
      const botsDone = c.participants.some((p, i) => !p.isMe && botProgressMin(c, i, now) >= targetMin)
      won = !botsDone
    }
    if (c.type === 'streak' && challengeEndsAt(c) <= now && computeStreak(st).current >= c.durationDays) won = true
    if (won) {
      const amount = XP.challengeWin[c.type] ?? 100
      st = grantXp(st, amount, `challenge-win`)
      onXp?.(amount, 'challenge')
      st = { ...st, challenges: st.challenges.map((x) => (x.id === c.id ? { ...x, wonAwarded: true } : x)) }
    }
  }
  return st
}

function reducer(s: StoreShape, a: Action): StoreShape {
  switch (a.type) {
    case 'SIGNUP':
      return { ...s, user: a.user, onboarded: true }
    case 'UPDATE_USER':
      return s.user ? { ...s, user: { ...s.user, ...a.patch } } : s
    case 'SET_SETTINGS':
      return { ...s, settings: { ...s.settings, ...a.patch } }

    case 'START_SESSION': {
      if (s.running) return s
      const now = Date.now()
      return {
        ...s,
        running: { mode: a.mode, subject: a.subject, taskId: a.taskId, targetMin: a.targetMin, startedAt: now, elapsedSec: 0, lastTickAt: now, paused: false },
      }
    }

    case 'TICK': {
      const run = s.running
      if (!run) return s
      const mult = s.settings.demoTime ? DEMO_MULT : 1
      if (run.paused) {
        // interruption > 3 min (temps virtuel) = session clôturée à sa durée réelle (spec §5.1)
        const pausedFor = ((a.now - (run.pausedAt ?? a.now)) / 1000) * mult
        if (pausedFor > RULES.pauseGraceMinutes * 60) return finalizeSession(s, run, a.now)
        return s
      }
      const deltaSec = Math.max(0, (a.now - run.lastTickAt) / 1000) * mult
      const elapsedSec = run.elapsedSec + deltaSec
      const target = run.targetMin > 0 ? run.targetMin * 60 : Infinity
      if (elapsedSec >= target) {
        return finalizeSession(s, { ...run, elapsedSec: target }, a.now)
      }
      return { ...s, running: { ...run, elapsedSec, lastTickAt: a.now } }
    }

    case 'PAUSE':
      return s.running ? { ...s, running: { ...s.running, paused: true, pausedAt: a.now, lastTickAt: a.now } } : s
    case 'RESUME':
      return s.running ? { ...s, running: { ...s.running, paused: false, pausedAt: undefined, lastTickAt: a.now } } : s
    case 'STOP_SESSION':
      return s.running ? finalizeSession(s, s.running, a.now) : s
    case 'DISMISS_CELEBRATION':
      return { ...s, celebration: null }

    case 'ADD_TASK': {
      const t: Task = { id: uid(), title: a.title, subject: a.subject, done: false }
      return { ...s, tasks: [t, ...s.tasks] }
    }
    case 'TOGGLE_TASK': {
      const t = s.tasks.find((x) => x.id === a.id)
      if (!t) return s
      const done = !t.done
      let st: StoreShape = { ...s, tasks: s.tasks.map((x) => (x.id === a.id ? { ...x, done, doneAt: done ? Date.now() : undefined } : x)) }
      if (done && tasksXpCountOn(st, dayKey()) < XP.taskDailyCap) {
        st = grantXp(st, XP.taskDone, 'task')
      }
      const collect = { newBadges: [], newUnlocks: [] }
      return checkBadgesAndUnlocks(st, collect)
    }
    case 'DELETE_TASK':
      return { ...s, tasks: s.tasks.filter((x) => x.id !== a.id) }

    case 'CREATE_CHALLENGE': {
      let st: StoreShape = { ...s, challenges: [a.challenge, ...s.challenges] }
      const collect = { newBadges: [] as string[], newUnlocks: [] as string[] }
      st = checkBadgesAndUnlocks(st, collect)
      return st
    }
    case 'JOIN_CHALLENGE': {
      let st: StoreShape = {
        ...s,
        challenges: s.challenges.map((c) =>
          c.id === a.id && !c.participants.some((p) => p.isMe)
            ? { ...c, participants: [...c.participants, { pseudo: s.user?.pseudo ?? 'Moi', avatarId: s.user?.avatarId ?? 0, isMe: true, progressMin: 0, joinedAt: Date.now() }] }
            : c,
        ),
      }
      const collect = { newBadges: [] as string[], newUnlocks: [] as string[] }
      return checkBadgesAndUnlocks(st, collect)
    }
    case 'CHECK_CHALLENGES':
      return settleChallenges(s, a.now)

    case 'DELETE_ACCOUNT':
      return { ...initialState, celebration: null } as StoreShape

    default:
      return s
  }
}

// ————————————————— Provider —————————————————

const StoreCtx = createContext<{ state: StoreShape; dispatch: React.Dispatch<Action> } | null>(null)

function load(): StoreShape {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...initialState, celebration: null }
    const parsed = JSON.parse(raw)
    return { ...initialState, ...parsed, celebration: null }
  } catch {
    return { ...initialState, celebration: null }
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined as unknown as StoreShape, load)
  const stateRef = useRef(state)
  stateRef.current = state

  useEffect(() => {
    const { celebration, ...persist } = state
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persist))
  }, [state])

  // Tick global : fait vivre le timer (et survit au rechargement de page,
  // car le temps est recalculé depuis lastTickAt).
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now()
      if (stateRef.current.running) dispatch({ type: 'TICK', now })
      dispatch({ type: 'CHECK_CHALLENGES', now })
    }, 1000)
    return () => clearInterval(id)
  }, [])

  return <StoreCtx.Provider value={{ state, dispatch }}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore hors provider')
  return ctx
}
