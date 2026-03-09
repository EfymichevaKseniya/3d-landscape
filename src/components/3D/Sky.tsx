import { Sky, Stars } from '@react-three/drei'
import { useTerrainStore } from '@/stores/useTerrainStore'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'

export function CustomSky() {
  const { timeOfDay } = useTerrainStore()

  const sunPosition = [
    Math.cos(timeOfDay * Math.PI * 2) * 100,
    Math.sin(timeOfDay * Math.PI * 2) * 100,
    50
  ]

  useFrame((_, delta) => {
    useTerrainStore.getState().updateTime(delta)
  })

  return (
    <>
      <Sky
        distance={450000}
        sunPosition={new THREE.Vector3(sunPosition[1], sunPosition[2], sunPosition[3])}
        inclination={0.6}
        azimuth={0.25}
        turbidity={10}
        rayleigh={0.5}
        mieCoefficient={0.005}
        mieDirectionalG={0.7}
      />
      {timeOfDay < 0.3 || timeOfDay > 0.7 ? <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} /> : null}
    </>
  )
}