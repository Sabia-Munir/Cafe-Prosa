import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const navLinks = [
  { label: 'Our Story',  href: '#story'    },
  { label: 'Menu',       href: '#menu'     },
  { label: 'Reservations', href: '#reserve' },
  { label: 'Contact',    href: '#contact'  },
]

export default function Navbar({ isDark = false, accent = '#C8882A', scrollToSection }) {
  const [menuOpen,   setMenuOpen]   = useState(false)
  const [scrolled,   setScrolled]   = useState(false)
  const [showReserve, setShowReserve] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  const textColor   = isDark ? '#E8F5EC'           : '#2C1A0E'
  const bgColor     = isDark
    ? scrolled ? 'rgba(20,32,22,0.88)' : 'transparent'
    : scrolled ? 'rgba(245,242,238,0.96)' : 'transparent'
  const borderColor = isDark
    ? scrolled ? 'rgba(196,160,106,0.18)' : 'transparent'
    : scrolled ? 'rgba(44,26,14,0.08)'    : 'transparent'

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0,   opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        style={{
          position:   'fixed',
          top: 0, left: 0, right: 0,
          zIndex:     200,
          display:    'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding:    '0 48px',
          height:     68,
          background: bgColor,
          borderBottom: `1px solid ${borderColor}`,
          backdropFilter: scrolled ? 'blur(16px)' : 'none',
          transition: 'background 0.4s ease, border-color 0.4s ease, backdrop-filter 0.4s ease',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
             onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: accent,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16,
          }}>☕</div>
          <span style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            fontSize: 20, fontWeight: 700,
            color: textColor,
            letterSpacing: '-0.5px',
            transition: 'color 0.4s',
          }}>Cafeprosa</span>
        </div>

        {/* Desktop links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}
             className="nav-desktop">
          {navLinks.map(link => (
            <a
              key={link.label}
              href={link.href}
              onClick={e => {
                e.preventDefault()
                if (link.href === '#reserve') setShowReserve(true)
                else if (link.href === '#menu' && scrollToSection) scrollToSection(1)
                else if (link.href === '#contact') {
                  document.getElementById('cafeprosa-footer')?.scrollIntoView({ behavior: 'smooth' })
                }
              }}
              style={{
                fontFamily: 'system-ui, sans-serif',
                fontSize: 13, fontWeight: 500,
                color: textColor,
                textDecoration: 'none',
                letterSpacing: '0.04em',
                opacity: 0.8,
                transition: 'opacity 0.2s, color 0.4s',
              }}
              onMouseEnter={e => { e.target.style.opacity = 1; e.target.style.color = accent }}
              onMouseLeave={e => { e.target.style.opacity = '0.8'; e.target.style.color = textColor }}
            >
              {link.label}
            </a>
          ))}

          <button
            onClick={() => setShowReserve(true)}
            style={{
              padding: '9px 22px',
              background: accent,
              color: '#fff',
              border: 'none', borderRadius: 100,
              fontFamily: 'system-ui, sans-serif',
              fontSize: 12, fontWeight: 600,
              cursor: 'pointer',
              letterSpacing: '0.06em',
              boxShadow: `0 2px 12px ${accent}55`,
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.transform='scale(1.04)' }}
            onMouseLeave={e => { e.currentTarget.style.transform='scale(1)' }}
          >
            Reserve
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(v => !v)}
          style={{
            display: 'none',
            background: 'none', border: 'none',
            cursor: 'pointer', padding: 8,
            color: textColor,
            fontSize: 22,
          }}
          className="nav-hamburger"
          aria-label="Toggle menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </motion.nav>

      {/* Mobile dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            style={{
              position: 'fixed', top: 68, left: 0, right: 0,
              zIndex: 199,
              background: isDark ? 'rgba(26,43,31,0.97)' : 'rgba(245,242,238,0.97)',
              backdropFilter: 'blur(20px)',
              padding: '20px 32px 28px',
              borderBottom: `1px solid ${borderColor}`,
              display: 'flex', flexDirection: 'column', gap: 20,
            }}
          >
            {navLinks.map(link => (
              <a
                key={link.label}
                href={link.href}
                onClick={e => {
                  e.preventDefault()
                  setMenuOpen(false)
                  if (link.href === '#reserve') setShowReserve(true)
                  else if (link.href === '#menu' && scrollToSection) scrollToSection(1)
                  else if (link.href === '#contact') {
                    document.getElementById('cafeprosa-footer')?.scrollIntoView({ behavior: 'smooth' })
                  }
                }}
                style={{
                  fontFamily: 'system-ui, sans-serif',
                  fontSize: 16, fontWeight: 500,
                  color: textColor, textDecoration: 'none',
                }}
              >
                {link.label}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reservation modal */}
      <AnimatePresence>
        {showReserve && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 500,
              background: 'rgba(10,18,12,0.7)',
              backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '24px',
            }}
            onClick={e => { if (e.target === e.currentTarget) setShowReserve(false) }}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1,    opacity: 1, y: 0  }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{
                background: '#F5F2EE',
                borderRadius: 20,
                padding: '44px 48px',
                maxWidth: 480, width: '100%',
                position: 'relative',
                boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
              }}
            >
              <button
                onClick={() => setShowReserve(false)}
                style={{
                  position: 'absolute', top: 18, right: 20,
                  background: 'none', border: 'none',
                  fontSize: 20, cursor: 'pointer', color: '#8B6A4A',
                }}
              >✕</button>

              <div style={{ marginBottom: 8 }}>
                <span style={{
                  fontSize: 11, fontWeight: 600, letterSpacing: '0.12em',
                  textTransform: 'uppercase', color: '#C8882A',
                }}>Cafeprosa</span>
              </div>
              <h2 style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: 28, fontWeight: 700, color: '#2C1A0E',
                margin: '0 0 6px', letterSpacing: '-0.5px',
              }}>Reserve a Table</h2>
              <p style={{
                fontSize: 13, color: 'rgba(44,26,14,0.55)',
                margin: '0 0 28px', lineHeight: 1.6,
              }}>We'll confirm your booking within 2 hours.</p>

              {[
                { label: 'Full Name',          type: 'text',     placeholder: 'Aarav Khan' },
                { label: 'Email Address',      type: 'email',    placeholder: 'aarav@email.com' },
                { label: 'Phone Number',       type: 'tel',      placeholder: '+92 300 0000000' },
                { label: 'Date',               type: 'date',     placeholder: '' },
                { label: 'Time',               type: 'time',     placeholder: '' },
                { label: 'Number of Guests',   type: 'number',   placeholder: '2' },
              ].map(field => (
                <div key={field.label} style={{ marginBottom: 16 }}>
                  <label style={{
                    display: 'block', fontSize: 11, fontWeight: 600,
                    color: '#8B6A4A', letterSpacing: '0.08em',
                    textTransform: 'uppercase', marginBottom: 6,
                  }}>{field.label}</label>
                  <input
                    type={field.type}
                    placeholder={field.placeholder}
                    style={{
                      width: '100%', padding: '11px 14px',
                      borderRadius: 10, border: '1px solid rgba(44,26,14,0.15)',
                      background: '#fff', fontSize: 14, color: '#2C1A0E',
                      outline: 'none', fontFamily: 'system-ui, sans-serif',
                      boxSizing: 'border-box',
                      transition: 'border-color 0.2s',
                    }}
                    onFocus={e => e.target.style.borderColor = '#C8882A'}
                    onBlur={e  => e.target.style.borderColor = 'rgba(44,26,14,0.15)'}
                  />
                </div>
              ))}

              <div style={{ marginBottom: 16 }}>
                <label style={{
                  display: 'block', fontSize: 11, fontWeight: 600,
                  color: '#8B6A4A', letterSpacing: '0.08em',
                  textTransform: 'uppercase', marginBottom: 6,
                }}>Special Requests</label>
                <textarea
                  placeholder="Allergies, occasion, seating preference..."
                  rows={3}
                  style={{
                    width: '100%', padding: '11px 14px',
                    borderRadius: 10, border: '1px solid rgba(44,26,14,0.15)',
                    background: '#fff', fontSize: 14, color: '#2C1A0E',
                    outline: 'none', fontFamily: 'system-ui, sans-serif',
                    resize: 'vertical', boxSizing: 'border-box',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => e.target.style.borderColor = '#C8882A'}
                  onBlur={e  => e.target.style.borderColor = 'rgba(44,26,14,0.15)'}
                />
              </div>

              <button
                onClick={() => {
                  alert('Thank you! Your reservation request has been received. We\'ll confirm within 2 hours.')
                  setShowReserve(false)
                }}
                style={{
                  width: '100%', padding: '14px',
                  background: '#2C1A0E', color: '#F5F2EE',
                  border: 'none', borderRadius: 100,
                  fontFamily: 'system-ui, sans-serif',
                  fontSize: 14, fontWeight: 600, cursor: 'pointer',
                  letterSpacing: '0.04em',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#C8882A'}
                onMouseLeave={e => e.currentTarget.style.background = '#2C1A0E'}
              >
                Confirm Reservation
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
        }
      `}</style>
    </>
  )
}
