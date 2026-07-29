import React, { useState } from 'react'
import { Stars } from './components'
import { useStore } from './store'
import { Challenges } from './screens/Challenges'
import { Home } from './screens/Home'
import { Landing } from './screens/Landing'
import { Leaderboard } from './screens/Leaderboard'
import { Onboarding } from './screens/Onboarding'
import { Profile } from './screens/Profile'
import { Rewards } from './screens/Rewards'
import { Stats } from './screens/Stats'

type Tab = 'home' | 'challenges' | 'ranking' | 'stats' | 'rewards' | 'profile'

const TABS: { id: Tab; ico: string; label: string }[] = [
  { id: 'home', ico: '⏱️', label: 'Réviser' },
  { id: 'challenges', ico: '🏁', label: 'Défis' },
  { id: 'ranking', ico: '🏆', label: 'Classement' },
  { id: 'stats', ico: '📊', label: 'Stats' },
  { id: 'rewards', ico: '🎁', label: 'Cadeaux' },
  { id: 'profile', ico: '😎', label: 'Profil' },
]

export default function App() {
  const { state } = useStore()
  const [entered, setEntered] = useState(false)
  const [tab, setTab] = useState<Tab>('home')

  if (!state.onboarded) {
    return (
      <div className="shell">
        {!entered ? <Landing onStart={() => setEntered(true)} /> : <Onboarding onDone={() => setTab('home')} />}
      </div>
    )
  }

  return (
    <div className="shell">
      <Stars />
      {tab === 'home' && <Home goRewards={() => setTab('rewards')} />}
      {tab === 'challenges' && <Challenges />}
      {tab === 'ranking' && <Leaderboard />}
      {tab === 'stats' && <Stats />}
      {tab === 'rewards' && <Rewards />}
      {tab === 'profile' && <Profile />}

      <nav className="nav" aria-label="navigation principale">
        {TABS.map((t) => (
          <button key={t.id} className={`navbtn ${tab === t.id ? 'on' : ''}`} onClick={() => setTab(t.id)}>
            <span className="ico" aria-hidden>{t.ico}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
