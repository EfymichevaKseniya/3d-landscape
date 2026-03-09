import { create } from 'zustand'

type TerrainState = {
  updateTime(delta: number): unknown
  seed: number
  scale: number
  octaves: number
  persistence: number
  lacunarity: number
  grassDensity: number
  treeDensity: number
  timeOfDay: number
  swayStrength: number
  set: (partial: Partial<TerrainState>) => void
  regenerate: () => void
}

export const useTerrainStore = create<TerrainState>((set) => ({
  // Начальные значения
  seed: Math.random(),
  scale: 50,
  octaves: 5,
  persistence: 0.5,
  lacunarity: 2.0,
  grassDensity: 0.8,
  treeDensity: 0.8,
  timeOfDay: 0.6,
  swayStrength: 1.2,

  // Универсальный setter для Leva и других мест
  set: (partial) => set(partial),

  // Полная перегенерация (новый seed)
  regenerate: () => set({ seed: Math.random() }),

  // Плавное обновление времени суток (вызывать в useFrame)
  updateTime: (delta: number) =>
    set((state) => {
      let newTime = state.timeOfDay + delta * 0.05 // скорость цикла дня/ночи
      if (newTime >= 1) newTime -= 1
      if (newTime < 0) newTime += 1
      return { timeOfDay: newTime }
    }),
}))