import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useInView, useScroll, useSpring, useTransform } from 'framer-motion'
import confetti from 'canvas-confetti'

import flowerCat from './assets/flower-cat.jpeg'
import bouquet from './assets/bouquet.jpeg'
import galaxyCake from './assets/galaxy-cake.jpeg'
import samPhoto1 from './assets/sam-photo-1.jpeg'
import samPhoto2 from './assets/sam-photo-2.jpeg'
import makeMine from './assets/make-you-mine.mp3'

// ── Pre-computed petals ──
const PETALS = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: (i * 5.1 + Math.sin(i * 1.9) * 18 + 50) % 100,
  delay: (i * 0.65) % 14,
  duration: 12 + (i % 6) * 2.5,
  size: 9 + (i % 4) * 2,
  symbol: ['🌸', '💗', '🌷', '✿', '💮', '🩷'][i % 6],
}))

// ── Wave divider SVG ──
function WaveDivider({ fill = '#FFF9F5', flip = false }) {
  return (
    <div className="wave-divider" style={{ transform: flip ? 'scaleY(-1)' : 'none' }}>
      <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" style={{ width: '100%', height: 60 }}>
        <path
          d="M0,30 C240,60 480,0 720,30 C960,60 1200,0 1440,30 L1440,60 L0,60 Z"
          fill={fill}
        />
      </svg>
    </div>
  )
}

// ── Scroll Progress Bar ──
function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 })
  return (
    <motion.div
      className="scroll-progress"
      style={{ scaleX, width: '100%' }}
    />
  )
}

// ── Side Nav Dots ──
const SECTIONS = ['hero', 'message', 'photos', 'flowers', 'cake', 'closing']
function SideNavDots() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = SECTIONS.indexOf(e.target.id)
            if (idx !== -1) setActive(idx)
          }
        })
      },
      { threshold: 0.4 }
    )
    SECTIONS.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 2, duration: 0.6 }}
      style={{
        position: 'fixed',
        right: 20,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
      className="hidden md:flex"
    >
      {SECTIONS.map((id, i) => (
        <button
          key={id}
          onClick={() => scrollTo(id)}
          className={`nav-dot ${active === i ? 'active' : ''}`}
          aria-label={`Go to ${id} section`}
          style={{ border: 'none', cursor: 'pointer' }}
        />
      ))}
    </motion.div>
  )
}

// ── Floating Petals ──
function FloatingPetals() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {PETALS.map((p) => (
        <div
          key={p.id}
          className="absolute top-0 select-none"
          style={{
            left: `${p.left}%`,
            fontSize: `${p.size}px`,
            opacity: 0.28,
            animation: `floatPetal ${p.duration}s ${p.delay}s linear infinite`,
          }}
        >
          {p.symbol}
        </div>
      ))}
    </div>
  )
}

// ── Custom Heart Cursor ──
function HeartCursor() {
  const [pos, setPos] = useState({ x: -100, y: -100 })
  useEffect(() => {
    const move = (e) => setPos({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', move)
    return () => window.removeEventListener('mousemove', move)
  }, [])
  return (
    <div className="custom-cursor" style={{ left: pos.x, top: pos.y }}>💗</div>
  )
}

// ── Scroll Reveal wrapper ──
function Reveal({ children, className = '', delay = 0, y = 40 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-70px 0px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

// ── Section Badge ──
function Badge({ children }) {
  return <span className="section-badge">{children}</span>
}

// ─────────────────────────────────────────────
// SECTION 1 — Hero
// ─────────────────────────────────────────────
function HeroSection() {
  return (
    <section
      id="hero"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(145deg, #FFF9F5 0%, #FCEEF5 40%, #F0EAF8 80%, #EDE6F5 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Big decorative circle bg */}
      <div style={{
        position: 'absolute',
        width: '60vw',
        height: '60vw',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(244,199,214,0.18) 0%, transparent 70%)',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }} />

      {/* Cat — bottom right */}
      <motion.div
        className="float-cat"
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1.2, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'absolute', bottom: 0, right: 0,
          width: 'min(15rem, 42vw)',
          pointerEvents: 'none', userSelect: 'none',
        }}
      >
        <img src={flowerCat} alt="cat with flower" style={{ width: '100%', borderTopLeftRadius: '2rem', filter: 'drop-shadow(0 -4px 20px rgba(216,143,169,0.2))' }} />
      </motion.div>

      {/* Small cat top-left */}
      <motion.div
        className="float-cat"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ duration: 1, delay: 1.5 }}
        style={{ position: 'absolute', top: 20, left: 20, width: 60, pointerEvents: 'none', userSelect: 'none', animationDelay: '2s' }}
      >
        <img src={flowerCat} alt="" style={{ width: '100%', borderRadius: '50%' }} />
      </motion.div>

      {/* Main glassmorphism card */}
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="glass-card"
        style={{
          position: 'relative', zIndex: 2,
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          textAlign: 'center',
          padding: 'clamp(2rem, 6vw, 3.5rem) clamp(2rem, 8vw, 5rem)',
          borderRadius: 32,
          maxWidth: 560,
          width: 'calc(100% - 3rem)',
          margin: '0 1.5rem',
        }}
      >
        {/* Emoji */}
        <motion.div
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.7, delay: 0.3, type: 'spring', stiffness: 200 }}
          style={{ fontSize: '3.5rem', marginBottom: 8 }}
        >
          🎉
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5 }}
          className="font-script shimmer-text"
          style={{ fontSize: 'clamp(2.2rem, 7vw, 4rem)', lineHeight: 1.15, marginBottom: 12 }}
        >
          Happy 23rd Birthday,
          <br />Sam-osa
        </motion.h1>

        {/* Divider line */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 80 }}
          transition={{ duration: 0.8, delay: 0.9 }}
          style={{ height: 2, background: 'linear-gradient(90deg, transparent, #D88FA9, transparent)', borderRadius: 2, margin: '12px auto' }}
        />

        {/* Subtext */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="font-script"
          style={{ fontSize: 'clamp(1rem, 3.5vw, 1.3rem)', color: '#B8A0C8' }}
        >
          scroll down, this is just for you...
        </motion.p>

        {/* Arrow */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4 }}
          className="bounce-down"
          style={{ marginTop: 24, fontSize: '1.2rem', color: '#D88FA9' }}
        >
          ↓
        </motion.div>
      </motion.div>
    </section>
  )
}

// ─────────────────────────────────────────────
// SECTION 2 — Music Player (fixed)
// ─────────────────────────────────────────────
function MusicPlayer() {
  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [showPrompt, setShowPrompt] = useState(true)

  const togglePlay = useCallback(() => {
    if (!audioRef.current) return
    setShowPrompt(false)
    if (isPlaying) {
      audioRef.current.pause()
      setIsPlaying(false)
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {})
    }
  }, [isPlaying])

  return (
    <>
      <audio ref={audioRef} src={makeMine} loop preload="auto" />

      <AnimatePresence>
        {showPrompt && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.4, delay: 2 }}
            onClick={togglePlay}
            className="music-pill"
            style={{
              position: 'fixed', bottom: 96, right: 16, zIndex: 50,
              fontSize: 12, padding: '8px 14px', borderRadius: 20,
              cursor: 'pointer', userSelect: 'none',
              color: '#D88FA9', maxWidth: 170,
              fontFamily: 'Quicksand, sans-serif', fontWeight: 600,
            }}
          >
            🎵 tap to play our song
          </motion.div>
        )}
      </AnimatePresence>

      {/* Player button */}
      <motion.button
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1.5, type: 'spring', stiffness: 200 }}
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause' : 'Play'}
        className={`music-pill ${isPlaying ? 'glow-pulse' : ''}`}
        style={{
          position: 'fixed', bottom: 24, right: 16, zIndex: 50,
          width: 56, height: 56, borderRadius: '50%',
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          outline: 'none',
        }}
      >
        <span className={isPlaying ? 'heartbeat' : ''} style={{ fontSize: '1.3rem', color: '#D88FA9' }}>
          {isPlaying ? '♬' : '♪'}
        </span>
      </motion.button>

      {/* Equalizer bars */}
      <AnimatePresence>
        {isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', bottom: 33, right: 82, zIndex: 50,
              display: 'flex', alignItems: 'flex-end', gap: 2, height: 22,
            }}
          >
            {[0.38, 0.52, 0.30, 0.46, 0.34].map((dur, i) => (
              <motion.div
                key={i}
                style={{ width: 3, borderRadius: 9999, background: 'linear-gradient(to top, #D88FA9, #E6B4CC)' }}
                animate={{ height: [3, 14 + (i % 3) * 5, 5, 18, 4][i % 5] }}
                transition={{ repeat: Infinity, repeatType: 'mirror', duration: dur, ease: 'easeInOut' }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

// ─────────────────────────────────────────────
// SECTION 3 — Message
// ─────────────────────────────────────────────
const MESSAGE_LINES = [
  "Even when the world doesn't clap for you, I will.",
  "And even without a trophy, I will always come running",
  "to you just to tell you how proud I am,",
  "even of the simplest little things you achieve.",
]

function MessageLine({ text, delay }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-50px 0px' })
  return (
    <motion.p
      ref={ref}
      initial={{ opacity: 0, x: -20 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }}
      className="font-script"
      style={{ fontSize: 'clamp(1.05rem, 3.5vw, 1.35rem)', lineHeight: 1.7, color: '#4a3f5c' }}
    >
      {text}
    </motion.p>
  )
}

function MessageSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px 0px' })

  return (
    <section
      id="message"
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #F8EEF5 0%, #F2EAF8 50%, #EDE5F5 100%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '6rem 1.5rem',
        position: 'relative',
      }}
    >
      <WaveDivider fill="#F8EEF5" flip />

      <Reveal style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <Badge>✉️ a note for you</Badge>
        <h2
          className="font-script"
          style={{ fontSize: 'clamp(2rem, 6vw, 2.8rem)', color: '#D88FA9', marginTop: 16 }}
        >
          from the heart
        </h2>
      </Reveal>

      {/* Letter card */}
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 50, rotate: -1 }}
        animate={inView ? { opacity: 1, y: 0, rotate: -1 } : {}}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="letter-card"
        style={{
          position: 'relative',
          width: '100%', maxWidth: 620,
          borderRadius: 28,
          padding: 'clamp(2rem, 5vw, 3rem)',
        }}
      >
        {/* Wax seal top-right */}
        <motion.div
          initial={{ scale: 0, rotate: -45 }}
          animate={inView ? { scale: 1, rotate: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5, type: 'spring', stiffness: 200 }}
          className="wax-seal"
          style={{ position: 'absolute', top: -22, right: 28 }}
        >
          💗
        </motion.div>

        {/* Ruled lines decoration */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', pointerEvents: 'none', opacity: 0.035 }}>
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} style={{ height: 1, background: '#9A86B0', marginTop: i === 0 ? 72 : 0, marginBottom: 24 }} />
          ))}
        </div>

        {/* Bouquet peek */}
        <div
          className="bob"
          style={{ position: 'absolute', bottom: -28, right: -14, width: 'clamp(5rem, 14vw, 7.5rem)', opacity: 0.85, pointerEvents: 'none' }}
        >
          <img src={bouquet} alt="" style={{ width: '100%' }} />
        </div>

        {/* Message lines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', paddingRight: 'clamp(2rem, 8vw, 4rem)' }}>
          {MESSAGE_LINES.map((line, i) => (
            <MessageLine key={i} text={line} delay={i * 0.18} />
          ))}
        </div>

        {/* Signature */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ delay: 1.1, duration: 0.8 }}
          className="font-script"
          style={{ fontSize: '1.1rem', marginTop: 28, textAlign: 'right', color: '#C27BA0', paddingRight: '1rem' }}
        >
          — always, with love 💗
        </motion.p>
      </motion.div>
    </section>
  )
}

// ─────────────────────────────────────────────
// SECTION 4 — Photos
// ─────────────────────────────────────────────
const PHOTOS = [
  { src: samPhoto1, alt: 'Sam-osa ✨', caption: 'this one 🥺', rotate: '-4deg', delay: 0 },
  { src: samPhoto2, alt: 'Sam-osa ♥', caption: 'and this one 💗', rotate: '4deg', delay: 0.15 },
]

function PhotosSection() {
  return (
    <section
      id="photos"
      style={{
        padding: '7rem 1.5rem',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3.5rem',
        background: 'linear-gradient(180deg, #EDE5F5 0%, #F5EAF2 50%, #FFF9F5 100%)',
        position: 'relative',
      }}
    >
      <Reveal style={{ textAlign: 'center' }}>
        <Badge>📸 memories</Badge>
        <h2 className="font-script" style={{ fontSize: 'clamp(1.8rem, 6vw, 2.6rem)', color: '#D88FA9', marginTop: 16 }}>
          a few of my favorite views
        </h2>
        <p style={{ fontSize: 13, marginTop: 8, color: '#B8A0C8', fontFamily: 'Quicksand, sans-serif' }}>
          (the camera loves you, obviously)
        </p>
      </Reveal>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', justifyContent: 'center', gap: '3rem', maxWidth: 680, width: '100%' }}>
        {PHOTOS.map((photo, i) => (
          <Reveal key={i} delay={photo.delay}>
            <motion.div
              className="polaroid"
              style={{ rotate: photo.rotate }}
              whileHover={{ scale: 1.06, rotate: '0deg', y: -8 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                style={{ width: 220, height: 285, objectFit: 'cover', display: 'block', borderRadius: 1 }}
              />
              <p
                className="font-script"
                style={{ textAlign: 'center', fontSize: '1.15rem', marginTop: 10, color: '#C27BA0' }}
              >
                {photo.caption}
              </p>
            </motion.div>
          </Reveal>
        ))}
      </div>

      {/* Decorative quote below photos */}
      <Reveal delay={0.3}>
        <div className="glass-card" style={{ borderRadius: 20, padding: '1rem 2rem', maxWidth: 400, textAlign: 'center' }}>
          <p className="font-script" style={{ fontSize: '1.1rem', color: '#9A86B0', fontStyle: 'italic' }}>
            "You don't realize how stunning you are, do you?" 🌷
          </p>
        </div>
      </Reveal>
    </section>
  )
}

// ─────────────────────────────────────────────
// SECTION 5 — Flowers
// ─────────────────────────────────────────────
function FlowersSection() {
  return (
    <section
      id="flowers"
      style={{
        padding: '7rem 1.5rem',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2.5rem',
        background: 'linear-gradient(180deg, #FFF9F5 0%, #FEF0F8 60%, #FEF3FB 100%)',
        position: 'relative',
      }}
    >
      <Reveal style={{ textAlign: 'center' }}>
        <Badge>🌸 a little gift</Badge>
        <h2 className="font-script" style={{ fontSize: 'clamp(1.8rem, 6vw, 2.6rem)', color: '#D88FA9', marginTop: 16 }}>
          I got you flowers
        </h2>
        <p style={{ fontSize: 13, marginTop: 6, color: '#9A86B0', fontFamily: 'Quicksand, sans-serif' }}>
          (cartoon ones count too, right?)
        </p>
      </Reveal>

      {/* Bouquet with glow ring */}
      <Reveal delay={0.15}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <div style={{
            position: 'absolute', inset: -20,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(244,199,214,0.35) 0%, transparent 70%)',
            animation: 'glowPulse 3s ease-in-out infinite',
          }} />
          <motion.div
            whileHover={{ scale: 1.06, rotate: '-3deg' }}
            transition={{ type: 'spring', stiffness: 220, damping: 16 }}
            style={{ width: 'clamp(13rem, 38vw, 17rem)', position: 'relative' }}
          >
            <img
              src={bouquet}
              alt="bouquet"
              style={{ width: '100%', borderRadius: 28, filter: 'drop-shadow(0 12px 28px rgba(216,143,169,0.3))' }}
            />
          </motion.div>
        </div>
      </Reveal>

      <Reveal delay={0.3} style={{ textAlign: 'center', maxWidth: 340 }}>
        <p style={{ fontSize: 15, color: '#9A86B0', lineHeight: 1.8, fontFamily: 'Quicksand, sans-serif' }}>
          Because you deserve all the pretty things<br />in the world, and then some. 🌷
        </p>
      </Reveal>
    </section>
  )
}

// ─────────────────────────────────────────────
// SECTION 6 — Cake + Candle
// ─────────────────────────────────────────────
function CakeSection() {
  const [blown, setBlown] = useState(false)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px 0px' })

  const blowCandle = () => {
    if (blown) return
    setBlown(true)
    const colors = ['#F4C7D6', '#E6D9F2', '#FADADD', '#C9B8E8', '#ffd6e0', '#fff0f5']
    const fire = (opts) => confetti({ colors, shapes: ['circle'], ...opts })
    fire({ particleCount: 70, spread: 80, origin: { y: 0.55 }, scalar: 0.85, gravity: 0.6 })
    setTimeout(() => fire({ particleCount: 40, spread: 60, origin: { y: 0.5 }, scalar: 0.65, gravity: 0.5 }), 350)
    setTimeout(() => fire({ particleCount: 25, spread: 40, origin: { y: 0.45 }, scalar: 0.5, gravity: 0.4 }), 700)
  }

  return (
    <section
      id="cake"
      ref={ref}
      style={{
        padding: '7rem 1.5rem',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2.5rem',
        background: 'linear-gradient(180deg, #FEF3FB 0%, #F0EAF8 50%, #E8E0F5 100%)',
        position: 'relative',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.9 }}
        style={{ textAlign: 'center' }}
      >
        <Badge>🌌 make a wish</Badge>
        <h2 className="font-script" style={{ fontSize: 'clamp(1.8rem, 6vw, 2.6rem)', color: '#B095C8', marginTop: 16 }}>
          make a wish 🌌 — 23 looks good on you
        </h2>
        <motion.p
          style={{ fontSize: 14, marginTop: 8, color: '#9A86B0', fontFamily: 'Quicksand, sans-serif' }}
          animate={blown ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 0.4 }}
        >
          {blown ? '✨ wish made — hope it comes true 💗' : 'tap the candle to blow it out'}
        </motion.p>
      </motion.div>

      {/* Cake + candle */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={inView ? { opacity: 1, scale: 1 } : {}}
        transition={{ duration: 1.1, delay: 0.2 }}
        style={{ position: 'relative', width: '100%', maxWidth: 420 }}
      >
        {/* Glow ring around cake */}
        <div style={{
          position: 'absolute', inset: -16,
          borderRadius: 40,
          background: 'radial-gradient(ellipse, rgba(176,149,200,0.2) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        <img
          src={galaxyCake}
          alt="galaxy birthday cake"
          style={{
            width: '100%', borderRadius: 28,
            boxShadow: '0 12px 50px rgba(176,149,200,0.35), 0 4px 16px rgba(0,0,0,0.1)',
            display: 'block',
          }}
        />

        {/* Animated candle */}
        <AnimatePresence>
          {!blown && (
            <motion.button
              initial={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.3, y: -20 }}
              transition={{ duration: 0.4, ease: 'backIn' }}
              onClick={blowCandle}
              aria-label="Blow out the candle"
              style={{
                position: 'absolute', top: 18, left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'none', border: 'none', cursor: 'pointer', outline: 'none',
              }}
            >
              {/* Outer glow */}
              <div style={{
                position: 'absolute', top: -8, width: 32, height: 32,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,220,0,0.25) 0%, transparent 70%)',
                pointerEvents: 'none',
              }} />
              {/* Flame */}
              <div
                className="flame-flicker"
                style={{
                  width: 16, height: 22, borderRadius: '50% 50% 30% 30%',
                  background: 'radial-gradient(ellipse at 40% 70%, #fff176 0%, #FFD700 30%, #FF8C00 65%, transparent 100%)',
                  filter: 'blur(0.5px)',
                  boxShadow: '0 0 10px 4px rgba(255,200,0,0.55), 0 0 20px 8px rgba(255,140,0,0.2)',
                }}
              />
              {/* Wick */}
              <div style={{ width: 2, height: 8, background: '#444', borderRadius: 1 }} />
              {/* Candle */}
              <div style={{
                width: 18, height: 44, borderRadius: '2px 2px 4px 4px',
                background: 'linear-gradient(to right, #fce4d6 0%, #f9cdb8 40%, #f5cba7 100%)',
                border: '1px solid rgba(0,0,0,0.07)',
                boxShadow: 'inset -3px 0 6px rgba(0,0,0,0.07)',
              }} />
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {blown && (
            <motion.div
              initial={{ opacity: 0, scale: 0.4, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              style={{ position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)', fontSize: 32 }}
            >
              ✨
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

// ─────────────────────────────────────────────
// SECTION 7 — Closing
// ─────────────────────────────────────────────
function ClosingSection() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px 0px' })

  return (
    <section
      id="closing"
      ref={ref}
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(160deg, #E8E0F5 0%, #F2E8F5 30%, #FCF0F8 65%, #FFF9F5 100%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '6rem 1.5rem',
        textAlign: 'center', position: 'relative', overflow: 'hidden',
      }}
    >
      {/* Large decorative circle */}
      <div style={{
        position: 'absolute',
        width: '70vw', height: '70vw',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(244,199,214,0.14) 0%, transparent 65%)',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }} />

      {/* Cat — bottom left */}
      <motion.div
        className="float-cat"
        initial={{ opacity: 0, x: -40 }}
        animate={inView ? { opacity: 0.8, x: 0 } : {}}
        transition={{ duration: 1, delay: 0.8 }}
        style={{ position: 'absolute', bottom: 0, left: 0, width: 'min(12rem, 36vw)', pointerEvents: 'none', userSelect: 'none', animationDelay: '1s' }}
      >
        <img src={flowerCat} alt="" style={{ width: '100%', borderTopRightRadius: '2rem' }} />
      </motion.div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.8rem', position: 'relative', zIndex: 2, maxWidth: 520 }}
      >
        {/* Animated heart */}
        <motion.div
          animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          style={{ fontSize: '3rem' }}
        >
          💗
        </motion.div>

        {/* Heading */}
        <h2
          className="font-script"
          style={{ fontSize: 'clamp(2rem, 7.5vw, 3.6rem)', lineHeight: 1.2, color: '#D88FA9' }}
        >
          Happy 23rd Birthday, Sam-osa.
        </h2>

        {/* Sub-heading in glass card */}
        <motion.div
          animate={{ y: [0, -4, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
          className="glass-card"
          style={{ borderRadius: 20, padding: '1rem 2.5rem', width: '100%' }}
        >
          <p
            className="font-script"
            style={{ fontSize: 'clamp(1.4rem, 5vw, 2.1rem)', color: '#B095C8' }}
          >
            Always proud of you.
          </p>
        </motion.div>

        {/* Body text */}
        <p style={{
          fontSize: 15, color: '#9A86B0', lineHeight: 1.85,
          textAlign: 'center', fontFamily: 'Quicksand, sans-serif',
          maxWidth: 340,
        }}>
          Today, tomorrow, and every day after that.<br />
          You are more than enough,<br />
          and you always have been.
        </p>

        {/* Pulsing flower */}
        <motion.div
          animate={{ scale: [1, 1.15, 1], rotate: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
          style={{ fontSize: '2.2rem' }}
        >
          🌸
        </motion.div>
      </motion.div>

      {/* Credit */}
      <p
        style={{
          position: 'absolute', bottom: 20, left: 0, right: 0,
          textAlign: 'center', fontSize: 12, color: '#C8B0D0', zIndex: 2,
          fontFamily: 'Quicksand, sans-serif',
        }}
      >
        made with a lot of love, just for you 💗
      </p>
    </section>
  )
}

// ─────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────
export default function App() {
  return (
    <div style={{ position: 'relative', color: '#3A3A3A', background: '#FFF9F5' }}>
      <HeartCursor />
      <ScrollProgress />
      <SideNavDots />
      <FloatingPetals />
      <MusicPlayer />
      <main>
        <HeroSection />
        <MessageSection />
        <PhotosSection />
        <FlowersSection />
        <CakeSection />
        <ClosingSection />
      </main>
    </div>
  )
}
