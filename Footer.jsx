import { motion } from 'framer-motion'

const footerLinks = {
  'Explore': [
    { label: 'Our Story',       href: '#' },
    { label: 'The Menu',        href: '#' },
    { label: 'Seasonal Specials', href: '#' },
    { label: 'Private Dining',  href: '#' },
    { label: 'Gift Cards',      href: '#' },
  ],
  'Visit Us': [
    { label: 'Reservations',    href: '#' },
    { label: 'Opening Hours',   href: '#' },
    { label: 'Find Us',         href: '#' },
    { label: 'Parking',         href: '#' },
    { label: 'Accessibility',   href: '#' },
  ],
  'Connect': [
    { label: 'Instagram',       href: 'https://instagram.com' },
    { label: 'Facebook',        href: 'https://facebook.com'  },
    { label: 'TripAdvisor',     href: 'https://tripadvisor.com' },
    { label: 'Google Reviews',  href: '#' },
    { label: 'Press Enquiries', href: 'mailto:press@cafeprosa.com' },
  ],
}

const hours = [
  { day: 'Monday – Friday',   time: '7:00 am – 11:00 pm' },
  { day: 'Saturday',          time: '8:00 am – 12:00 am' },
  { day: 'Sunday',            time: '9:00 am – 10:00 pm' },
]

export default function Footer() {
  return (
    <footer
      id="cafeprosa-footer"
      style={{
        background: '#2C1A0E',
        color: '#F5F0E8',
        fontFamily: 'system-ui, sans-serif',
        position: 'relative',
        zIndex: 10,
      }}
    >
      {/* Top decorative border */}
        <div style={{
          height: 3,
          background: 'linear-gradient(90deg, #C4A06A 0%, #8B5E3C 50%, #C4A06A 100%)',
        }} />

      {/* Main footer content */}
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '72px 48px 48px',
      }}>
        {/* Top row — brand + newsletter */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 40,
          marginBottom: 64,
          paddingBottom: 48,
          borderBottom: '1px solid rgba(196,160,106,0.12)',
        }}>
          {/* Brand */}
          <div style={{ maxWidth: 340 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%',
                background: '#C4A06A',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18,
              }}>☕</div>
              <span style={{
                fontFamily: '"Playfair Display", Georgia, serif',
                fontSize: 24, fontWeight: 700, color: '#F5F0E8',
                letterSpacing: '-0.5px',
              }}>Cafeprosa</span>
            </div>
            <p style={{
              fontSize: 14, lineHeight: 1.8,
              color: 'rgba(245,240,232,0.55)',
              margin: '0 0 20px',
            }}>
              Where every cup tells a story. Crafted with passion, served with warmth — a corner of the city that feels like home.
            </p>
            {/* Social icons */}
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { icon: '📸', label: 'Instagram', href: 'https://instagram.com' },
                { icon: '👥', label: 'Facebook',  href: 'https://facebook.com'  },
                { icon: '🐦', label: 'Twitter',   href: 'https://twitter.com'   },
                { icon: '▶️',  label: 'YouTube',   href: 'https://youtube.com'   },
              ].map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  title={s.label}
                  style={{
                    width: 38, height: 38, borderRadius: '50%',
                    border: '1px solid rgba(196,160,106,0.2)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 16, textDecoration: 'none',
                    transition: 'border-color 0.2s, background 0.2s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor='#C4A06A'; e.currentTarget.style.background='rgba(196,160,106,0.12)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(196,160,106,0.2)'; e.currentTarget.style.background='transparent' }}
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div style={{ maxWidth: 360, width: '100%' }}>
            <div style={{
              fontSize: 11, fontWeight: 600, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: '#C4A06A', marginBottom: 10,
            }}>Stay in the loop</div>
            <h3 style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: 22, fontWeight: 700, color: '#F5F0E8',
              margin: '0 0 10px', letterSpacing: '-0.3px',
            }}>Get the weekly specials</h3>
            <p style={{
              fontSize: 13, color: 'rgba(245,240,232,0.5)',
              margin: '0 0 18px', lineHeight: 1.6,
            }}>New menus, seasonal offerings, and exclusive events — straight to your inbox.</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="email"
                placeholder="your@email.com"
                style={{
                  flex: 1, padding: '11px 16px',
                  borderRadius: 100, border: '1px solid rgba(196,160,106,0.2)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#F5F0E8', fontSize: 13,
                  fontFamily: 'system-ui, sans-serif',
                  outline: 'none',
                }}
                onFocus={e  => e.target.style.borderColor='#C4A06A'}
                onBlur={e   => e.target.style.borderColor='rgba(196,160,106,0.2)'}
              />
              <button
                onClick={() => alert('Thanks for subscribing!')}
                style={{
                  padding: '11px 20px',
                  background: '#C4A06A', color: '#2C1A0E',
                  border: 'none', borderRadius: 100,
                  fontFamily: 'system-ui, sans-serif',
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'background 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.background='#D4B07A'}
                onMouseLeave={e => e.currentTarget.style.background='#C4A06A'}
              >
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Middle row — links + hours + contact */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 40,
          marginBottom: 56,
          paddingBottom: 48,
          borderBottom: '1px solid rgba(196,160,106,0.12)',
        }}>
          {/* Link columns */}
          {Object.entries(footerLinks).map(([col, links]) => (
            <div key={col}>
              <div style={{
                fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
                textTransform: 'uppercase', color: '#C4A06A', marginBottom: 18,
              }}>{col}</div>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 11 }}>
                {links.map(link => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target={link.href.startsWith('http') ? '_blank' : undefined}
                      rel="noreferrer"
                      style={{
                        fontSize: 14, color: 'rgba(245,240,232,0.55)',
                        textDecoration: 'none',
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => e.target.style.color='#F5F0E8'}
                      onMouseLeave={e => e.target.style.color='rgba(245,240,232,0.55)'}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Opening hours */}
          <div>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: '#C4A06A', marginBottom: 18,
            }}>Hours</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {hours.map(h => (
                <div key={h.day}>
                  <div style={{ fontSize: 12, color: 'rgba(245,240,232,0.4)', marginBottom: 2 }}>{h.day}</div>
                  <div style={{ fontSize: 14, color: '#F5F0E8', fontWeight: 500 }}>{h.time}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
              textTransform: 'uppercase', color: '#C4A06A', marginBottom: 18,
            }}>Contact</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: '📍', label: '14 Bloom Street, F-7 Markaz\nIslamabad, Pakistan' },
                { icon: '📞', label: '+92 51 234 5678' },
                { icon: '✉️', label: 'hello@cafeprosa.com' },
                { icon: '💬', label: '+92 300 111 2233 (WhatsApp)' },
              ].map(c => (
                <div key={c.icon} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 15, marginTop: 1 }}>{c.icon}</span>
                  <span style={{
                    fontSize: 13, color: 'rgba(245,240,232,0.6)',
                    lineHeight: 1.6, whiteSpace: 'pre-line',
                  }}>{c.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Awards / trust badges */}
        <div style={{
          display: 'flex',
          gap: 24,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 48,
          paddingBottom: 40,
          borderBottom: '1px solid rgba(196,160,106,0.12)',
        }}>
          {[
            { icon: '⭐', text: '4.9 / 5',          sub: 'Google Reviews' },
            { icon: '🏆', text: 'Best Cafe 2024',    sub: 'City Food Awards' },
            { icon: '🌿', text: 'Sustainably Sourced', sub: 'Certified Organic' },
            { icon: '👨‍🍳', text: 'Chef Curated',       sub: 'In-House Menu' },
          ].map(badge => (
            <div
              key={badge.text}
              style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '12px 20px',
                border: '1px solid rgba(196,160,106,0.15)',
                borderRadius: 12,
                minWidth: 160,
              }}
            >
              <span style={{ fontSize: 22 }}>{badge.icon}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#F5F0E8' }}>{badge.text}</div>
                <div style={{ fontSize: 11, color: 'rgba(245,240,232,0.4)' }}>{badge.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
        }}>
          <p style={{
            fontSize: 12, color: 'rgba(245,240,232,0.35)', margin: 0,
          }}>
            © {new Date().getFullYear()} Cafeprosa. All rights reserved.
          </p>
          <div style={{ display: 'flex', gap: 24 }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(item => (
              <a
                key={item}
                href="#"
                style={{
                  fontSize: 12, color: 'rgba(245,240,232,0.35)',
                  textDecoration: 'none', transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.target.style.color='rgba(245,240,232,0.7)'}
                onMouseLeave={e => e.target.style.color='rgba(245,240,232,0.35)'}
              >
                {item}
              </a>
            ))}
          </div>
          <p style={{ fontSize: 12, color: 'rgba(245,240,232,0.25)', margin: 0 }}>
            Designed with ♥ in Islamabad
          </p>
        </div>
      </div>
    </footer>
  )
}
