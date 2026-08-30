import { useState, useEffect, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, AnimatePresence } from 'framer-motion'
import Scene3D  from './Scene3D'
import HeroPage from './HeroPage'
import Navbar   from './Navbar'
import Footer   from './Footer'

// Mint green + light caramel brown palette woven through all 5 sections
const sections = [
  {
    id:        'hero',
    badge:     '☕ Cafeprosa',
    heading:   'A Table\nAwaits You',
    sub:       'Our Story',
    desc:      'Every corner of Cafeprosa holds a memory. Pull up a chair, let the aroma guide you.',
    bg:        '#1A2B1F',          // deep mint-tinted dark green
    text:      '#E8F5EC',          // soft mint white
    sub_color: '#7EC8A0',          // bright mint accent
    desc_color:'rgba(232,245,236,0.65)',
    accent:    '#7EC8A0',
    btn_outline_color: 'rgba(126,200,160,0.5)',
    btn_outline_text:  'rgba(232,245,236,0.85)',
    vignette:  'radial-gradient(ellipse at 70% 50%, transparent 35%, rgba(10,20,14,0.6) 100%)',
    dot_inactive: 'rgba(126,200,160,0.25)',
    scroll_label: 'rgba(232,245,236,0.4)',
    line_color: '#7EC8A0',
  },
  {
    id:        'pasta',
    badge:     '🍜 Pasta',
    heading:   'Soulful\nBowls',
    sub:       'Pasta della Casa',
    desc:      'Slow-simmered sauces, hand-rolled dough, and a bowl that warms from the inside out.',
    bg:        '#F0FAF4',          // very light mint background
    text:      '#1A2B1F',          // dark green text
    sub_color: '#3D8C5E',          // medium mint green
    desc_color:'rgba(26,43,31,0.6)',
    accent:    '#3D8C5E',
    btn_outline_color: 'rgba(61,140,94,0.3)',
    btn_outline_text:  '#3D8C5E',
    vignette:  'radial-gradient(ellipse at 70% 50%, transparent 45%, rgba(26,43,31,0.08) 100%)',
    dot_inactive: 'rgba(61,140,94,0.2)',
    scroll_label: 'rgba(26,43,31,0.35)',
    line_color: '#3D8C5E',
  },
  {
    id:        'burger',
    badge:     '🍔 Grill',
    heading:   'Stacked\nWith Love',
    sub:       'Cafeprosa Signature Burger',
    desc:      'Double-smashed wagyu, aged cheddar melt, house-pickled jalapeños. Watch it come apart.',
    bg:        '#FDF6EC',          // warm light caramel background
    text:      '#3B2009',          // dark caramel brown text
    sub_color: '#A0622A',          // caramel brown accent
    desc_color:'rgba(59,32,9,0.6)',
    accent:    '#A0622A',
    btn_outline_color: 'rgba(160,98,42,0.3)',
    btn_outline_text:  '#7A4A1E',
    vignette:  'radial-gradient(ellipse at 70% 50%, transparent 45%, rgba(59,32,9,0.07) 100%)',
    dot_inactive: 'rgba(160,98,42,0.2)',
    scroll_label: 'rgba(59,32,9,0.35)',
    line_color: '#A0622A',
  },
  {
    id:        'pizza',
    badge:     '🍕 Oven Fresh',
    heading:   'Fired at\nMidnight',
    sub:       'Wood-Fired Stone Pizza',
    desc:      'Our stone oven runs all night. Hand-stretched dough, bufala mozzarella, fresh basil.',
    bg:        '#EAF7EF',          // mint green background
    text:      '#1A2B1F',          // dark green text
    sub_color: '#3D8C5E',
    desc_color:'rgba(26,43,31,0.6)',
    accent:    '#3D8C5E',
    btn_outline_color: 'rgba(61,140,94,0.3)',
    btn_outline_text:  '#3D8C5E',
    vignette:  'radial-gradient(ellipse at 70% 50%, transparent 45%, rgba(26,43,31,0.08) 100%)',
    dot_inactive: 'rgba(61,140,94,0.2)',
    scroll_label: 'rgba(26,43,31,0.35)',
    line_color: '#3D8C5E',
  },
  {
    id:        'coffee',
    badge:     '☕ Brews',
    heading:   'Every Cup\nTells a Story',
    sub:       'Artisan Coffee Bar',
    desc:      'Single-origin Ethiopian beans, micro-roasted in-house every morning. Steam rising, stories beginning.',
    bg:        '#FBF0E2',          // lightest caramel background
    text:      '#3B2009',          // dark caramel brown
    sub_color: '#A0622A',
    desc_color:'rgba(59,32,9,0.6)',
    accent:    '#A0622A',
    btn_outline_color: 'rgba(160,98,42,0.3)',
    btn_outline_text:  '#7A4A1E',
    vignette:  'radial-gradient(ellipse at 70% 50%, transparent 45%, rgba(59,32,9,0.07) 100%)',
    dot_inactive: 'rgba(160,98,42,0.2)',
    scroll_label: 'rgba(59,32,9,0.35)',
    line_color: '#A0622A',
  },
]

const itemVariants = {
  hidden: { y: 32, opacity: 0 },
  show:   { y: 0,  opacity: 1, transition: { type: 'spring', stiffness: 70, damping: 18 } },
  exit:   { y: -24, opacity: 0, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } },
}

const containerVariants = {
  hidden: {},
  show:   { transition: { staggerChildren: 0.1, delayChildren: 0.08 } },
  exit:   {},
}

export default function AppCore() {
  const [heroComplete,   setHeroComplete]   = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const containerRef = useRef(null)

  useEffect(() => {
    if (!heroComplete) return
    window.scrollTo(0, 0)
    const handleScroll = () => {
      if (!containerRef.current) return
      const totalHeight = containerRef.current.scrollHeight - window.innerHeight
      const progress = window.scrollY / (totalHeight || 1)
      setScrollProgress(Math.min(Math.max(progress, 0), 1))
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [heroComplete])

  const sectionIndex  = Math.min(Math.floor(scrollProgress * sections.length), sections.length - 1)
  const s             = sections[sectionIndex]   // shorthand

  // scroll to a section index (0-4)
  const scrollToSection = (idx) => {
    if (!containerRef.current) return
    const totalHeight = containerRef.current.scrollHeight - window.innerHeight
    const target = (idx / (sections.length - 1)) * totalHeight
    window.scrollTo({ top: target, behavior: 'smooth' })
  }

  if (!heroComplete) {
    return <HeroPage onEnter={() => setHeroComplete(true)} />
  }

  return (
    <div
      ref={containerRef}
      style={{ height: `${sections.length * 100}vh`, background: s.bg, transition: 'background 0.7s ease' }}
    >
      {/* Navbar — adapts color based on hero vs content sections */}
      <Navbar
        isDark={sectionIndex === 0}
        accent={s.accent}
        scrollToSection={scrollToSection}
      />
      {/* Canvas — transparent so bg shows through */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <Canvas
          shadows
          camera={{ fov: 45, position: [0, 0.5, 6] }}
          dpr={[1, 2]}
          gl={{ alpha: true }}
          style={{ background: 'transparent' }}
        >
          <Scene3D scrollProgress={scrollProgress} />
        </Canvas>
      </div>

      {/* Fixed bg colour layer behind canvas */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: -1,
        background: s.bg,
        transition: 'background 0.7s ease',
      }} />

      {/* Vignette */}
      <div style={{
        position: 'fixed', inset: 0, zIndex: 1,
        background: s.vignette,
        transition: 'background 0.7s ease',
        pointerEvents: 'none',
      }} />

      {/* Left text panel */}
      <div style={{
        position: 'fixed', top: 0, left: 0,
        width: '46%', height: '100vh',
        zIndex: 10,
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '0 60px',
        pointerEvents: 'none',
      }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={s.id}
            variants={containerVariants}
            initial="hidden" animate="show" exit="exit"
          >
            {/* Badge */}
            <motion.div variants={itemVariants} style={{ marginBottom: 22 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '7px 16px',
                background: `${s.accent}18`,
                border: `1px solid ${s.accent}55`,
                borderRadius: 100,
                fontFamily: 'system-ui, sans-serif',
                fontSize: 11, fontWeight: 600,
                color: s.sub_color,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                backdropFilter: 'blur(8px)',
              }}>
                {s.badge}
              </span>
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={itemVariants}
              style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 700,
                fontSize: 'clamp(44px, 5.5vw, 76px)',
                lineHeight: 1.06,
                letterSpacing: '-2px',
                color: s.text,
                margin: '0 0 14px',
                whiteSpace: 'pre-line',
                textShadow: sectionIndex === 0 ? '0 2px 30px rgba(0,0,0,0.4)' : 'none',
              }}
            >
              {s.heading}
            </motion.h1>

            {/* Decorative line */}
            <motion.div
              variants={itemVariants}
              style={{
                width: 60, height: 2, borderRadius: 1,
                background: `linear-gradient(90deg, ${s.line_color}, transparent)`,
                margin: '14px 0',
              }}
            />

            {/* Subtitle */}
            <motion.div variants={itemVariants} style={{ marginBottom: 14 }}>
              <span style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 12, fontWeight: 600,
                color: s.sub_color,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
              }}>
                {s.sub}
              </span>
            </motion.div>

            {/* Desc */}
            <motion.p
              variants={itemVariants}
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 15, fontWeight: 300,
                color: s.desc_color,
                lineHeight: 1.8,
                margin: '0 0 40px',
                maxWidth: 360,
                letterSpacing: '0.01em',
              }}
            >
              {s.desc}
            </motion.p>

            {/* CTAs */}
            <motion.div variants={itemVariants} style={{ display: 'flex', gap: 12, pointerEvents: 'all' }}>
              <button
                style={{
                  padding: '13px 30px',
                  background: s.accent,
                  color: '#fff',
                  border: 'none', borderRadius: 100,
                  fontFamily: 'system-ui, sans-serif',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  letterSpacing: '0.03em',
                  boxShadow: `0 4px 20px ${s.accent}55`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform='scale(1.04)'; e.currentTarget.style.boxShadow=`0 6px 28px ${s.accent}88` }}
                onMouseLeave={e => { e.currentTarget.style.transform='scale(1)';    e.currentTarget.style.boxShadow=`0 4px 20px ${s.accent}55` }}
              >
                Reserve a Table
              </button>
              <button
                style={{
                  padding: '13px 30px',
                  background: 'transparent',
                  color: s.btn_outline_text,
                  border: `1px solid ${s.btn_outline_color}`,
                  borderRadius: 100,
                  fontFamily: 'system-ui, sans-serif',
                  fontSize: 13, fontWeight: 400, cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = s.accent}
                onMouseLeave={e => e.currentTarget.style.borderColor = s.btn_outline_color}
              >
                View Menu
              </button>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Progress dots */}
        <div style={{
          position: 'absolute', bottom: 48, left: 60,
          display: 'flex', gap: 8, alignItems: 'center',
        }}>
          {sections.map((sec, i) => (
            <div key={sec.id} style={{
              width:  i === sectionIndex ? 24 : 6,
              height: 6, borderRadius: 3,
              background: i === sectionIndex ? s.accent : s.dot_inactive,
              transition: 'all 0.4s ease',
            }} />
          ))}
          <span style={{
            marginLeft: 8,
            fontFamily: 'system-ui, sans-serif',
            fontSize: 11,
            color: s.scroll_label,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            Scroll to explore
          </span>
        </div>
      </div>

      {/* Progress bar — accent colour per section */}
      <div style={{
        position: 'fixed', top: 0, left: 0,
        height: 2,
        width: `${scrollProgress * 100}%`,
        background: `linear-gradient(90deg, ${s.accent}, ${s.line_color}88)`,
        zIndex: 100,
        transition: 'width 0.05s linear, background 0.7s ease',
      }} />

      {/* Footer — only rendered after last section */}
      <Footer />
    </div>
  )
}