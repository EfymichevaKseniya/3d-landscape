import * as THREE from 'three'
import { useRef, useMemo } from 'react'
import { useTerrainStore } from '@/stores/useTerrainStore'
import { getPerlin } from '@/utils/noise'

export function Terrain() {
  const meshRef = useRef<THREE.Mesh>(null!)
  const { scale, octaves, persistence, lacunarity, seed } = useTerrainStore()

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(200, 200, 128, 128)
    geo.rotateX(-Math.PI / 2)

    const vertices = geo.attributes.position.array as Float32Array

    const colors = new Float32Array(vertices.length)
    for (let i = 0; i < vertices.length; i += 3) {
      const h = vertices[i + 1] // высота
      let color
      if (h < 5) color = new THREE.Color('#3a5f2a')      // трава низины
      else if (h < 15) color = new THREE.Color('#8B7355') // земля/песок
      else color = new THREE.Color('#e0e0e0')             // снег/скалы
      colors[i] = color.r
      colors[i + 1] = color.g
      colors[i + 2] = color.b
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    for (let i = 0; i < vertices.length; i += 3) {
      const x = vertices[i]
      const z = vertices[i + 2]
      const height = getPerlin(x / scale, z / scale, { scale, octaves, persistence, lacunarity })
      vertices[i + 1] = height * 25 // высота
    }

    geo.computeVertexNormals()
    return geo
  }, [scale, octaves, persistence, lacunarity, seed])

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        vertexColors
        roughness={0.9}
        metalness={0.05}
        flatShading={false}
      />
    </mesh>
  )
}