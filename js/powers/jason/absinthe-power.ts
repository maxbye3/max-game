export const ABSINTHE_DURATION = 15_000;

// Set this to the path of the supplied ensemble soundtrack when it's ready.
export const ABSINTHE_SOUNDTRACK: string | null = null;

const DEADLINE_KEY = 'max-game:absinthe-ends-at';
let endsAt = 0;
try {
  const saved = Number(window.sessionStorage.getItem(DEADLINE_KEY));
  const remaining = saved - Date.now();
  if (remaining > 0 && remaining <= ABSINTHE_DURATION) endsAt = performance.now() + remaining;
} catch {
  // The effect still works within the current page if storage is unavailable.
}

export function activateAbsinthe(): void {
  endsAt = performance.now() + ABSINTHE_DURATION;
  try {
    window.sessionStorage.setItem(DEADLINE_KEY, String(Date.now() + ABSINTHE_DURATION));
  } catch {
    // Room transitions cannot carry the effect without session storage.
  }
}

export function absintheSecondsLeft(now = performance.now()): number {
  return Math.max(0, (endsAt - now) / 1000);
}

export function isAbsintheActive(now: number): boolean {
  return absintheSecondsLeft(now) > 0;
}
