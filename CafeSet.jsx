import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// Material color map — cream base with warm brown accents
// kills the flat white, brings in cafe warmth
const MAT_COLORS = {
  'table':       { color: '#C8A882', roughness: 0.35, metalness: 0.05 }, // warm oak brown
  'chair_1':     { color: '#B8956A', roughness: 0.45, metalness: 0.02 }, // medium brown
  'chair_2':     { color: '#B8956A', roughness: 0.45, metalness: 0.02 }, // same as chair_1
  'menu':        { color: '#8B5E3C', roughness: 0.6,  metalness: 0.0  }, // dark espresso brown
  'plate':       { color: '#EDE0CC', roughness: 0.25, metalness: 0.08 }, // warm cream
  'cup_of_tea':  { color: '#D4B896', roughness: 0.3,  metalness: 0.1  }, // light caramel
  'coffe-tall':  { color: '#C4956A', roughness: 0.3,  metalness: 0.08 }, // caramel coffee
  'ashtray':     { color: '#A8896A', roughness: 0.4,  metalness: 0.15 }, // muted tan
  'candlestick': { color: '#C8A050', roughness: 0.2,  metalness: 0.6  }, // warm brass gold
  'candle':      { color: '#F0E0C0', roughness: 0.8,  metalness: 0.0  }, // cream candle wax
  'flame':       { color: '#E8A030', roughness: 1.0,  metalness: 0.0  }, // amber flame
  'tea_pack':    { color: '#7A5230', roughness: 0.7,  metalness: 0.0  }, // dark brown pack
  'cigarette':   { color: '#D4C4A8', roughness: 0.9,  metalness: 0.0  }, // pale cream
  'Material':    { color: '#C0A080', roughness: 0.4,  metalness: 0.05 }, // default warm tan
}

export default function CafeSet() {
  const groupRef  = useRef()
  const { scene } = useGLTF('/cafe_set.glb')
  const cloned    = useMemo(() => scene.clone(), [scene])

  // Apply warm material colors + fade in
  useEffect(() => {
    if (!groupRef.current) return

    groupRef.current.traverse((obj) => {
      if (!obj.isMesh) return
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach(m => {
        const key = m.name
        const def = MAT_COLORS[key] || MAT_COLORS['Material']

        // Override with warm palette — clone material so we don't mutate shared refs
        m = m.clone()
        m.color        = new THREE.Color(def.color)
        m.roughness    = def.roughness
        m.metalness    = def.metalness
        m.map          = null   // remove original texture so color shows cleanly
        m.transparent  = true
        m.opacity      = 0
        m.needsUpdate  = true

        if (Array.isArray(obj.material)) {
          obj.material = mats.map((mat, i) => {
            const k   = mat.name
            const d   = MAT_COLORS[k] || MAT_COLORS['Material']
            const nm  = mat.clone()
            nm.color      = new THREE.Color(d.color)
            nm.roughness  = d.roughness
            nm.metalness  = d.metalness
            nm.map        = null
            nm.transparent = true
            nm.opacity    = 0
            nm.needsUpdate = true
            return nm
          })
        } else {
          obj.material = m
        }
      })
    })

    // Fade in
    let opacity = 0
    const interval = setInterval(() => {
      opacity = Math.min(opacity + 0.015, 1)
      if (!groupRef.current) return
      groupRef.current.traverse((obj) => {
        if (!obj.isMesh) return
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach(m => { m.opacity = opacity })
      })
      if (opacity >= 1) clearInterval(interval)
    }, 16)
    return () => clearInterval(interval)
  }, [cloned])

  // Gentle slow rotation + float
  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    groupRef.current.rotation.y = t * 0.15
    groupRef.current.position.y = Math.sin(t * 0.55) * 0.06
  })

  return (
    <group ref={groupRef} position={[1.6, -0.2, 0]} scale={3.12} rotation={[0.08, -0.4, 0]}>
      <primitive object={cloned} />
    </group>
  )
}

useGLTF.preload('/cafe_set.glb')
