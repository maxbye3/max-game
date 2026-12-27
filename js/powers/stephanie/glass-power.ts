export const GLASS_ARTWORK_DURATION = 15_000;

// Set this to the path of Stephanie's soundtrack when it's supplied.
export const GLASS_ARTWORK_SOUNDTRACK: string | null = null;

let startedAt = -Infinity;

export function activateGlassArtwork(now = performance.now()): void {
  startedAt = now;
}

export function glassStartedAt(): number {
  return startedAt;
}

export function glassElapsed(now: number): number {
  return now - startedAt;
}

export function glassSecondsLeft(now = performance.now()): number {
  const age = glassElapsed(now);
  return age >= 0 ? Math.max(0, GLASS_ARTWORK_DURATION - age) / 1000 : 0;
}

export function isGlassArtworkActive(now: number): boolean {
  return glassSecondsLeft(now) > 0;
}
