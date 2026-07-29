import React, { useEffect, useState } from 'react'
import { Stars } from '../components'

export function Landing({ onStart }: { onStart: () => void }) {
  // Compteur social simulé (prototype — branché sur la présence Firestore en prod)
  const [live, setLive] = useState(1247)
  useEffect(() => {
    const id = setInterval(() => setLive((v) => v + Math.floor(Math.random() * 7) - 3), 2500)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="screen screen--nonav">
      <Stars />
      <div className="landing-hero">
        <div className="logo">
          Na<span className="nine">9</span>raw
        </div>
        <div className="logo-ar ar">نقراو — on révise ensemble</div>

        <h1 className="hero-h">
          Révise avec un timer, des <em>streaks 🔥</em> et des défis entre
          sa7bek&nbsp;— <em>gratuit</em>, à vie.
        </h1>
        <p className="muted" style={{ fontSize: 16 }}>
          Chaque minute compte : XP, badges, classement national… et des
          récompenses réelles quand tu bosses vraiment.
        </p>
      </div>

      <div className="stack" style={{ padding: '0 20px' }}>
        <div className="card row" style={{ justifyContent: 'center', gap: 8 }}>
          <span className="live-dot" />
          <span className="ar" style={{ fontWeight: 600 }}>
            {live.toLocaleString('fr')} تلميذ يقراو توّا
          </span>
          <span className="tag-demo">DÉMO</span>
        </div>

        <button className="btn btn-zap btn-block" onClick={onStart}>
          Commencer gratuitement 🚀
        </button>
        <p className="center faint" style={{ fontSize: 13 }}>
          Sans carte bancaire. Sans blabla. يلزمك كان النية 😉
        </p>

        <div className="stack" style={{ marginTop: 10 }}>
          {[
            { e: '⏱️', t: 'Timer Pomodoro gamifié', d: 'Chaque session validée te donne de l’XP. L’anneau tourne, toi aussi.' },
            { e: '🔥', t: 'Streak quotidien', d: '25 min par jour et la flamme reste vivante. Avec 1 gel de secours par semaine.' },
            { e: '🏁', t: 'Défis entre amis', d: 'Envoie un lien, défie sa7bek : 30h en 30 jours. Le premier qui lâche a perdu.' },
            { e: '🎁', t: 'Récompenses réelles', d: 'Fiches PDF, vidéos de profs, cadeaux physiques pour le top 10 national.' },
          ].map((f) => (
            <div key={f.t} className="card feature-card">
              <span className="fe">{f.e}</span>
              <div>
                <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 17 }}>{f.t}</div>
                <div className="muted" style={{ fontSize: 14 }}>{f.d}</div>
              </div>
            </div>
          ))}
        </div>

        <p className="center faint" style={{ fontSize: 12, padding: '18px 0 8px' }}>
          Un projet de Lycéena Academy · 100% gratuit ·{' '}
          <span className="ar">صنع بالحب في تونس</span> 🇹🇳
        </p>
      </div>
    </div>
  )
}
