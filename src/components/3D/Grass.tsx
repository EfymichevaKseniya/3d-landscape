import * as THREE from 'three'
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTerrainStore } from '@/stores/useTerrainStore'
import { extend } from '@react-three/fiber'
import { shaderMaterial } from '@react-three/drei'

const GrassMaterial = shaderMaterial(
 { time: 0, swayStrength: 1.2 },
  // vertex
  `
    uniform float time;
    uniform float swayStrength;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec3 pos = position;
      float sway = sin(time * 2.0 + position.x * 5.0) * swayStrength * position.y * 0.4;
      pos.x += sway;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
  `,
  // fragment (простой градиент + биом по uv.y или высоте)
  `
    varying vec2 vUv;
    void main() {
      vec3 base = mix(vec3(0.1, 0.6, 0.1), vec3(0.05, 0.4, 0.05), vUv.y);
      gl_FragColor = vec4(base, 1.0);
    }
  `
)

extend({ GrassMaterial })

export function Grass() {
  const { grassDensity, swayStrength } = useTerrainStore()
  const count = Math.floor(grassDensity * 120000)

  const instancedRef = useRef<THREE.InstancedMesh>(null!)

  const dummy = useMemo(() => new THREE.Object3D(), [])

  extend({ GrassMaterial })

  useEffect(() => {
    if (!instancedRef.current) return
    for (let i = 0; i < count; i++) {
      dummy.position.set(
        THREE.MathUtils.randFloatSpread(180),
        0,
        THREE.MathUtils.randFloatSpread(180)
      )
      dummy.rotation.y = Math.random() * Math.PI * 2
      dummy.scale.setScalar(0.4 + Math.random() * 0.6)
      dummy.updateMatrix()
      instancedRef.current.setMatrixAt(i, dummy.matrix)
    }
    instancedRef.current.instanceMatrix.needsUpdate = true
  }, [count])

  useFrame(({ clock }) => {
    if (instancedRef.current?.material) {
      (instancedRef.current.material as any).uniforms.time.value = clock.getElapsedTime()
      ;(instancedRef.current.material as any).uniforms.swayStrength.value = swayStrength
    }
  })

  return (
    <instancedMesh
      ref={instancedRef}
      args={[
        new THREE.PlaneGeometry(0.3, 1.2, 1, 6),
        new GrassMaterial(),
        count
      ]}
      frustumCulled
    />
  )
}