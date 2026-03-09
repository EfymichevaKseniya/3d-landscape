import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { useMemo } from 'react'
import { useTerrainStore } from '@/stores/useTerrainStore'
import { getTerrainHeight } from '@/utils/noise'
import { TreesProps } from '@/types'

// Предзагрузка моделей (чтобы не было задержки)
useGLTF.preload('/models/nature/BirchTree.glb')
useGLTF.preload('/models/nature/PineTree.glb')
useGLTF.preload('/models/nature/BushBerries.glb')

export function Trees({ initialCount = 80 }: TreesProps = {}) {
  const { treeDensity } = useTerrainStore()

  // Ограничиваем количество для производительности и теста
  const count = Math.min(Math.floor(treeDensity * initialCount), 150)

  // Загрузка моделей
  const birch = useGLTF('/models/nature/BirchTree.glb', '/draco/gltf/').scene
  const pine  = useGLTF('/models/nature/PineTree.glb', '/draco/gltf/').scene
  const bush  = useGLTF('/models/nature/BushBerries.glb', '/draco/gltf/').scene

  // Массив моделей (фильтруем undefined)
  const treeModels = useMemo(() => {
    const models = [birch, pine, bush].filter((m): m is THREE.Group => !!m)
    console.log('Loaded tree models:', models.length)
    return models
  }, [birch, pine, bush])

  // Если моделей нет — рендерим fallback (красный куб для теста)
  if (treeModels.length === 0) {
    console.warn('No tree models loaded — showing fallback')
    return (
      <mesh position={[0, 5, -30]}>
        <boxGeometry args={[10, 10, 10]} />
        <meshBasicMaterial color="red" />
      </mesh>
    )
  }

  // Генерация позиций (useMemo для оптимизации)
  const treePositions = useMemo(() => {
    const positions = []
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 100
      const z = (Math.random() - 0.5) * 100
      const y = getTerrainHeight(x, z) // высота по шуму

      positions.push({ x, y, z })
    }
    console.log('Generated tree positions:', positions.length)
    return positions
  }, [count])

  return (
    <group>
      {treePositions.map((pos, i) => {
        const model = treeModels[i % treeModels.length] // по кругу

        const scale = 5 + Math.random() * 5

        return (
          <primitive
            key={i}
            object={model.clone(true)} // deep clone — копирует всю группу
            position={[pos.x, pos.y, pos.z]}
            rotation-y={Math.random() * Math.PI * 2}
            scale={scale}
            castShadow
            receiveShadow
          />
        )
      })}
    </group>
  )
}