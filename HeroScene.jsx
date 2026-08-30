import { useRef, useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// ── Floating dust particles for warmth ───────────────────────────────────────
function WarmDust() {
  const ref   = useRef()
  const count = 120
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i*3]   = (Math.random() - 0.5) * 14
      arr[i*3+1] = (Math.random() - 0.5) * 8
      arr[i*3+2] = (Math.random() - 0.5) * 10 - 2
    }
    return arr
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.015
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.1) * 0.05
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={positions.length / 3} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.022} color="#D4A870" transparent opacity={0.3} sizeAttenuation depthWrite={false} />
    </points>
  )
}

// ── Cinematic slow camera pan ─────────────────────────────────────────────────
function CinematicCamera() {
  const { camera } = useThree()
  const timeRef    = useRef(0)

  useEffect(() => {
    camera.position.set(0, 1.5, 8)
    camera.lookAt(0, 0.5, 0)
  }, [camera])

  useFrame((state, delta) => {
    timeRef.current += delta * 0.12

    // Slow cinematic orbit
    const t = timeRef.current
    camera.position.x = Math.sin(t) * 5.5
    camera.position.z = Math.cos(t) * 5.5 + 2
    camera.position.y = 1.8 + Math.sin(t * 0.5) * 0.4

    camera.lookAt(0, 0.3, 0)
  })

  return null
}

// ── Main hero scene ───────────────────────────────────────────────────────────
export default function HeroScene() {
  const groupRef  = useRef()
  const { scene } = useGLTF('/coffeeshop.glb')
  const cloned    = useMemo(() => scene.clone(), [scene])

  // Fade in on mount
  useEffect(() => {
    if (!groupRef.current) return
    groupRef.current.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach(m => { m.transparent = true; m.opacity = 0 })
      }
    })
    let opacity = 0
    const interval = setInterval(() => {
      opacity += 0.012
      if (!groupRef.current) return
      groupRef.current.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
          mats.forEach(m => { m.opacity = Math.min(opacity, 1) })
        }
      })
      if (opacity >= 1) clearInterval(interval)
    }, 16)
    return () => clearInterval(interval)
  }, [cloned])

  return (
    <>
      <CinematicCamera />

      {/* Warm ambient lighting */}
      <ambientLight intensity={0.6} color="#FFF3E0" />
      <directionalLight position={[5, 10, 5]}  intensity={1.2} color="#FFF8F0" castShadow />
      <pointLight      position={[-3, 4, 2]}   intensity={0.9} color="#FFB347" distance={12} />
      <pointLight      position={[3,  2, -2]}  intensity={0.5} color="#FFD080" distance={10} />
      <pointLight      position={[0,  6, 0]}   intensity={0.4} color="#FFFFFF"  distance={15} />

      <WarmDust />

      {/* Coffee shop model */}
      <group ref={groupRef} position={[0.7, -0.2, 0]} scale={0.005}>
        <primitive object={cloned} />
      </group>
    </>
  )
}

useGLTF.preload('/coffeeshop.glb')
