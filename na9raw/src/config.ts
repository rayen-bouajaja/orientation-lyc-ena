import type { Level, Section } from './types'

/**
 * Configuration produit — équivalent prototype du document Firestore
 * `config/product` (spec §10) : tout le barème est ici, modifiable sans
 * toucher au reste du code.
 */

// ————— XP (spec §5.4) —————
export const XP = {
  perFiveMinutes: 1,
  dailySessionCapXp: 36, // 3h comptées / jour
  dailyStreakBonus: 5,
  taskDone: 10,
  taskDailyCap: 5,
  challengeWin: { hours: 100, race: 150, streak: 200 } as Record<string, number>,
  pomodoroBonusPct: 10, // léger bonus au mode Pomodoro (spec §9.1.3)
}

// ————— Règles de session & streak (spec §5.1, §5.3) —————
export const RULES = {
  sessionValidMinutes: 15, // une session compte si ≥ 15 min
  streakDailyMinutes: 25, // 1 jour de streak = ≥ 25 min validées
  pauseGraceMinutes: 3, // interruption < 3 min = reprise possible
  pomodoroDefault: 25,
  pomodoroBreak: 5,
  pomodoroMin: 15,
  pomodoroMax: 60,
  rankingDailyCapMinutes: 8 * 60, // anti-triche §9.1.1
}

// ————— Niveaux 1 → 30, courbe douce au début (spec §5.4) —————
// XP cumulé requis pour atteindre le niveau n+1 ; niveau 2 en une session.
export const LEVEL_XP: number[] = (() => {
  const arr = [0]
  let need = 5
  for (let lvl = 2; lvl <= 30; lvl++) {
    arr.push(arr[arr.length - 1] + Math.round(need))
    need *= 1.28
  }
  return arr
})()

// Titres Darija fun (liste provisoire — la liste finale vient de Saja)
export const LEVEL_TITLES: Record<number, string> = {
  1: 'Mbadi',
  3: 'Motivé(e)',
  5: 'Sahbi el 9raya',
  8: 'Cha3la 🔥',
  10: 'Warrior',
  13: 'Machina',
  16: 'Nchalla Docteur',
  20: 'Legend',
  25: 'Monstre el mourajaa',
  30: 'GOAT 🐐',
}

export function levelForXp(xp: number): { level: number; title: string; nextAt: number | null; currentAt: number } {
  let level = 1
  for (let i = 0; i < LEVEL_XP.length; i++) if (xp >= LEVEL_XP[i]) level = i + 1
  let title = 'Mbadi'
  for (const [lvl, t] of Object.entries(LEVEL_TITLES)) if (level >= Number(lvl)) title = t
  return {
    level,
    title,
    nextAt: level < 30 ? LEVEL_XP[level] : null,
    currentAt: LEVEL_XP[level - 1],
  }
}

// ————— Niveaux scolaires & matières —————
export const LEVELS: { id: Level; label: string; short: string }[] = [
  { id: '7eme', label: '7ème de base', short: '7ème' },
  { id: '8eme', label: '8ème de base', short: '8ème' },
  { id: '9eme', label: '9ème — منظرة التاسعة', short: '9ème' },
  { id: '1sec', label: '1ère année secondaire', short: '1ère Sec' },
  { id: '2sec', label: '2ème année secondaire', short: '2ème Sec' },
  { id: '3sec', label: '3ème année secondaire', short: '3ème Sec' },
  { id: 'bac', label: 'Bac 🎓', short: 'Bac' },
]

export const SECTIONS: { id: Section; label: string }[] = [
  { id: 'math', label: 'Math' },
  { id: 'sciences', label: 'Sciences' },
  { id: 'eco', label: 'Éco-Gestion' },
  { id: 'technique', label: 'Technique' },
  { id: 'lettres', label: 'Lettres' },
  { id: 'info', label: 'Informatique' },
]

const BASE_SUBJECTS = ['Math', 'Arabe', 'Français', 'Anglais', 'Sciences Physiques', 'SVT', 'Histoire-Géo', 'Informatique']
const SUBJECTS_BY_SECTION: Record<Section, string[]> = {
  math: ['Math', 'Sciences Physiques', 'SVT', 'Informatique', 'Français', 'Anglais', 'Arabe', 'Philosophie'],
  sciences: ['Math', 'Sciences Physiques', 'SVT', 'Informatique', 'Français', 'Anglais', 'Arabe', 'Philosophie'],
  eco: ['Économie', 'Gestion', 'Math', 'Histoire-Géo', 'Français', 'Anglais', 'Arabe', 'Philosophie'],
  technique: ['Technologie', 'Math', 'Sciences Physiques', 'Informatique', 'Français', 'Anglais', 'Arabe', 'Philosophie'],
  lettres: ['Arabe', 'Philosophie', 'Histoire-Géo', 'Français', 'Anglais', 'Math'],
  info: ['Algorithmique & Prog.', 'Math', 'Sciences Physiques', 'STI', 'Français', 'Anglais', 'Arabe', 'Philosophie'],
}

export function subjectsFor(level: Level, section?: Section): string[] {
  if ((level === '2sec' || level === '3sec' || level === 'bac') && section) return SUBJECTS_BY_SECTION[section]
  return BASE_SUBJECTS
}

export const SUBJECT_EMOJI: Record<string, string> = {
  Math: '📐', Arabe: '✒️', 'Français': '🥐', Anglais: '🇬🇧', 'Sciences Physiques': '⚡',
  SVT: '🌱', 'Histoire-Géo': '🗺️', Informatique: '💻', Philosophie: '🤔', 'Économie': '📊',
  Gestion: '🗂️', Technologie: '⚙️', 'Algorithmique & Prog.': '🤖', STI: '🖥️',
}

// ————— Avatars (placeholders en attendant le kit illustré de Khalil) —————
export const AVATARS: { emoji: string; bg: string }[] = [
  { emoji: '🦊', bg: '#ff8c5a' }, { emoji: '🐼', bg: '#8ecae6' }, { emoji: '🦉', bg: '#b388eb' },
  { emoji: '🐯', bg: '#ffd166' }, { emoji: '🐸', bg: '#80ed99' }, { emoji: '🦁', bg: '#f4a261' },
  { emoji: '🐨', bg: '#a8dadc' }, { emoji: '🐰', bg: '#ffafcc' }, { emoji: '🦄', bg: '#cdb4db' },
  { emoji: '🐙', bg: '#ff6b9d' }, { emoji: '🦅', bg: '#90caf9' }, { emoji: '🐢', bg: '#95d5b2' },
]

// ————— Badges (~10 premiers, spec §6.1 / M2) —————
export interface BadgeDef { id: string; emoji: string; title: string; desc: string }
export const BADGES: BadgeDef[] = [
  { id: 'first-session', emoji: '🚀', title: 'Awel Session', desc: 'Première session validée' },
  { id: 'streak-3', emoji: '🔥', title: '3 nhar w inti sa7bi', desc: 'Streak de 3 jours' },
  { id: 'streak-7', emoji: '⚡', title: 'Jom3a kamla !', desc: 'Streak de 7 jours' },
  { id: 'streak-30', emoji: '🌋', title: 'Ch-har el 9owa', desc: 'Streak de 30 jours' },
  { id: 'hours-10', emoji: '⏰', title: '10 heures', desc: '10h de révision au total' },
  { id: 'hours-50', emoji: '🏔️', title: '50 heures', desc: '50h de révision au total' },
  { id: 'night-owl', emoji: '🦉', title: 'Oiseau de nuit', desc: '10 sessions après 21h' },
  { id: 'early-bird', emoji: '🌅', title: 'Sbe7 el khir', desc: '5 sessions avant 8h du matin' },
  { id: 'first-challenge', emoji: '🏁', title: 'Challenger', desc: 'Premier défi rejoint' },
  { id: 'challenge-won', emoji: '🏆', title: 'Champion(ne)', desc: 'Premier défi gagné' },
  { id: 'tasks-20', emoji: '✅', title: 'Organisé(e)', desc: '20 tâches terminées' },
  { id: 'sunday', emoji: '🛋️', title: 'Fidèle du dimanche', desc: '4 dimanches révisés' },
]

// ————— Récompenses Lycéena (spec §6.2) —————
export interface RewardDef {
  id: string
  emoji: string
  title: string
  desc: string
  kind: 'pdf' | 'video' | 'live' | 'physical'
  condition: { type: 'hours'; hours: number } | { type: 'streak'; days: number } | { type: 'top10' }
}
export const REWARDS: RewardDef[] = [
  { id: 'fiches-5h', emoji: '📄', title: 'Pack de fiches PDF', desc: '3–5 fiches de ton niveau', kind: 'pdf', condition: { type: 'hours', hours: 5 } },
  { id: 'video-methode', emoji: '🎬', title: 'Vidéo « طريقة المراجعة »', desc: '1 vidéo de méthode Lycéena', kind: 'video', condition: { type: 'streak', days: 7 } },
  { id: 'chapitre-20h', emoji: '📚', title: 'Chapitre vidéo complet', desc: 'Un chapitre « wow » de ta section', kind: 'video', condition: { type: 'hours', hours: 20 } },
  { id: 'pack-streak30', emoji: '🎁', title: 'Pack fiches + 2ème chapitre', desc: 'Le combo streak 30 jours', kind: 'video', condition: { type: 'streak', days: 30 } },
  { id: 'live-50h', emoji: '🎤', title: 'Séance live exclusive', desc: 'Orientation & méthode avec l’équipe (Zoom)', kind: 'live', condition: { type: 'hours', hours: 50 } },
  { id: 'cadeau-top10', emoji: '🏅', title: 'Cadeau physique', desc: 'Top 10 national du mois : goodies + livre', kind: 'physical', condition: { type: 'top10' } },
]

// ————— Gouvernorats —————
export const GOVERNORATES = ['Tunis', 'Ariana', 'Ben Arous', 'Manouba', 'Nabeul', 'Zaghouan', 'Bizerte', 'Béja', 'Jendouba', 'Le Kef', 'Siliana', 'Sousse', 'Monastir', 'Mahdia', 'Sfax', 'Kairouan', 'Kasserine', 'Sidi Bouzid', 'Gabès', 'Médenine', 'Tataouine', 'Gafsa', 'Tozeur', 'Kébili']

// ————— Filtre pseudos (spec §9.2 — liste noire minimale du prototype) —————
const PSEUDO_BLACKLIST = ['merde', 'putain', 'pute', 'nik', 'nique', '9a7ba', 'kahba', 'zebi', 'zabi', '3asba', 'miboun', 'kelb', 'klab', 'sharmouta', 'fuck', 'shit', 'bitch', 'ass', 'sex', 'porn']
export function pseudoIssue(pseudo: string): string | null {
  const p = pseudo.trim()
  if (p.length < 3) return 'Pseudo trop court (3 caractères min)'
  if (p.length > 16) return 'Pseudo trop long (16 caractères max)'
  if (!/^[\p{L}\p{N}_.\-]+$/u.test(p)) return 'Lettres, chiffres, _ . - uniquement'
  const low = p.toLowerCase().replace(/[0@]/g, 'o').replace(/[3]/g, 'e').replace(/[1!]/g, 'i')
  const raw = p.toLowerCase()
  if (PSEUDO_BLACKLIST.some((w) => low.includes(w) || raw.includes(w))) return 'Ce pseudo n’est pas autorisé 😅'
  return null
}

// ————— Copies Darija (moments d'émotion — liste provisoire, à valider par Saja) —————
export const CHEERS = [
  'برافو عليك ! 👏',
  'yalla nkamlou 💪',
  'ماشاء الله عليك 🔥',
  'توحشناك غدوة، نفس الوقت 😉',
  'راك تتقدم بجد 🚀',
  'Champion(ne)! كمل هكا ⭐',
]
