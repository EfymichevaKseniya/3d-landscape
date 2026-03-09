import { Canvas } from '@react-three/fiber'
import { Gltf, OrbitControls } from '@react-three/drei'
import { Suspense } from 'react'
import { useTerrainStore } from '@/stores/useTerrainStore'
import { Terrain } from '@/components/3D/Terrain'
import { Grass } from '@/components/3D/Grass'
import { useState } from 'react'
import { Leva, useControls, button } from 'leva'
import * as THREE from 'three'
import { Trees } from './components/3D/Trees'
import { CustomSky } from './components/3D/Sky'

export default function App() {
  const {
    seed,
    scale,
    octaves,
    persistence,
    lacunarity,
    grassDensity,
    treeDensity,
    swayStrength,
    set,
    regenerate,
  } = useTerrainStore()

  const [key, setKey] = useState(0)

  useControls({
    Seed: { value: seed, min: 0, max: 1, step: 0.001, onChange: (v: number) => set({ seed: v }) },
    Scale: { value: scale, min: 10, max: 200, step: 1, onChange: (v: number) => set({ scale: v }) },
    Octaves: { value: octaves, min: 1, max: 8, step: 1, onChange: (v: number) => set({ octaves: v }) },
    Persistence: { value: persistence, min: 0.1, max: 1, step: 0.01, onChange: (v: number) => set({ persistence: v }) },
    Lacunarity: { value: lacunarity, min: 1, max: 4, step: 0.1, onChange: (v: number) => set({ lacunarity: v }) },
    'Grass Density': { value: grassDensity, min: 0, max: 2, step: 0.05, onChange: (v: number) => set({ grassDensity: v }) },
    'Tree Density': { value: treeDensity, min: 0, max: 1, step: 0.05, onChange: (v: number) => set({ treeDensity: v }) },
    'Sway Strength': { value: swayStrength, min: 0, max: 3, step: 0.1, onChange: (v: number) => set({ swayStrength: v }) },
    Regenerate: button(() => {
      regenerate()
      setKey(k => k + 1)
    }),
  })

  return (
    <>
      <Leva collapsed />

      <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
        <Canvas
          camera={{ position: [0, 10, 40], fov: 60 }}
          shadows={{ type: THREE.PCFShadowMap, enabled: true }}
          gl={{ antialias: true }}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[50, 80, 30]} intensity={1.2} castShadow />

          <CustomSky />

          <Suspense fallback={<mesh><boxGeometry args={[10,10,10]} /><meshStandardMaterial color="gray" wireframe /></mesh>}>
            <Terrain key={`terrain-${key}`} />
            <Grass key={`grass-${key}`} />
          </Suspense>

          <Suspense fallback={null}>
            <mesh position={[0, 5, -20]}>
              <boxGeometry args={[5, 5, 5]} />
              <meshBasicMaterial color="orange" />
            </mesh>

            <Gltf
              src="/models/nature/Willow.glb"
              position={[0, 0, -20]}
              scale={10}
              rotation-y={Math.PI / 4}
            />
          </Suspense>

          {/* 30 случайных деревьев — без Instances */}
          <Suspense fallback={null}>
            <Trees key={`trees-${key}`} initialCount={30} />
          </Suspense>

          <OrbitControls minPolarAngle={0.2} maxPolarAngle={Math.PI * 0.48} />
        </Canvas>

        <div
          style={{
            position: 'absolute',
            top: 20,
            left: 20,
            background: 'rgba(0,0,0,0.6)',
            color: 'white',
            padding: '16px',
            borderRadius: 12,
            backdropFilter: 'blur(8px)',
            userSelect: 'none',
            zIndex: 10,
          }}
        >
          <h3>Генератор ландшафта</h3>
          <button
            onClick={() => {
              regenerate()
              setKey(k => k + 1)
            }}
            style={{
              marginTop: 12,
              padding: '10px 20px',
              background: '#4CAF50',
              border: 'none',
              borderRadius: 8,
              color: 'white',
              cursor: 'pointer',
              fontSize: 16,
            }}
          >
            Сгенерировать заново
          </button>
          <div style={{ marginTop: 16 }}>
            Seed: {Math.round(seed * 10000)}
          </div>
        </div>
      </div>
    </>
  )
}