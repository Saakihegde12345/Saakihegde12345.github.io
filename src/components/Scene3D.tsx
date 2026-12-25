import { useEffect, useMemo, useRef } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Edges, Float, RoundedBox, Sparkles } from "@react-three/drei"
import * as THREE from "three"
import { useReducedMotion } from "@/components/Reveal"

/** Free 3D scene built with React Three Fiber + drei (no external assets). */

const ORBIT_COLORS = ["#00e5ff", "#a855f7", "#ff4d9d", "#ffb020", "#2ee6a8", "#00e5ff"]

function OrbitItems() {
  const group = useRef<THREE.Group>(null!)
  const reduced = useReducedMotion()
  const items = useMemo(
    () =>
      ORBIT_COLORS.map((color, i) => {
        const a = (i / ORBIT_COLORS.length) * Math.PI * 2
        return {
          color,
          position: [Math.cos(a) * 2.85, Math.sin(a) * 1.05, Math.sin(a) * 1.1] as [number, number, number],
        }
      }),
    []
  )

  useFrame((state) => {
    if (reduced) return
    group.current.rotation.y = state.clock.elapsedTime * 0.22
  })

  return (
    <group ref={group}>
      {items.map((item, i) => (
        <mesh key={i} position={item.position}>
          <sphereGeometry args={[0.09, 24, 24]} />
          <meshStandardMaterial
            color={item.color}
            emissive={item.color}
            emissiveIntensity={1.6}
            roughness={0.2}
            metalness={0.1}
          />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[2.85, 0.012, 8, 110]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#8b5cf6" emissiveIntensity={0.9} roughness={0.4} />
      </mesh>
    </group>
  )
}

function CorePanel() {
  return (
    <Float speed={1.7} rotationIntensity={0.35} floatIntensity={0.65}>
      {/* Device slab */}
      <RoundedBox args={[2.3, 3.1, 0.16]} radius={0.07} smoothness={4} position={[0, 0, 0]}>
        <meshStandardMaterial color="#171738" roughness={0.28} metalness={0.25} />
        <Edges linewidth={1.2} scale={1.02} threshold={15} color="#00e5ff" />
      </RoundedBox>
      {/* Inner screen */}
      <RoundedBox args={[1.9, 2.68, 0.07]} radius={0.05} smoothness={4} position={[0, 0, 0.12]}>
        <meshStandardMaterial color="#1d1d42" roughness={0.35} metalness={0.15} />
      </RoundedBox>
      {/* Avatar orb */}
      <mesh position={[0, 0.82, 0.24]}>
        <sphereGeometry args={[0.27, 32, 32]} />
        <meshStandardMaterial color="#8b5cf6" emissive="#7c3aed" emissiveIntensity={0.85} roughness={0.25} />
      </mesh>
      {/* UI bars */}
      <RoundedBox args={[1.15, 0.11, 0.05]} radius={0.03} smoothness={4} position={[-0.18, 0.22, 0.2]}>
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.35} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.85, 0.09, 0.05]} radius={0.03} smoothness={4} position={[-0.33, -0.02, 0.2]}>
        <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={0.9} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[1.3, 0.09, 0.05]} radius={0.03} smoothness={4} position={[-0.1, -0.26, 0.2]}>
        <meshStandardMaterial color="#a855f7" emissive="#a855f7" emissiveIntensity={0.9} roughness={0.4} />
      </RoundedBox>
      <RoundedBox args={[0.7, 0.09, 0.05]} radius={0.03} smoothness={4} position={[-0.4, -0.5, 0.2]}>
        <meshStandardMaterial color="#ff4d9d" emissive="#ff4d9d" emissiveIntensity={0.9} roughness={0.4} />
      </RoundedBox>
      {/* Bottom stat chips */}
      {[-0.62, 0, 0.62].map((x, i) => (
        <RoundedBox key={i} args={[0.44, 0.3, 0.05]} radius={0.04} smoothness={4} position={[x, -1.05, 0.2]}>
          <meshStandardMaterial
            color={["#00e5ff", "#a855f7", "#2ee6a8"][i]}
            emissive={["#00e5ff", "#a855f7", "#2ee6a8"][i]}
            emissiveIntensity={0.55}
            roughness={0.4}
          />
        </RoundedBox>
      ))}
    </Float>
  )
}

function PointerRig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null!)
  const target = useRef({ x: 0, y: 0 })
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const onMove = (e: PointerEvent) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => window.removeEventListener("pointermove", onMove)
  }, [reduced])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const idleY = reduced ? 0 : Math.sin(t * 0.18) * 0.08
    const goalY = target.current.x * 0.38 + idleY
    const goalX = -target.current.y * 0.24
    group.current.rotation.y += (goalY - group.current.rotation.y) * 0.055
    group.current.rotation.x += (goalX - group.current.rotation.x) * 0.055
  })

  return <group ref={group}>{children}</group>
}

export default function Scene3D() {
  const reduced = useReducedMotion()
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.3, 8.6], fov: 40 }}
      gl={{ antialias: true, alpha: true }}
      frameloop={reduced ? "demand" : "always"}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <ambientLight intensity={0.85} />
      <directionalLight position={[6, 5, 6]} intensity={2.1} color="#a5f3fc" />
      <directionalLight position={[-6, -3, 4]} intensity={1.4} color="#c084fc" />
      <PointerRig>
        <CorePanel />
        <OrbitItems />
      </PointerRig>
      <Sparkles count={85} scale={[9, 5.5, 3]} size={2.2} speed={reduced ? 0 : 0.25} color="#67e8f9" opacity={0.75} />
    </Canvas>
  )
}
