/** Confettis maison (canvas plein écran, ~zéro dépendance) + petits sons WebAudio. */

const COLORS = ['#ffd166', '#ff6b9d', '#5eead4', '#a78bfa', '#fb923c', '#facc15', '#4ade80']

export function confetti(durationMs = 2200, count = 160) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999'
  canvas.width = innerWidth
  canvas.height = innerHeight
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')!
  const parts = Array.from({ length: count }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * canvas.height * 0.5,
    w: 6 + Math.random() * 6,
    h: 8 + Math.random() * 8,
    vy: 2 + Math.random() * 3.5,
    vx: -1.5 + Math.random() * 3,
    rot: Math.random() * Math.PI,
    vr: -0.15 + Math.random() * 0.3,
    color: COLORS[(Math.random() * COLORS.length) | 0],
  }))
  const start = performance.now()
  const frame = (t: number) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (const p of parts) {
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    }
    if (t - start < durationMs) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}

let audioCtx: AudioContext | null = null
const ctx2 = () => (audioCtx ??= new AudioContext())

/** Petit jingle de fin de session (désactivable dans les réglages). */
export function chime() {
  try {
    const ac = ctx2()
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((f, i) => {
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.type = 'sine'
      o.frequency.value = f
      const t0 = ac.currentTime + i * 0.09
      g.gain.setValueAtTime(0, t0)
      g.gain.linearRampToValueAtTime(0.18, t0 + 0.02)
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5)
      o.connect(g).connect(ac.destination)
      o.start(t0)
      o.stop(t0 + 0.55)
    })
  } catch { /* audio indisponible : tant pis */ }
}

// ————— Ambiance « lofi » générative (placeholder des vraies pistes BunnyCDN) —————
let lofiNodes: { stop: () => void } | null = null

export function lofiPlaying() {
  return !!lofiNodes
}

export function toggleLofi(): boolean {
  if (lofiNodes) {
    lofiNodes.stop()
    lofiNodes = null
    return false
  }
  try {
    const ac = ctx2()
    const master = ac.createGain()
    master.gain.value = 0.05
    master.connect(ac.destination)
    // nappe douce : deux accords qui alternent lentement + bruit filtré (pluie)
    const chords = [[220, 277.18, 329.63], [196, 246.94, 293.66]]
    const oscs: OscillatorNode[] = []
    chords[0].forEach((f) => {
      const o = ac.createOscillator()
      const g = ac.createGain()
      o.type = 'triangle'
      o.frequency.value = f
      g.gain.value = 0.5
      o.connect(g).connect(master)
      o.start()
      oscs.push(o)
    })
    let idx = 0
    const swap = setInterval(() => {
      idx = 1 - idx
      oscs.forEach((o, i) => o.frequency.linearRampToValueAtTime(chords[idx][i], ac.currentTime + 2))
    }, 8000)
    // pluie légère
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    const noise = ac.createBufferSource()
    noise.buffer = buf
    noise.loop = true
    const filt = ac.createBiquadFilter()
    filt.type = 'lowpass'
    filt.frequency.value = 900
    const ng = ac.createGain()
    ng.gain.value = 0.25
    noise.connect(filt).connect(ng).connect(master)
    noise.start()
    lofiNodes = {
      stop: () => {
        clearInterval(swap)
        master.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 0.4)
        setTimeout(() => { oscs.forEach((o) => o.stop()); noise.stop() }, 500)
      },
    }
    return true
  } catch {
    return false
  }
}
