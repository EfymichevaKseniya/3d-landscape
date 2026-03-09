import { useTerrainStore } from '@/stores/useTerrainStore';
import * as Noise from 'noisejs';

const noise = new Noise.Noise(Math.random());

export function getPerlin(x: number, y: number, params: { scale: number; octaves: number; persistence: number; lacunarity: number }) {
  let amp = 1;
  let freq = 1 / params.scale;
  let value = 0;
  for (let i = 0; i < params.octaves; i++) {
    value += amp * noise.perlin2(x * freq, y * freq);
    amp *= params.persistence;
    freq *= params.lacunarity;
  }
  return (value + 1) / 2; // normalize 0-1
}

export function getTerrainHeight(x: number, z: number): number {
  // Берём параметры напрямую из стора (актуальные на момент вызова)
  const { scale, octaves, persistence, lacunarity } = useTerrainStore.getState()

  if (!scale) return 0 // защита от неинициализированного стора

  // Нормализованный шум (0..1)
  const noiseValue = getPerlin(x, z, {
    scale,
    octaves,
    persistence,
    lacunarity,
  })

  // Масштабируем до нужной высоты (можно сделать параметром)
  return noiseValue * 25 // ← 25 — это та же высота, что в Terrain.tsx
}