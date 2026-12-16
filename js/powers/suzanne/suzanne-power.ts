export const SUZANNE_POWER_DURATION = 10_000;

type Point = { x: number; y: number };
type Cluster = Point & { height: number; delay: number };
const formation = [
  [-24, 10, 20], [24, 12, 24], [-43, -3, 24], [41, -8, 28],
  [0, 30, 27], [-54, 24, 25], [53, 30, 20], [-22, -28, 27],
  [21, -30, 19], [-35, 47, 22], [36, 46, 25],
] as const;

let startedAt = -Infinity;
let clusters: readonly Cluster[] | null = null;

export function activateSuzannePower(now = performance.now()): void {
  startedAt = now;
  clusters = null;
}

export const suzannePowerElapsed = (now: number): number => now - startedAt;
export const suzannePowerSecondsLeft = (now: number): number => Math.max(0, SUZANNE_POWER_DURATION - suzannePowerElapsed(now)) / 1000;
export const isSuzannePowerActive = (now: number): boolean => suzannePowerElapsed(now) >= 0 && suzannePowerSecondsLeft(now) > 0;

export function getSuzanneClusters(origin: Point, isBlocked: (x: number, y: number) => boolean): readonly Cluster[] {
  if (!clusters) {
    clusters = formation.map(([dx, dy, height], index) => ({
      x: Math.round(origin.x + dx),
      y: Math.round(origin.y + dy),
      height,
      delay: index * 65,
    })).filter(({ x, y }) => !isBlocked(x, y)).sort((a, b) => a.y - b.y);
  }
  return clusters;
}
