import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sparkles, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

function GyroRings() {
  const outerRing = useRef<THREE.Mesh>(null)
  const middleRing = useRef<THREE.Mesh>(null)
  const innerRing = useRef<THREE.Mesh>(null)
  const core = useRef<THREE.Mesh>(null)

  useFrame((_, delta) => {
    if (outerRing.current) {
      outerRing.current.rotation.x += delta * 0.2
      outerRing.current.rotation.y += delta * 0.1
    }
    if (middleRing.current) {
      middleRing.current.rotation.x -= delta * 0.3
      middleRing.current.rotation.z += delta * 0.4
    }
    if (innerRing.current) {
      innerRing.current.rotation.y += delta * 0.5
      innerRing.current.rotation.z -= delta * 0.3
    }
    if (core.current) {
      core.current.rotation.y += delta * 0.2
    }
  })

  return (
    <Float speed={2} rotationIntensity={1} floatIntensity={2}>
      {/* Outer Ring */}
      <mesh ref={outerRing}>
        <torusGeometry args={[2.5, 0.05, 16, 100]} />
        <meshStandardMaterial color="#00e5ff" wireframe />
      </mesh>

      {/* Middle Ring */}
      <mesh ref={middleRing}>
        <torusGeometry args={[1.8, 0.08, 16, 100]} />
        <meshStandardMaterial color="#ffba08" metalness={0.8} roughness={0.2} transparent opacity={0.6} />
      </mesh>

      {/* Inner Ring */}
      <mesh ref={innerRing}>
        <torusGeometry args={[1.2, 0.05, 16, 100]} />
        <meshStandardMaterial color="#00ff41" wireframe />
      </mesh>

      {/* Core Energy */}
      <mesh ref={core}>
        <icosahedronGeometry args={[0.5, 0]} />
        <MeshDistortMaterial color="#ffffff" emissive="#00e5ff" emissiveIntensity={2} distort={0.4} speed={3} />
      </mesh>

      {/* Sparks floating around */}
      <Sparkles count={50} scale={6} size={2} speed={0.4} color="#00e5ff" opacity={0.5} />
      <Sparkles count={30} scale={4} size={3} speed={0.6} color="#ffba08" opacity={0.8} />
    </Float>
  )
}

export function Gyroscope3D() {
  return (
    <div className="w-full h-[400px] relative rounded-3xl overflow-hidden bg-void border border-white/10 shadow-[0_0_50px_rgba(0,229,255,0.1)]">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,229,255,0.1)_0%,transparent_70%)] pointer-events-none" />
      
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h3 className="font-orbitron tracking-widest text-lg text-white">GRAVITY ENGINE</h3>
        <p className="font-dmmono text-xs text-white/40 tracking-wider">SYSTEM NOMINAL</p>
      </div>

      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#00e5ff" />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#ffba08" />
        <GyroRings />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  )
}
