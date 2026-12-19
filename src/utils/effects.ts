import confetti from 'canvas-confetti';

const OCEAN_COLORS = ['#0284c7', '#38bdf8', '#fbbf24', '#f97316', '#22c55e', '#fb7185'];

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Small sparkling burst when answering a question right */
export function burstCorrect() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 28,
    spread: 60,
    startVelocity: 28,
    origin: { y: 0.68 },
    colors: OCEAN_COLORS,
    ticks: 130,
    zIndex: 60,
  });
}

/** Bigger dual burst on combo streaks (x3+) */
export function burstCombo() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 42,
    angle: 65,
    spread: 58,
    origin: { x: 0.15, y: 0.7 },
    colors: OCEAN_COLORS,
    ticks: 160,
    zIndex: 60,
  });
  confetti({
    particleCount: 42,
    angle: 115,
    spread: 58,
    origin: { x: 0.85, y: 0.7 },
    colors: OCEAN_COLORS,
    ticks: 160,
    zIndex: 60,
  });
}

/** Celebratory ocean cannon when finishing a round or unlocking a new level */
export function burstVictory() {
  if (prefersReducedMotion()) return;
  confetti({
    particleCount: 65,
    spread: 85,
    startVelocity: 38,
    origin: { y: 0.55 },
    colors: OCEAN_COLORS,
    ticks: 220,
    zIndex: 60,
  });
  setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 60,
      spread: 65,
      origin: { x: 0.08, y: 0.62 },
      colors: OCEAN_COLORS,
      ticks: 200,
      zIndex: 60,
    });
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 65,
      origin: { x: 0.92, y: 0.62 },
      colors: OCEAN_COLORS,
      ticks: 200,
      zIndex: 60,
    });
  }, 260);
}
