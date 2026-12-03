import type { DifficultyTier } from '../types/curriculum';
import type { McqStep } from '../types/lesson';

export const MIN_PROBLEMS_PER_DAY = 10;

/**
 * Maps a 1-indexed Day number into a progressive difficulty tier.
 * Day 1 starts with Foundations (Basics); each subsequent day increases difficulty,
 * and Day 5+ scales numeric & symbolic complexity indefinitely.
 */
export function getDifficultyForDay(day: number): DifficultyTier {
  const safeDay = Math.max(1, Math.floor(day));
  if (safeDay === 1) {
    return {
      tier: 1,
      label: 'Foundations',
      description: 'Core definitions, intuition, and gentle warm-up problems.',
      xpBonus: 15,
    };
  }
  if (safeDay === 2) {
    return {
      tier: 2,
      label: 'Fluency',
      description: 'Multi-step practice, negative values, and visual connections.',
      xpBonus: 25,
    };
  }
  if (safeDay === 3) {
    return {
      tier: 3,
      label: 'Intermediate',
      description: 'Combining rules, symbolic manipulation, and deeper structure.',
      xpBonus: 35,
    };
  }
  if (safeDay === 4) {
    return {
      tier: 4,
      label: 'Advanced',
      description: 'Chained concepts, identities, and sharper reasoning.',
      xpBonus: 50,
    };
  }
  return {
    tier: 5,
    label: 'Mastery',
    description: 'High-challenge synthesis scaling with every consecutive day.',
    xpBonus: 65 + (safeDay - 5) * 10,
  };
}

/** Deterministic PRNG (Mulberry32) seeded from topic + day */
export function createSeededRng(seedKey: string): () => number {
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  let state = hash >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

export function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

export function formatFractionLatex(num: number, den: number): string {
  const sign = num * den < 0 ? '-' : '';
  const g = gcd(num, den);
  const n = Math.abs(num) / g;
  const d = Math.abs(den) / g;
  if (d === 1) return `${sign}${n}`;
  return `${sign}\\frac{${n}}{${d}}`;
}

export function formatSignedTerm(value: number): string {
  return value >= 0 ? `+ ${value}` : `- ${Math.abs(value)}`;
}

/** Shuffles 4 distinct options deterministically and returns options + correctIndex */
export function buildMcqOptions(
  rng: () => number,
  correctOption: string,
  distractors: string[],
): { options: string[]; correctIndex: number } {
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    if (d !== correctOption && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }

  // Fallback synthesis if random parameters caused two distractors to collide
  const numMatch = correctOption.match(/^\$(-?\d+)\$$/);
  if (numMatch && uniqueDistractors.length < 3) {
    const baseNum = Number(numMatch[1]);
    for (const delta of [1, -1, 2, -2, 3, -3, 4, 5, -4, 6]) {
      const candidate = `$${baseNum + delta}$`;
      if (candidate !== correctOption && !uniqueDistractors.includes(candidate)) {
        uniqueDistractors.push(candidate);
      }
      if (uniqueDistractors.length === 3) break;
    }
  }

  const fracMatch = correctOption.match(/^\$(-?)\\frac\{(\d+)\}\{(\d+)\}\$$/);
  if (fracMatch && uniqueDistractors.length < 3) {
    const sign = fracMatch[1] === '-' ? -1 : 1;
    const num = Number(fracMatch[2]) * sign;
    const den = Number(fracMatch[3]);
    for (const delta of [1, -1, 2, -2, 3]) {
      const candidate = `$${formatFractionLatex(num + delta, den)}$`;
      if (candidate !== correctOption && !uniqueDistractors.includes(candidate)) {
        uniqueDistractors.push(candidate);
      }
      if (uniqueDistractors.length === 3) break;
    }
  }

  const piMatch = correctOption.match(/^\$(-?\d+)\\pi\$$/);
  if (piMatch && uniqueDistractors.length < 3) {
    const baseNum = Number(piMatch[1]);
    for (const delta of [1, 2, -1, 3, -2, 4]) {
      const candidateVal = baseNum + delta;
      if (candidateVal <= 0) continue;
      const candidate = `$${candidateVal}\\pi$`;
      if (candidate !== correctOption && !uniqueDistractors.includes(candidate)) {
        uniqueDistractors.push(candidate);
      }
      if (uniqueDistractors.length === 3) break;
    }
  }

  const tagged = [
    { text: correctOption, isCorrect: true },
    ...uniqueDistractors.map((text) => ({ text, isCorrect: false })),
  ];

  for (let i = tagged.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }

  return {
    options: tagged.map((t) => t.text),
    correctIndex: tagged.findIndex((t) => t.isCorrect),
  };
}

export function makeMcqStep(
  rng: () => number,
  id: string,
  prompt: string,
  correct: string,
  distractors: string[],
  hint: string,
  explanation: string,
): McqStep {
  const { options, correctIndex } = buildMcqOptions(rng, correct, distractors);
  return {
    id,
    type: 'mcq',
    prompt,
    hint,
    explanation,
    config: { options, correctIndex },
  };
}
