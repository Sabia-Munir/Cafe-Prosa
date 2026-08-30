import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function SteamParticles({ position = [0, 0, 0], count = 60, color = '#C8D8C0' }) {
  const pointsRef = useRef()

  const { positions, velocities, lifetimes, phases } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)
    const lifetimes = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 0.3
      positions[i * 3 + 1] = Math.random() * 1.5
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.3
      velocities[i * 3] = (Math.random() - 0.5) * 0.002
      velocities[i * 3 + 1] = 0.004 + Math.random() * 0.006
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.002
      lifetimes[i] = Math.random()
      phases[i] = Math.random() * Math.PI * 2
    }
    return { positions, velocities, lifetimes, phases }
  }, [count])

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions.slice(), 3))
    return geo
  }, [positions])

  const material = useMemo(() => new THREE.PointsMaterial({
    color: new THREE.Color(color),
    size: 0.04,
    transparent: true,
    opacity: 0.4,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }), [color])

  useFrame((state) => {
    if (!pointsRef.current) return
    const pos = pointsRef.current.geometry.attributes.position
    const t = state.clock.elapsedTime

    for (let i = 0; i < count; i++) {
      lifetimes[i] += 0.005
      if (lifetimes[i] > 1) {
        lifetimes[i] = 0
        pos.setX(i, (Math.random() - 0.5) * 0.3)
        pos.setY(i, 0)
        pos.setZ(i, (Math.random() - 0.5) * 0.3)
      } else {
        const drift = Math.sin(t * 0.8 + phases[i]) * 0.003
        pos.setX(i, pos.getX(i) + velocities[i * 3] + drift)
        pos.setY(i, pos.getY(i) + velocities[i * 3 + 1])
        pos.setZ(i, pos.getZ(i) + velocities[i * 3 + 2])
      }
    }
    pos.needsUpdate = true

    // Fade based on lifetime average
    material.opacity = 0.35 + Math.sin(t * 0.5) * 0.1
  })

  return (
    <points ref={pointsRef} position={position} geometry={geometry} material={material} />
  )
}
