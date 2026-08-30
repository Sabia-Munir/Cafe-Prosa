import { useRef, useMemo, useState, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function Steam({ position = [0, 0, 0], count = 50 }) {
  const ref = useRef()
  const { positions, velocities, lifetimes, phases } = useMemo(() => {
    const positions  = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const lifetimes  = new Float32Array(count)
    const phases     = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i*3]    = (Math.random() - 0.5) * 0.5
      positions[i*3+1]  = Math.random() * 1.5
      positions[i*3+2]  = (Math.random() - 0.5) * 0.5
      velocities[i*3]   = (Math.random() - 0.5) * 0.003
      velocities[i*3+1] = 0.006 + Math.random() * 0.007
      velocities[i*3+2] = (Math.random() - 0.5) * 0.003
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
    color: new THREE.Color('#E0E8DC'),
    size: 0.055,
    transparent: true,
    opacity: 0.45,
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
        pos.setX(i, (Math.random() - 0.5) * 0.5)
        pos.setY(i, 0)
        pos.setZ(i, (Math.random() - 0.5) * 0.5)
      } else {
        const drift = Math.sin(t * 1.1 + phases[i]) * 0.004
        pos.setX(i, pos.getX(i) + velocities[i*3] + drift)
        pos.setY(i, pos.getY(i) + velocities[i*3+1])
        pos.setZ(i, pos.getZ(i) + velocities[i*3+2])
      }
    }
    pos.needsUpdate = true
    material.opacity = 0.38 + Math.sin(t * 0.5) * 0.1
  })

  return <points ref={ref} position={position} geometry={geometry} material={material} />
}

function PastaBowl({ glbPath, scale, position, visible, steamOffset = [0, 0.8, 0], onFadedOut }) {
  const groupRef       = useRef()
  const opacityRef     = useRef(0)
  const fadedOutCalled = useRef(false)
  const { scene }      = useGLTF(glbPath)
  const cloned         = useMemo(() => scene.clone(), [scene])

  // KEY FIX: when bowl becomes inactive, immediately move it off screen
  // when it becomes active, move it back and reset opacity to 0 for clean fade in
  useEffect(() => {
    if (!groupRef.current) return
    if (visible) {
      // Snap to correct position, start opacity at 0 so it fades IN cleanly
      groupRef.current.position.x = position[0]
      opacityRef.current = 0
      fadedOutCalled.current = false
    } else {
      // Immediately move off screen — no overlap possible
      groupRef.current.position.x = 999
      opacityRef.current = 0
    }
  }, [visible, position])

  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime

    // Only animate opacity when visible
    if (visible) {
      opacityRef.current += (1 - opacityRef.current) * 0.025
    }

    // Notify parent when faded out (for sequential swap)
    if (!visible && !fadedOutCalled.current) {
      fadedOutCalled.current = true
      onFadedOut && onFadedOut()
    }

    // Apply opacity
    groupRef.current.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach(m => {
          m.transparent = true
          m.opacity = opacityRef.current
        })
      }
    })

    // Spin + float (only when visible and in correct position)
    if (visible) {
      groupRef.current.rotation.y = t * 0.45
      groupRef.current.position.y = position[1] + Math.sin(t * 0.7) * 0.07
    }
  })

  return (
    <group ref={groupRef} position={[999, position[1], position[2]]} scale={scale} rotation={[0.45, 0, 0]}>
      <primitive object={cloned} />
      <Steam position={steamOffset} count={50} />
    </group>
  )
}

const BOWLS = [
  { glbPath: '/pasta1.glb', scale: 2.9, position: [2.0, 0.2, 0], steamOffset: [0, 0.9, 0]  },
  { glbPath: '/pasta2.glb', scale: 0.6, position: [2.0, 0.2, 0], steamOffset: [0, 0.85, 0] },
]

const SHOW_DURATION = 5000

export default function PastaScene({ scrollProgress = 0 }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [nextIndex,    setNextIndex]    = useState(null)

  useEffect(() => {
    const id = setInterval(() => {
      setNextIndex(prev => prev !== null ? prev : (currentIndex + 1) % BOWLS.length)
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
      {BOWLS.map((bowl, i) => (
        <PastaBowl
          key={bowl.glbPath}
          glbPath={bowl.glbPath}
          scale={bowl.scale}
          position={bowl.position}
          steamOffset={bowl.steamOffset}
          visible={i === currentIndex}
          onFadedOut={i !== currentIndex ? handleFadedOut : undefined}
        />
      ))}
    </group>
  )
}

useGLTF.preload('/pasta1.glb')
useGLTF.preload('/pasta2.glb')
