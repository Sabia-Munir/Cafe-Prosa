import { useRef, useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import gsap from 'gsap'
import * as THREE from 'three'

// Explode directions per layer index — radially outward + vertical spread
const EXPLODE_DIRS = [
  new THREE.Vector3( 0,    3.0,  0   ),  // top bun — flies straight up
  new THREE.Vector3( 1.6,  1.4,  0.4 ),  // lettuce — up-right
  new THREE.Vector3(-1.6,  0.9, -0.4 ),  // tomato  — up-left
  new THREE.Vector3( 0.8,  0.3,  1.6 ),  // cheese  — forward
  new THREE.Vector3(-0.8, -0.6, -1.6 ),  // patty   — back-left
  new THREE.Vector3( 0,   -1.8,  0   ),  // bot bun — straight down
]

export default function BurgerStack({ scrollProgress = 0 }) {
  const groupRef  = useRef()
  const meshRefs  = useRef([])
  const origPos   = useRef([])        // original positions from GLB
  const prevExplode = useRef(0)

  // Load the real burger GLB
  const { scene } = useGLTF('/burger.glb')

  // Collect all mesh children once
  const meshes = useMemo(() => {
    const list = []
    scene.traverse((obj) => {
      if (obj.isMesh) list.push(obj)
    })
    return list
  }, [scene])

  // Store original world positions on first mount
  useEffect(() => {
    scene.updateWorldMatrix(true, true)
    origPos.current = meshes.map((m) => m.position.clone())
    meshRefs.current = meshes
  }, [meshes, scene])

  // Scroll → explode factor 0…1
  // Burger section is scrollProgress 0.38–0.72
  // We map that window to 0→1 explode
  const explodeFactor = useMemo(() => {
    const start = 0.45
    const end   = 0.68
    if (scrollProgress < start) return 0
    if (scrollProgress > end)   return 0          // reassemble after peak
    // triangle: goes 0→1→0 across the burger section
    const mid = (start + end) / 2
    if (scrollProgress <= mid) return (scrollProgress - start) / (mid - start)
    return 1 - (scrollProgress - mid) / (end - mid)
  }, [scrollProgress])

  // Animate meshes whenever explodeFactor changes
  useEffect(() => {
    meshRefs.current.forEach((mesh, i) => {
      if (!mesh || !origPos.current[i]) return
      const dir = EXPLODE_DIRS[i % EXPLODE_DIRS.length]
      const orig = origPos.current[i]

      gsap.to(mesh.position, {
        x: orig.x + dir.x * explodeFactor,
        y: orig.y + dir.y * explodeFactor,
        z: orig.z + dir.z * explodeFactor,
        duration: 0.55,
        ease: explodeFactor > prevExplode.current ? 'power2.out' : 'elastic.out(1, 0.6)',
      })

      // Spin each piece as it explodes
      gsap.to(mesh.rotation, {
        y: explodeFactor * Math.PI * 2 * (i % 2 === 0 ? 1 : -1),
        x: explodeFactor * Math.PI * (i % 3 === 0 ? 0.5 : -0.3),
        duration: 0.55,
        ease: 'power2.out',
      })
    })
    prevExplode.current = explodeFactor
  }, [explodeFactor])

  // Continuous slow Y rotation of whole burger
  useFrame((state) => {
    if (!groupRef.current) return
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.35
    // Gentle float
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.06
  })

  return (
    // position={[2.2, 0, 0]} — right side of screen
    <group ref={groupRef} position={[1.8, 0.9, -2]} scale={0.14}>
      <primitive object={scene} />
    </group>
  )
}

// Preload so there's no pop-in
useGLTF.preload('/burger.glb')
