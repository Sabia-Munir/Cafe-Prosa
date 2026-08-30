import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// ── Steam / aroma particles ───────────────────────────────────────────────────
function AromaParticles({ position = [0, 0, 0], count = 45 }) {
  const ref = useRef()
  const { positions, velocities, lifetimes, phases } = useMemo(() => {
    const positions  = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const lifetimes  = new Float32Array(count)
    const phases     = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i*3]    = (Math.random() - 0.5) * 0.8
      positions[i*3+1]  = Math.random() * 1.8
      positions[i*3+2]  = (Math.random() - 0.5) * 0.8
      velocities[i*3]   = (Math.random() - 0.5) * 0.002
      velocities[i*3+1] = 0.005 + Math.random() * 0.006
      velocities[i*3+2] = (Math.random() - 0.5) * 0.002
      lifetimes[i]      = Math.random()
      phases[i]         = Math.random() * Math.PI * 2
    }
    return { positions, velocities, lifetimes, phases }
  }, [count])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    return geo
  }, [positions])

  const material = useMemo(() => new THREE.PointsMaterial({
    color: new THREE.Color('#F0E8D8'),
    size: 0.05,
    transparent: true,
    opacity: 0.4,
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
        pos.setX(i, (Math.random() - 0.5) * 0.8)
        pos.setY(i, 0)
        pos.setZ(i, (Math.random() - 0.5) * 0.8)
      } else {
        const drift = Math.sin(t * 0.9 + phases[i]) * 0.003
        pos.setX(i, pos.getX(i) + velocities[i*3] + drift)
        pos.setY(i, pos.getY(i) + velocities[i*3+1])
        pos.setZ(i, pos.getZ(i) + velocities[i*3+2])
      }
    }
    pos.needsUpdate = true
    material.opacity = 0.32 + Math.sin(t * 0.5) * 0.1
  })

  return <points ref={ref} position={position} geometry={geometry} material={material} />
}

// ── Single pizza model ────────────────────────────────────────────────────────
function PizzaModel({ glbPath, scale, position, rotation, visible, aromaOffset, onFadedOut }) {
  const groupRef       = useRef()
  const opacityRef     = useRef(0)
  const fadedOutCalled = useRef(false)
  const { scene }      = useGLTF(glbPath)
  const cloned         = useMemo(() => scene.clone(), [scene])

  useEffect(() => {
    if (!groupRef.current) return
    if (visible) {
      groupRef.current.position.x = position[0]
      groupRef.current.position.z = position[2]
      opacityRef.current = 0
      fadedOutCalled.current = false
    } else {
      groupRef.current.position.x = 999
      opacityRef.current = 0
    }
  }, [visible, position])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    if (visible) {
      opacityRef.current += (1 - opacityRef.current) * 0.025
      groupRef.current.rotation.y = t * 0.4
      groupRef.current.position.y = position[1] + Math.sin(t * 0.65) * 0.07
    }

    if (!visible && !fadedOutCalled.current) {
      fadedOutCalled.current = true
      onFadedOut && onFadedOut()
    }

    groupRef.current.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach(m => {
          m.transparent = true
          m.opacity = opacityRef.current
        })
      }
    })
  })

  return (
    <group
      ref={groupRef}
      position={[999, position[1], position[2]]}
      scale={scale}
      rotation={rotation || [0.35, 0, 0]}
    >
      <primitive object={cloned} />
      <AromaParticles position={aromaOffset || [0, 0.5, 0]} count={45} />
    </group>
  )
}

// ── Pizza data — 4 models ─────────────────────────────────────────────────────
const PIZZAS = [
  {
    glbPath:     '/pizza1.glb',   // pizza_ballerina
    scale:       5.10,
    position:    [2.5, 0.2, 0],
    rotation:    [0.3, 0, 0],
    aromaOffset: [0, 0.6, 0],
  },
  {
    glbPath:     '/pizza2.glb',   // pizza_tray
    scale:       0.7,
    position:    [2.5, 0.2, 0],
    rotation:    [0.3, 0, 0],
    aromaOffset: [0, 0.5, 0],
  },
  {
    glbPath:     '/pizza3.glb',   // broccoli_pizza_scan
    scale:       2.9,
    position:    [2.5, 0.2, 0],
    rotation:    [0.3, 0, 0],
    aromaOffset: [0, 0.5, 0],
  },
  {
    glbPath:     '/pizza4.glb',   // pizza_and_pizza_box
    scale:       4.2,
    position:    [2.5, 0.2, 0],
    rotation:    [0.25, 0, 0],
    aromaOffset: [0, 0.6, 0],
  },
]

// How long each pizza stays visible (ms)
const SHOW_DURATION = 5500

export default function PizzaScene({ scrollProgress = 0 }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [nextIndex,    setNextIndex]    = useState(null)

  useEffect(() => {
    const id = setInterval(() => {
      setNextIndex(prev => prev !== null ? prev : (currentIndex + 1) % PIZZAS.length)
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
      {PIZZAS.map((pizza, i) => (
        <PizzaModel
          key={pizza.glbPath}
          glbPath={pizza.glbPath}
          scale={pizza.scale}
          position={pizza.position}
          rotation={pizza.rotation}
          aromaOffset={pizza.aromaOffset}
          visible={i === currentIndex}
          onFadedOut={i !== currentIndex ? handleFadedOut : undefined}
        />
      ))}
    </group>
  )
}

useGLTF.preload('/pizza1.glb')
useGLTF.preload('/pizza2.glb')
useGLTF.preload('/pizza3.glb')
useGLTF.preload('/pizza4.glb')
