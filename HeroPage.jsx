import { useRef, useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion } from 'framer-motion'
import HeroScene from './HeroScene'
import Navbar from './Navbar'

const textVariants = {
  hidden: { opacity: 0, y: 40 },
  show:   { opacity: 1, y: 0,  transition: { duration: 1.0, ease: [0.22, 1, 0.36, 1] } },
}

const lineVariants = {
  hidden: { scaleX: 0, originX: 0 },
  show:   { scaleX: 1, transition: { duration: 0.8, delay: 0.6, ease: [0.22, 1, 0.36, 1] } },
}

export default function HeroPage({ onEnter }) {
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 400)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div style={{
      position: 'relative',
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: '#1A120B',
    }}>

      {/* Navbar — dark variant, since hero bg is near-black */}
      <Navbar isDark accent="#C8882A" scrollToSection={() => onEnter?.()} />

      {/* 3D Canvas — full screen */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <Canvas
          shadows
          camera={{ fov: 50, position: [0, 1.5, 8] }}
          dpr={[1, 2]}
          style={{ background: '#1A120B' }}
        >
          <HeroScene />
        </Canvas>
      </div>

      {/* Dark vignette overlay — makes text readable */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(15,8,3,0.75) 100%)',
        pointerEvents: 'none',
      }} />

      {/* Bottom gradient */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '40%',
        zIndex: 1,
        background: 'linear-gradient(to top, rgba(15,8,3,0.9) 0%, transparent 100%)',
        pointerEvents: 'none',
      }} />

      {/* Text content */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 24px',
        pointerEvents: 'none',
      }}>

        {/* Badge */}
        <motion.div
          variants={textVariants}
          initial="hidden"
          animate={loaded ? "show" : "hidden"}
          transition={{ delay: 0.2 }}
          style={{ marginBottom: 24 }}
        >
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '7px 18px',
            border: '1px solid rgba(200,160,80,0.5)',
            borderRadius: 100,
            fontFamily: 'system-ui, sans-serif',
            fontSize: 11,
            fontWeight: 500,
            color: '#C8A850',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            backdropFilter: 'blur(8px)',
            background: 'rgba(0,0,0,0.2)',
          }}>
            ☕ Welcome to
          </span>
        </motion.div>

        {/* Main cafe name */}
        <motion.h1
          variants={textVariants}
          initial="hidden"
          animate={loaded ? "show" : "hidden"}
          transition={{ delay: 0.35 }}
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontWeight: 700,
            fontSize: 'clamp(52px, 8vw, 110px)',
            lineHeight: 1.0,
            letterSpacing: '-2px',
            color: '#F5EDD8',
            margin: '0 0 12px',
            textShadow: '0 4px 40px rgba(0,0,0,0.6)',
          }}
        >
          Cafeprosa
        </motion.h1>

        {/* Decorative line */}
        <motion.div
          variants={lineVariants}
          initial="hidden"
          animate={loaded ? "show" : "hidden"}
          style={{
            width: 90,
            height: 1,
            background: 'linear-gradient(90deg, transparent, #C8A850, transparent)',
            margin: '16px auto',
          }}
        />

        {/* Tagline */}
        <motion.p
          variants={textVariants}
          initial="hidden"
          animate={loaded ? "show" : "hidden"}
          transition={{ delay: 0.55 }}
          style={{
            fontFamily: 'system-ui, sans-serif',
            fontSize: 'clamp(14px, 2vw, 18px)',
            fontWeight: 300,
            color: 'rgba(245,237,216,0.7)',
            letterSpacing: '0.04em',
            maxWidth: 480,
            lineHeight: 1.7,
            margin: '0 0 48px',
          }}
        >
          Where every cup tells a story. Crafted with passion,<br />
          served with warmth.
        </motion.p>

        {/* CTA buttons */}
        <motion.div
          variants={textVariants}
          initial="hidden"
          animate={loaded ? "show" : "hidden"}
          transition={{ delay: 0.7 }}
          style={{ display: 'flex', gap: 14, pointerEvents: 'all' }}
        >
          <button
            onClick={onEnter}
            style={{
              padding: '14px 36px',
              background: '#C8882A',
              color: '#FFF8F0',
              border: 'none',
              borderRadius: 100,
              fontFamily: 'system-ui, sans-serif',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              letterSpacing: '0.04em',
              boxShadow: '0 4px 24px rgba(200,136,42,0.4)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={e => { e.target.style.transform = 'scale(1.04)'; e.target.style.boxShadow = '0 6px 32px rgba(200,136,42,0.6)' }}
            onMouseLeave={e => { e.target.style.transform = 'scale(1)';    e.target.style.boxShadow = '0 4px 24px rgba(200,136,42,0.4)' }}
          >
            Explore Menu
          </button>
          <button
            style={{
              padding: '14px 36px',
              background: 'transparent',
              color: '#F5EDD8',
              border: '1px solid rgba(245,237,216,0.35)',
              borderRadius: 100,
              fontFamily: 'system-ui, sans-serif',
              fontSize: 13,
              fontWeight: 400,
              cursor: 'pointer',
              letterSpacing: '0.04em',
              backdropFilter: 'blur(8px)',
              transition: 'border-color 0.2s, background 0.2s',
            }}
            onMouseEnter={e => { e.target.style.borderColor = 'rgba(245,237,216,0.7)'; e.target.style.background = 'rgba(245,237,216,0.08)' }}
            onMouseLeave={e => { e.target.style.borderColor = 'rgba(245,237,216,0.35)'; e.target.style.background = 'transparent' }}
          >
            Reserve a Table
          </button>
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: loaded ? 0.6 : 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        style={{
          position: 'absolute',
          bottom: 36,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        <span style={{
          fontFamily: 'system-ui, sans-serif',
          fontSize: 10,
          letterSpacing: '0.15em',
          color: 'rgba(245,237,216,0.6)',
          textTransform: 'uppercase',
        }}>
          Scroll to explore
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: 1,
            height: 28,
            background: 'linear-gradient(to bottom, rgba(200,168,80,0.8), transparent)',
          }}
        />
      </motion.div>
    </div>
  )
}
