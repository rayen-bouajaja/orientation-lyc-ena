import React, { useState } from 'react'
import { AVATARS, LEVELS, SECTIONS, pseudoIssue } from '../config'
import type { Level, Section, User } from '../types'
import { Avatar } from '../components'
import { useStore } from '../store'

export function Onboarding({ onDone }: { onDone: () => void }) {
  const { dispatch } = useStore()
  const [step, setStep] = useState(0)
  const [firstName, setFirstName] = useState('')
  const [level, setLevel] = useState<Level | null>(null)
  const [section, setSection] = useState<Section | null>(null)
  const [pseudo, setPseudo] = useState('')
  const [avatarId, setAvatarId] = useState(0)
  const [consent, setConsent] = useState(false)
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState<string | null>(null)

  const needSection = level === '2sec' || level === '3sec' || level === 'bac'

  const finishSignup = (withPhone: boolean) => {
    const user: User = {
      firstName: firstName.trim(),
      pseudo: pseudo.trim(),
      avatarId,
      level: level!,
      section: needSection ? section! : undefined,
      phone: withPhone && phone.trim() ? phone.trim() : undefined,
      optOutNational: false,
      marketingConsent: consent,
      createdAt: Date.now(),
    }
    dispatch({ type: 'SIGNUP', user })
    onDone()
  }

  return (
    <div className="screen screen--nonav">
      <div className="stack" style={{ maxWidth: 380, margin: '0 auto', paddingTop: 18 }}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <div className="logo" style={{ fontSize: 26 }}>
            Na<span className="nine">9</span>raw
          </div>
          <div className="ob-dots" aria-label={`étape ${Math.min(step + 1, 3)} sur 3`}>
            {[0, 1, 2].map((i) => (
              <i key={i} className={i <= Math.min(step, 2) ? 'on' : ''} />
            ))}
          </div>
        </div>

        {step === 0 && (
          <>
            <h2 className="section-title">Ahla bik ! 👋 Chnowa ismek ?</h2>
            <p className="muted">Ton prénom reste privé — le public ne verra que ton pseudo.</p>
            <input
              className="field"
              placeholder="Ton prénom"
              value={firstName}
              autoFocus
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={30}
            />
            <div className="notice">
              Prototype : la connexion Google / email arrive avec le vrai
              back-end (Milestone 1). Ici, ton compte vit dans ce navigateur.
            </div>
            <label className="row" style={{ fontSize: 13.5, color: 'var(--ink-dim)', alignItems: 'flex-start' }}>
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ width: 20, height: 20, marginTop: 2 }} />
              <span>J’accepte de recevoir des conseils et bons plans de Lycéena (facultatif)</span>
            </label>
            <button className="btn btn-zap btn-block" disabled={!firstName.trim()} style={{ opacity: firstName.trim() ? 1 : 0.4 }} onClick={() => setStep(1)}>
              Yalla, on continue
            </button>
          </>
        )}

        {step === 1 && (
          <>
            <h2 className="section-title">Tu es en quelle classe ?</h2>
            <div className="stack" style={{ gap: 8 }}>
              {LEVELS.map((l) => (
                <button key={l.id} className={`chip ${level === l.id ? 'on' : ''}`} style={{ justifyContent: 'flex-start' }} onClick={() => setLevel(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
            {needSection && (
              <>
                <h3 className="section-title" style={{ fontSize: 17 }}>Ta section :</h3>
                <div className="hstack-scroll">
                  {SECTIONS.map((s) => (
                    <button key={s.id} className={`chip ${section === s.id ? 'on' : ''}`} onClick={() => setSection(s.id)}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}
            <button
              className="btn btn-zap btn-block"
              disabled={!level || (needSection && !section)}
              style={{ opacity: level && (!needSection || section) ? 1 : 0.4 }}
              onClick={() => setStep(2)}
            >
              C’est ma classe ✓
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <h2 className="section-title">Ton pseudo + ton avatar 😎</h2>
            <p className="muted">C’est ce que verront tes amis et le classement.</p>
            <input
              className="field"
              placeholder="Pseudo (ex. BacWarrior_25)"
              value={pseudo}
              onChange={(e) => { setPseudo(e.target.value); setErr(null) }}
              maxLength={16}
            />
            {err && <div style={{ color: 'var(--danger)', fontSize: 14 }}>{err}</div>}
            <div className="avatar-grid">
              {AVATARS.map((_, i) => (
                <button key={i} className={`avatar-pick ${avatarId === i ? 'on' : ''}`} onClick={() => setAvatarId(i)} aria-label={`avatar ${i + 1}`}>
                  <Avatar id={i} size={62} />
                </button>
              ))}
            </div>
            <button
              className="btn btn-zap btn-block"
              onClick={() => {
                const issue = pseudoIssue(pseudo)
                if (issue) return setErr(issue)
                setStep(3)
              }}
            >
              Créer mon compte 🎉
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="center" style={{ fontSize: 56 }}>📱</div>
            <h2 className="section-title center">Un récap chaque vendredi ?</h2>
            <p className="muted center ar" style={{ fontSize: 16 }}>
              باش يوصلك récap تاعك كل جمعة على WhatsApp 📊 — heures, streak,
              classement.
            </p>
            <input className="field" type="tel" placeholder="+216 -- --- ---" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <button className="btn btn-zap btn-block" disabled={!phone.trim()} style={{ opacity: phone.trim() ? 1 : 0.4 }} onClick={() => finishSignup(true)}>
              Recevoir mon récap WhatsApp
            </button>
            <button className="btn btn-ghost btn-block" onClick={() => finishSignup(false)}>
              Plus tard
            </button>
          </>
        )}
      </div>
    </div>
  )
}
