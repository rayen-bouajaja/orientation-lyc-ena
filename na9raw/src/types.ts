export type Level = '7eme' | '8eme' | '9eme' | '1sec' | '2sec' | '3sec' | 'bac'
export type Section = 'math' | 'sciences' | 'eco' | 'technique' | 'lettres' | 'info'
export type TimerMode = 'pomodoro' | 'chrono' | 'libre'

export interface User {
  firstName: string
  pseudo: string
  avatarId: number
  level: Level
  section?: Section
  phone?: string
  governorate?: string
  optOutNational: boolean
  marketingConsent: boolean
  createdAt: number
}

export interface StudySession {
  id: string
  mode: TimerMode
  subject: string
  taskId?: string
  startedAt: number
  /** minutes réellement validées (règle spec 5.1 : session comptée si ≥ 15 min) */
  validatedMinutes: number
  endedAt: number
}

export interface RunningSession {
  mode: TimerMode
  subject: string
  taskId?: string
  targetMin: number // durée cible (pomodoro / minuteur libre) ; 0 en chrono
  startedAt: number
  elapsedSec: number // temps virtuel accumulé (supporte le mode démo accéléré)
  lastTickAt: number // horodatage réel du dernier tick, pour survivre au rechargement
  paused: boolean
  pausedAt?: number
}

export interface Task {
  id: string
  title: string
  subject: string
  done: boolean
  doneAt?: number
  linkedMinutes?: number
}

export type ChallengeType = 'hours' | 'race' | 'streak'

export interface ChallengeParticipant {
  pseudo: string
  avatarId: number
  isMe: boolean
  isBot?: boolean
  progressMin: number // minutes cumulées (ou jours de streak selon le type)
  joinedAt: number
}

export interface Challenge {
  id: string
  type: ChallengeType
  title: string
  targetHours: number
  durationDays: number
  startAt: number
  official: boolean
  inviteCode: string
  participants: ChallengeParticipant[]
  wonAwarded?: boolean
}

export interface AppState {
  user: User | null
  onboarded: boolean
  xp: number
  sessions: StudySession[]
  running: RunningSession | null
  tasks: Task[]
  /** jours validés pour le streak, clés 'YYYY-MM-DD' */
  streakDays: Record<string, true>
  /** jours sauvés par un gel, clés 'YYYY-MM-DD' */
  frozenDays: Record<string, true>
  /** semaine ISO du dernier gel consommé, pour la règle « 1 gel / semaine » */
  lastFreezeWeek?: string
  badges: Record<string, number> // badgeId -> unlockedAt
  unlocks: Record<string, number> // rewardId -> unlockedAt
  challenges: Challenge[]
  xpEvents: { at: number; amount: number; reason: string }[]
  settings: { sound: boolean; demoTime: boolean; lofi: boolean }
}
