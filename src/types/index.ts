import { BufferGeometry } from "three"

export interface Props {
  terrainGeometry?: BufferGeometry
}

export interface TreesProps {
  initialCount?: number
  maxHeight?: number
}

export interface TerrainState {
  // Параметры генерации
  seed: number
  scale: number
  octaves: number
  persistence: number
  lacunarity: number

  // Плотность объектов
  grassDensity: number
  treeDensity: number

  // Время суток и анимация
  timeOfDay: number          // 0..1 (0 = полночь, 0.5 = полдень)
  swayStrength: number       // сила колыхания травы

  // Методы
  set: (partial: Partial<TerrainState>) => void
  regenerate: () => void
  updateTime: (delta: number) => void
}