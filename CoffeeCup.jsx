import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// ── Steam particles ───────────────────────────────────────────────────────────
function SteamParticles({ position = [0, 0, 0], count = 55 }) {
  const ref = useRef()

  const { positions, velocities, lifetimes, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    const lt  = new Float32Array(count)
    const ph  = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i*3]   = (Math.random() - 0.5) * 0.35
      pos[i*3+1] = Math.random() * 1.4
      pos[i*3+2] = (Math.random() - 0.5) * 0.35
      vel[i*3]   = (Math.random() - 0.5) * 0.0018
      vel[i*3+1] = 0.005 + Math.random() * 0.006
      vel[i*3+2] = (Math.random() - 0.5) * 0.0018
      lt[i]      = Math.random()
      ph[i]      = Math.random() * Math.PI * 2
    }
    return { positions: pos, velocities: vel, lifetimes: lt, phases: ph }
  }, [count])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    return geo
  }, [positions])

  const material = useMemo(() => new THREE.PointsMaterial({
    color: new THREE.Color('#F0E8DA'),
    size: 0.042,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [])

  useFrame((state) => {
    if (!ref.current) return
    const pos = ref.current.geometry.attributes.position
    const t   = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      lifetimes[i] += 0.004
      if (lifetimes[i] > 1) {
        lifetimes[i] = 0
        pos.setXYZ(i, (Math.random()-0.5)*0.35, 0, (Math.random()-0.5)*0.35)
      } else {
        const drift = Math.sin(t * 0.8 + phases[i]) * 0.0025
        pos.setX(i, pos.getX(i) + velocities[i*3]   + drift)
        pos.setY(i, pos.getY(i) + velocities[i*3+1])
        pos.setZ(i, pos.getZ(i) + velocities[i*3+2])
      }
    }
    pos.needsUpdate  = true
    material.opacity = 0.38 + Math.sin(t * 0.45) * 0.14
  })

  return <points ref={ref} position={position} geometry={geometry} material={material} />
}

// ── Single coffee model ───────────────────────────────────────────────────────
// Strategy: wrap the GLB in an OUTER group that applies the "lay flat on table"
// tilt, and an INNER group that spins on Y. This way the spin axis is always
// the cup's own vertical axis — so it looks like it's sitting on a table and
// rotating in place, with the opening always facing the camera.
function CoffeeModel({ glbPath, scale, position, tiltX, steamOffset, visible, onFadedOut }) {
  const outerRef       = useRef()   // handles position, tilt, float
  const innerRef       = useRef()   // handles Y spin only
  const opacityRef     = useRef(0)
  const fadedOutCalled = useRef(false)
  const { scene }      = useGLTF(glbPath)
  const cloned         = useMemo(() => scene.clone(), [scene])

  useEffect(() => {
    if (!outerRef.current) return
    if (visible) {
      outerRef.current.position.set(position[0], position[1], position[2])
      opacityRef.current     = 0
      fadedOutCalled.current = false
    } else {
      outerRef.current.position.set(999, position[1], position[2])
      opacityRef.current = 0
    }
  }, [visible, position])

  useFrame((state) => {
    if (!outerRef.current || !innerRef.current) return
    const t = state.clock.elapsedTime

    if (visible) {
      opacityRef.current += (1 - opacityRef.current) * 0.028

      // Gentle float bob on the outer group
      outerRef.current.position.y = position[1] + Math.sin(t * 0.65) * 0.055

      // Tilt is fixed on outer — cup mouth tilted toward camera like it's
      // sitting on a slightly angled table facing you
      outerRef.current.rotation.x = tiltX

      // Inner group spins around the cup's own up-axis
      innerRef.current.rotation.y = t * 0.38
    }

    if (!visible && !fadedOutCalled.current) {
      fadedOutCalled.current = true
      onFadedOut?.()
    }

    // Apply fade opacity to all meshes
    outerRef.current.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach(m => { m.transparent = true; m.opacity = opacityRef.current })
      }
    })
  })

  return (
    // Outer: position + tilt + float
    <group ref={outerRef} position={[999, position[1], position[2]]} scale={scale}>
      {/* Inner: Y spin only */}
      <group ref={innerRef}>
        <primitive object={cloned} />
        <SteamParticles position={steamOffset} count={55} />
      </group>
    </group>
  )
}

// ── Coffee data ───────────────────────────────────────────────────────────────
//
//  coffee2 (black ceramic mug):
//    Bounding box: X[-1, 1], Y[-0.428, 0.428], Z[-1, 1]
//    Height (Y) is only 0.856 units — it's LYING ON ITS SIDE in the GLB
//    (wider than tall). So the cup opening already faces sideways.
//    tiltX: -0.38 (~22°) tips it so the rim faces slightly up toward camera.
//    Scale 1.6 makes it nicely large on screen.
//
//  coffee3 (cappuccino + saucer, 16 meshes):
//    Cup mesh bounding: ~0.1 units, plate: ~0.16 units — tiny model.
//    Scale 85 brings cup to ~0.85 world units height (similar to coffee2).
//    No baked rotation; cup is upright, so tiltX: -0.32 gives a natural
//    "looking down at a cup on the table" angle without over-tilting.
//    The Y axis IS the cup's vertical so inner spin works perfectly.
//
const COFFEES = [
  {
    glbPath:     '/coffee2.glb',
    scale:       22.6,
    position:    [3.2, -0.3, 0],
    tiltX:       0.219,          // 22° forward tilt — see inside black mug
    steamOffset: [0, 0.55, 0],
  },
  {
    glbPath:     '/coffee3.glb',
    scale:       23,
    position:    [2.8, -0.9, 0],
    tiltX:       0.20,          // 18° forward tilt — see cappuccino top
    steamOffset: [0, 0.012, 0],  // local space at this tiny scale
  },
]

const SHOW_DURATION = 5500

// ── Main export ───────────────────────────────────────────────────────────────
export default function CoffeeCup({ scrollProgress = 0 }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [nextIndex,    setNextIndex]    = useState(null)

  useEffect(() => {
    const id = setInterval(() => {
      setNextIndex(prev => prev !== null ? prev : (currentIndex + 1) % COFFEES.length)
      setCurrentIndex(-1)
    }, SHOW_DURATION)
    return () => clearInterval(id)
  }, [currentIndex])

  const handleFadedOut = () => {
    if (nextIndex !== null) {
      setCurrentIndex(nextIndex)
      setNextIndex(null)
    }
  }

  return (
    <group>
      {COFFEES.map((coffee, i) => (
        <CoffeeModel
          key={coffee.glbPath}
          glbPath={coffee.glbPath}
          scale={coffee.scale}
          position={coffee.position}
          tiltX={coffee.tiltX}
          steamOffset={coffee.steamOffset}
          visible={i === currentIndex}
          onFadedOut={i !== currentIndex ? handleFadedOut : undefined}
        />
      ))}
    </group>
  )
}

useGLTF.preload('/coffee2.glb')
useGLTF.preload('/coffee3.glb')
