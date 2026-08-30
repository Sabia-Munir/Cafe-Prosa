import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Float, ContactShadows, Lightformer } from '@react-three/drei'
import * as THREE from 'three'

import PastaScene  from './PastaScene'
import BurgerStack from './BurgerStack'
import CoffeeCup   from './CoffeeCup'
import PizzaScene  from './PizzaScene'
import CafeSet     from './CafeSet'

function SoftGround() {
  return (
    <ContactShadows
      position={[0, -1.6, 0]}
      opacity={0.12}
      scale={8}
      blur={2.5}
      far={3}
      color="#b9aca2"
    />
  )
}

function CameraRig({ scrollProgress }) {
  const { camera } = useThree()
  const lookAtRef  = useRef(new THREE.Vector3(0, 0, 0))

  const states = [
    { pos: [0,   0.4, 6.5], lookAt: [0,   0,   0] },
    { pos: [0,   0.8, 5.5], lookAt: [1.5, 0.3, 0] },
    { pos: [0.8, 0.6, 5.0], lookAt: [0,   0.3, 0] },
    { pos: [0,   0.5, 5.5], lookAt: [1.8, 0.2, 0] },
    { pos: [0,   0.2, 5.0], lookAt: [1.6, 0.1, 0] },
  ]

  useFrame(() => {
    const total = states.length - 1
    const p = scrollProgress * total
    const i = Math.min(Math.floor(p), total - 1)
    const t = p - i
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t

    const from = states[i]
    const to   = states[i+1] || states[i]

    const tx = THREE.MathUtils.lerp(from.pos[0], to.pos[0], ease)
    const ty = THREE.MathUtils.lerp(from.pos[1], to.pos[1], ease)
    const tz = THREE.MathUtils.lerp(from.pos[2], to.pos[2], ease)

    camera.position.x += (tx - camera.position.x) * 0.05
    camera.position.y += (ty - camera.position.y) * 0.05
    camera.position.z += (tz - camera.position.z) * 0.05

    lookAtRef.current.x += (THREE.MathUtils.lerp(from.lookAt[0], to.lookAt[0], ease) - lookAtRef.current.x) * 0.05
    lookAtRef.current.y += (THREE.MathUtils.lerp(from.lookAt[1], to.lookAt[1], ease) - lookAtRef.current.y) * 0.05
    lookAtRef.current.z += (THREE.MathUtils.lerp(from.lookAt[2], to.lookAt[2], ease) - lookAtRef.current.z) * 0.05

    camera.lookAt(lookAtRef.current)
  })

  return null
}

// KEY FIX: when not visible, snap opacity to 0 instantly
// no gradual fade that causes overlap
function FadeGroup({ visible, children }) {
  const groupRef   = useRef()
  const opacityRef = useRef(0)
  const prevVisible = useRef(visible)

  useFrame(() => {
    if (!groupRef.current) return

    // If just became invisible — snap to 0 instantly, no fade
    if (prevVisible.current && !visible) {
      opacityRef.current = 0
      groupRef.current.visible = false
      prevVisible.current = false
      return
    }

    prevVisible.current = visible

    if (!visible) {
      groupRef.current.visible = false
      return
    }

    // Only fade IN smoothly
    opacityRef.current += (1 - opacityRef.current) * 0.055
    groupRef.current.visible = true

    groupRef.current.traverse((obj) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach(m => { m.transparent = true; m.opacity = opacityRef.current })
      }
    })
  })

  return <group ref={groupRef}>{children}</group>
}

function WarmDust() {
  const ref = useRef()
  const count = 80
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      arr[i*3]   = (Math.random() - 0.5) * 10
      arr[i*3+1] = (Math.random() - 0.5) * 7
      arr[i*3+2] = (Math.random() - 0.5) * 5 - 1
    }
    return arr
  }, [])

  useFrame((state) => {
    if (!ref.current) return
    ref.current.rotation.y = state.clock.elapsedTime * 0.018
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={positions.length/3} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.018} color="#C8A060" transparent opacity={0.22} sizeAttenuation depthWrite={false} />
    </points>
  )
}

export default function Scene3D({ scrollProgress = 0 }) {
  // EXACT section boundaries — 5 sections × 0.2 each
  // sec=0 → 0.00–0.20  hero
  // sec=1 → 0.20–0.40  pasta
  // sec=2 → 0.40–0.60  burger
  // sec=3 → 0.60–0.80  pizza
  // sec=4 → 0.80–1.00  coffee
  const sec         = Math.min(Math.floor(scrollProgress * 5), 4)
  const secProgress = (scrollProgress * 5) % 1

  const heroVisible   = sec === 0
  const pastaVisible  = sec === 1
  const burgerVisible = sec === 2
  const pizzaVisible  = sec === 3
  const coffeeVisible = sec === 4

  const burgerExplode = burgerVisible ? Math.min(secProgress * 1.5, 1) : 0

  return (
    <>
      <CameraRig scrollProgress={scrollProgress} />

      {/* Procedural env map — generated locally, no network fetch (presets like
          "apartment" pull an HDR from a remote CDN and crash the canvas offline) */}
      <Environment resolution={256}>
        <Lightformer
          intensity={2}
          color="#F5EAD8"
          position={[0, 5, -2]}
          scale={[10, 10, 1]}
        />
        <Lightformer
          intensity={1}
          color="#C8882A"
          position={[-4, 2, 3]}
          scale={[6, 6, 1]}
        />
        <Lightformer
          intensity={0.6}
          color="#FFFFFF"
          position={[4, 1, 4]}
          scale={[6, 6, 1]}
        />
      </Environment>

      {/* Warm cafe lighting — amber key + soft sage fill */}
      <ambientLight intensity={0.7} color="#F5EAD8" />
      <directionalLight
        position={[3, 8, 4]}
        intensity={1.5}
        color="#F0D8A8"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.1}
        shadow-camera-far={20}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
      />
      <pointLight position={[-3, 4,  2]} intensity={0.9} color="#C8882A" distance={14} />
      <pointLight position={[ 3, 2,  3]} intensity={0.6} color="#E8B870" distance={10} />
      <pointLight position={[ 0, 3, -2]} intensity={0.3} color="#7EC8A0" distance={8}  />

      <SoftGround />
      <WarmDust />

      {/* HERO — cafe set model */}
      <FadeGroup visible={heroVisible}>
        <CafeSet />
      </FadeGroup>

      {/* PASTA — sec 1 only */}
      <FadeGroup visible={pastaVisible}>
        <PastaScene scrollProgress={scrollProgress} />
      </FadeGroup>

      {/* BURGER — sec 2 only */}
      <FadeGroup visible={burgerVisible}>
        <Float speed={0.8} rotationIntensity={0.04} floatIntensity={0.08}>
          <BurgerStack scrollProgress={burgerExplode} />
        </Float>
      </FadeGroup>

      {/* PIZZA — sec 3 only */}
      <FadeGroup visible={pizzaVisible}>
        <PizzaScene scrollProgress={scrollProgress} />
      </FadeGroup>

      {/* COFFEE — sec 4 only */}
      <FadeGroup visible={coffeeVisible}>
        <CoffeeCup scrollProgress={scrollProgress} />
      </FadeGroup>
    </>
  )
}
