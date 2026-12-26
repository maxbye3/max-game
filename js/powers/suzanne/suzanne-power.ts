export const SUZANNE_POWER_DURATION = 10_000;

const rings = [
  { radius: 27, count: 6 },
  { radius: 57, count: 9 },
  { radius: 93, count: 12 },
  { radius: 139, count: 15 },
] as const;

// Store offsets so the same formation follows the player without restarting the burst.
export const SUZANNE_CLUSTERS = rings.flatMap(({ radius, count }, ring) => Array.from({ length: count }, (_, index) => {
  const seed = ring * 15 + index;
  const angle = index / count * Math.PI * 2 + ring * 0.48;
  const distance = radius + Math.sin(seed * 4.3) * 7;
  return {
    dx: Math.cos(angle) * distance,
    dy: Math.sin(angle) * distance * 0.8,
    height: 30 + (seed * 13) % 29 + (ring < 2 ? 13 : 0),
    delay: ring * 230 + index % 4 * 39,
    seed,
  };
})).sort((a, b) => a.dy - b.dy);

let startedAt = -Infinity;

export function activateSuzannePower(now = performance.now()): void {
  startedAt = now;
}

export const suzannePowerElapsed = (now: number): number => now - startedAt;
export const suzannePowerSecondsLeft = (now: number): number => Math.max(0, SUZANNE_POWER_DURATION - suzannePowerElapsed(now)) / 1000;
export const isSuzannePowerActive = (now: number): boolean => suzannePowerElapsed(now) >= 0 && suzannePowerSecondsLeft(now) > 0;
