export const SUZANNE_POWER_DURATION = 10_000;

type Point = { x: number; y: number };
type Cluster = Point & { height: number; delay: number; seed: number };
type Eruption = { origin: Point; clusters: readonly Cluster[] };
const rings = [
  { radius: 27, count: 6 },
  { radius: 57, count: 9 },
  { radius: 93, count: 12 },
  { radius: 139, count: 15 },
] as const;

let startedAt = -Infinity;
let eruption: Eruption | null = null;

export function activateSuzannePower(now = performance.now()): void {
  startedAt = now;
  eruption = null;
}

export const suzannePowerElapsed = (now: number): number => now - startedAt;
export const suzannePowerSecondsLeft = (now: number): number => Math.max(0, SUZANNE_POWER_DURATION - suzannePowerElapsed(now)) / 1000;
export const isSuzannePowerActive = (now: number): boolean => suzannePowerElapsed(now) >= 0 && suzannePowerSecondsLeft(now) > 0;

export function getSuzanneEruption(player: Point, isBlocked: (x: number, y: number) => boolean): Eruption {
  if (!eruption) {
    const origin = { x: player.x, y: player.y };
    const clusters = rings.flatMap(({ radius, count }, ring) => Array.from({ length: count }, (_, index) => {
      const seed = ring * 15 + index;
      const angle = index / count * Math.PI * 2 + ring * 0.48;
      const distance = radius + Math.sin(seed * 4.3) * 7;
      return {
        x: Math.round(origin.x + Math.cos(angle) * distance),
        y: Math.round(origin.y + Math.sin(angle) * distance * 0.8),
        height: 30 + (seed * 13) % 29 + (ring < 2 ? 13 : 0),
        delay: ring * 230 + index % 4 * 39,
        seed,
      };
    })).filter(({ x, y }) => !isBlocked(x, y)).sort((a, b) => a.y - b.y);
    eruption = { origin, clusters };
  }
  return eruption;
}
