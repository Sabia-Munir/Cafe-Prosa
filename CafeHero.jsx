import { useRef, useEffect, useState, Suspense } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Environment } from '@react-three/drei'
import * as THREE from 'three'

// ── Camera waypoints ──────────────────────────────────────────────────────────
// GLB is Z-up. We rotate it -90° on X in Three.js so Z→Y, Y→-Z.
// Waypoints are therefore in Three.js world space (Y-up).
//
// Mapped from GLB object centers:
//   Sign (Letreiro):    GLB [-3.28, -2.91, 4.62] → Three [-3.28, 4.62,  2.91]
//   Bar counter:        GLB [-3.07,  2.19, 0.65]  → Three [-3.07, 0.65, -2.19]
//   Bar stools:         GLB [ 0.12,  0.91, 0.47]  → Three [ 0.12, 0.47, -0.91]
//   Tables:             GLB [-3.18, -4.54, 0.72]  → Three [-3.18, 0.72,  4.54]
//   Plants left wall:   GLB [-8.35,  6.75, 0.34]  → Three [-8.35, 0.34, -6.75]
//
const WAYPOINTS = [
  // [0] Outside looking at sign — pull back on Z, elevated
  { pos: new THREE.Vector3(-3.0,  5.5, 16), lookAt: new THREE.Vector3(-3.0, 4.2,  2.5) },
  // [1] Push through entrance
  { pos: new THREE.Vector3(-3.0,  3.0,  6), lookAt: new THREE.Vector3(-3.0, 1.5, -1.0) },
  // [2] Inside — sweep right showing bar stools & counter
  { pos: new THREE.Vector3( 4.0,  2.8,  1), lookAt: new THREE.Vector3(-2.0, 1.0, -2.0) },
  // [3] Glide along bar counter from left
  { pos: new THREE.Vector3(-7.0,  2.4, -1), lookAt: new THREE.Vector3(-3.0, 0.8, -2.2) },
  // [4] Arc toward dining tables
  { pos: new THREE.Vector3(-5.0,  2.6,  6), lookAt: new THREE.Vector3(-3.0, 0.7,  4.5) },
  // [5] Final: settled facing bar, warm and welcoming
  { pos: new THREE.Vector3(-1.5,  2.0,  3), lookAt: new THREE.Vector3(-3.0, 0.9, -2.0) },
]

const TOTAL_DURATION = 9.0   // seconds
const SETTLE_AT      = 0.86  // fraction where motion stops and breathing begins

// ── Café GLB ──────────────────────────────────────────────────────────────────
function CafeModel() {
  const { scene } = useGLTF('/super_optmized_low_poly_coffee_shop_-_cafeprosa.glb')

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj.isMesh) {
        obj.castShadow    = true
        obj.receiveShadow = true
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach(m => { m.envMapIntensity = 0.6 })
        }
      }
    })
  }, [scene])

  // GLB is Z-up → rotate -90° on X to make it Y-up in Three.js
  return <primitive object={scene} rotation={[-Math.PI / 2, 0, 0]} />
}

// ── Flythrough camera ─────────────────────────────────────────────────────────
function FlythroughCamera({ playing, onComplete }) {
  const { camera } = useThree()
  const elapsed    = useRef(0)
  const doneRef    = useRef(false)
  const lookAtRef  = useRef(new THREE.Vector3())

  useEffect(() => {
    camera.position.copy(WAYPOINTS[0].pos)
    lookAtRef.current.copy(WAYPOINTS[0].lookAt)
    camera.lookAt(lookAtRef.current)
    camera.fov = 60
    camera.updateProjectionMatrix()
  }, [camera])

  useFrame((_, delta) => {
    if (!playing) return
    elapsed.current += delta
    const raw = Math.min(elapsed.current / TOTAL_DURATION, 1)

    // Cubic ease-in-out
    const ease = t => t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2

    let targetPos, targetLook

    if (raw < SETTLE_AT) {
      const segCount = WAYPOINTS.length - 2       // 4 travel segments (indices 0→4)
      const segT     = (raw / SETTLE_AT) * segCount
      const si       = Math.min(Math.floor(segT), segCount - 1)
      const sf       = ease(segT - si)
      targetPos  = new THREE.Vector3().lerpVectors(WAYPOINTS[si].pos,    WAYPOINTS[si+1].pos,    sf)
      targetLook = new THREE.Vector3().lerpVectors(WAYPOINTS[si].lookAt, WAYPOINTS[si+1].lookAt, sf)
    } else {
      // Settled — gentle breathing motion at final waypoint
      const final = WAYPOINTS[WAYPOINTS.length - 1]
      const t     = elapsed.current
      targetPos  = final.pos.clone().add(new THREE.Vector3(
        Math.sin(t * 0.22) * 0.06,
        Math.sin(t * 0.18) * 0.04,
        Math.cos(t * 0.15) * 0.05,
      ))
      targetLook = final.lookAt.clone()

      if (!doneRef.current && raw >= 1) {
        doneRef.current = true
        onComplete?.()
      }
    }

    // Smooth lag so camera glides not snaps
    camera.position.lerp(targetPos, 0.045)
    lookAtRef.current.lerp(targetLook, 0.045)
    camera.lookAt(lookAtRef.current)
  })

  return null
}

// ── Floating dust motes in café air ──────────────────────────────────────────
function DustMotes() {
  const ref   = useRef()
  const count = 120
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i*3]   = (Math.random() - 0.5) * 18
    positions[i*3+1] = Math.random() * 4.5
    positions[i*3+2] = (Math.random() - 0.5) * 18
  }

  useFrame((state) => {
    if (!ref.current) return
    const pos = ref.current.geometry.attributes.position
    const t   = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      pos.setY(i, pos.getY(i) + 0.0008)
      if (pos.getY(i) > 4.5) pos.setY(i, 0)
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.1 + i) * 0.0005)
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.022} color="#D4B896"
        transparent opacity={0.28}
        sizeAttenuation depthWrite={false}
      />
    </points>
  )
}

// ── Inner Three.js scene ──────────────────────────────────────────────────────
function Scene({ playing, onComplete }) {
  return (
    <>
      <FlythroughCamera playing={playing} onComplete={onComplete} />

      <ambientLight intensity={0.5} color="#FFF3E0" />
      <directionalLight position={[4, 8, -2]} intensity={1.0} color="#FFE8C8" castShadow shadow-mapSize={[1024,1024]} />
      {/* Warm pendant-light feel over tables & bar */}
      <pointLight position={[-3,  3.5,  4]} intensity={1.8} color="#FFB347" distance={12} decay={2} />
      <pointLight position={[ 2,  3.2,  2]} intensity={1.2} color="#FFC87A" distance={10} decay={2} />
      <pointLight position={[-7,  3.0,  1]} intensity={0.9} color="#FFD090" distance={8}  decay={2} />
      {/* Cool daylight from window side */}
      <pointLight position={[ 6,  4.0, -4]} intensity={0.6} color="#C8D8FF" distance={14} decay={2} />

      <Environment preset="apartment" />
      <DustMotes />

      <Suspense fallback={null}>
        <CafeModel />
      </Suspense>
    </>
  )
}

// ── Overlay text ──────────────────────────────────────────────────────────────
function HeroOverlay({ visible, onEnter }) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      justifyContent: 'flex-end',
      padding: '0 6vw 8vh',
      pointerEvents: 'none',
      zIndex: 10,
    }}>
      {/* Brand tag */}
      <div style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateY(0)' : 'translateY(18px)',
        transition: 'opacity 0.9s ease 0.1s, transform 0.9s ease 0.1s',
        display: 'inline-flex', alignItems: 'center', gap: 8,
        marginBottom: 20, width: 'fit-content',
      }}>
        <span style={{
          width: 8, height: 8, borderRadius: '50%',
          background: '#C8860A', display: 'inline-block',
        }} />
        <span style={{
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: 11, fontWeight: 600,
          letterSpacing: '0.18em', color: '#C8860A',
          textTransform: 'uppercase',
        }}>
          Artisan Coffee Bar
        </span>
      </div>

      {/* Headline */}
      <h1 style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 1s ease 0.35s, transform 1s ease 0.35s',
        margin: 0,
        fontFamily: '"Playfair Display", "Georgia", serif',
        fontSize: 'clamp(42px, 6.5vw, 88px)',
        fontWeight: 700, lineHeight: 1.05,
        color: '#FAF5EE',
        textShadow: '0 2px 40px rgba(0,0,0,0.5)',
        maxWidth: 560,
      }}>
        Where Every<br />Cup Has a Story
      </h1>

      {/* Sub + CTAs */}
      <div style={{
        opacity:    visible ? 1 : 0,
        transform:  visible ? 'translateY(0)' : 'translateY(20px)',
        transition: 'opacity 0.9s ease 0.65s, transform 0.9s ease 0.65s',
        marginTop: 28,
        display: 'flex', alignItems: 'center', gap: 24,
        flexWrap: 'wrap',
        pointerEvents: visible ? 'auto' : 'none',
      }}>
        <p style={{
          margin: 0,
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: 'clamp(13px, 1.4vw, 16px)',
          color: 'rgba(250,245,238,0.75)',
          maxWidth: 300, lineHeight: 1.6,
        }}>
          Single-origin beans, micro-roasted in-house.<br />
          Steam rising from every cup.
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            style={{
              padding: '14px 32px',
              background: '#C8860A', color: '#fff',
              border: 'none', borderRadius: 50,
              fontFamily: '"Inter", system-ui, sans-serif',
              fontSize: 14, fontWeight: 600,
              letterSpacing: '0.04em', cursor: 'pointer',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#A86E08'}
            onMouseLeave={e => e.currentTarget.style.background = '#C8860A'}
          >
            Reserve a table
          </button>
          {/* Enter site button — triggers phase transition */}
          <button
            onClick={onEnter}
            style={{
              padding: '14px 28px',
              background: 'rgba(250,245,238,0.12)',
              color: '#FAF5EE',
              border: '1px solid rgba(250,245,238,0.35)',
              borderRadius: 50,
              fontFamily: '"Inter", system-ui, sans-serif',
              fontSize: 14, fontWeight: 500,
              cursor: 'pointer',
              backdropFilter: 'blur(8px)',
              pointerEvents: 'auto',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(250,245,238,0.22)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(250,245,238,0.12)'}
          >
            Explore menu →
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function CafeHero({ onComplete }) {
  const [playing,     setPlaying]     = useState(false)
  const [fadeOpacity, setFadeOpacity] = useState(1)
  const [uiVisible,   setUiVisible]   = useState(false)

  // Short black hold → fade in → start flythrough
  useEffect(() => {
    const t = setTimeout(() => {
      setPlaying(true)
      setFadeOpacity(0)
    }, 500)
    return () => clearTimeout(t)
  }, [])

  // Called when camera settles at final waypoint
  const handleCameraSettled = () => setUiVisible(true)

  // "Explore menu →" button OR auto-called by AppCore after flythrough
  const handleEnter = () => {
    setFadeOpacity(1)
    setTimeout(() => onComplete?.(), 800)   // wait for fade-to-black then switch
  }

  return (
    <div style={{
      position: 'relative', width: '100vw', height: '100vh',
      overflow: 'hidden', background: '#0A0604',
    }}>
      <Canvas
        shadows
        camera={{ fov: 60, near: 0.1, far: 200 }}
        gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 }}
        style={{ position: 'absolute', inset: 0 }}
      >
        <Scene playing={playing} onComplete={handleCameraSettled} />
      </Canvas>

      {/* Cinematic black fade (open + close) */}
      <div style={{
        position: 'absolute', inset: 0,
        background: '#0A0604',
        opacity: fadeOpacity,
        transition: 'opacity 1.2s ease',
        pointerEvents: 'none',
        zIndex: 5,
      }} />

      <HeroOverlay visible={uiVisible} onEnter={handleEnter} />

      {/* Vignette */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,0.55) 100%)',
        pointerEvents: 'none', zIndex: 6,
      }} />

      {/* Bottom gradient to ground text */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        height: '45%',
        background: 'linear-gradient(to top, rgba(10,6,4,0.75) 0%, transparent 100%)',
        pointerEvents: 'none', zIndex: 7,
      }} />

      {/* Skip button — top right, always visible during flythrough */}
      {!uiVisible && (
        <button
          onClick={handleEnter}
          style={{
            position: 'absolute', top: 28, right: 32,
            zIndex: 20,
            padding: '8px 20px',
            background: 'rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.6)',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 50,
            fontFamily: 'system-ui, sans-serif',
            fontSize: 12, fontWeight: 500,
            cursor: 'pointer',
            backdropFilter: 'blur(8px)',
            letterSpacing: '0.06em',
          }}
        >
          SKIP →
        </button>
      )}
    </div>
  )
}

useGLTF.preload('/super_optmized_low_poly_coffee_shop_-_cafeprosa.glb')
