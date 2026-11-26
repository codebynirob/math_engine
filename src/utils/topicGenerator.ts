import type { DifficultyTier, TopicId } from '../types/curriculum';
import type { LessonData, LessonStep, McqStep } from '../types/lesson';
import { getTopicById } from '../data/topics';
import { cmsProblemToLessonStep, type CmsProblem } from './problemValidation';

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
function createSeededRng(seedKey: string): () => number {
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

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function pick<T>(rng: () => number, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)];
}

/** Shuffles 4 distinct options deterministically and returns options + correctIndex */
function buildMcqOptions(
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
    for (const delta of [1, -1, 2, -2, 3, -3, 4, 5]) {
      const candidate = `$${baseNum + delta}$`;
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

function makeMcqStep(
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

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatFractionLatex(num: number, den: number): string {
  const sign = num * den < 0 ? '-' : '';
  const g = gcd(num, den);
  const n = Math.abs(num) / g;
  const d = Math.abs(den) / g;
  if (d === 1) return `${sign}${n}`;
  return `${sign}\\frac{${n}}{${d}}`;
}

// ---------------------------------------------------------------------------
// 1. OPERATIONS
// ---------------------------------------------------------------------------
function generateOperationsSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 7);
    const b = randInt(rng, 2, 6);
    const c = randInt(rng, 2, 5);
    const ans1 = a + b * c;

    const p = randInt(rng, 2, 6);
    const q = randInt(rng, 1, 5);
    const m = randInt(rng, 2, 4);
    const ans2 = (p + q) * m;

    const den = pick(rng, [5, 7, 9]);
    const n1 = randInt(rng, 1, Math.floor(den / 2));
    const n2 = randInt(rng, 1, den - n1 - 1);

    const k = randInt(rng, 3, 8);
    const r = randInt(rng, 2, 5);
    const ans4 = k * k - r;

    return [
      makeMcqStep(
        rng,
        `ops-d${day}-s1`,
        `Evaluate the expression using the order of operations: $$${a} + ${b} \\times ${c}$$`,
        `$${ans1}$`,
        [`$${(a + b) * c}$`, `$${a + b + c}$`, `$${a * b + c}$`],
        'Multiply before adding: compute the product first, then add.',
        `Multiplication comes before addition: $${b} \\times ${c} = ${b * c}$, and $${a} + ${b * c} = ${ans1}$.`,
      ),
      {
        id: `ops-d${day}-s2`,
        type: 'math_input',
        prompt: `Parentheses override standard precedence. Compute: $$(${p} + ${q}) \\times ${m}$$`,
        hint: `Add $${p} + ${q} = ${p + q}$ inside the parentheses first, then multiply by $${m}$.`,
        explanation: `Inside the parentheses, $${p} + ${q} = ${p + q}$. Multiplying by $${m}$ gives $${ans2}$.`,
        config: { placeholder: 'Enter an integer', solutionLatex: String(ans2) },
      },
      makeMcqStep(
        rng,
        `ops-d${day}-s3`,
        `Add the fractions with a common denominator: $$\\frac{${n1}}{${den}} + \\frac{${n2}}{${den}}$$`,
        `$\\frac{${n1 + n2}}{${den}}$`,
        [
          `$\\frac{${n1 + n2}}{${den * 2}}$`,
          `$\\frac{${n1 * n2}}{${den}}$`,
          `$\\frac{${n1 + n2 + 1}}{${den}}$`,
        ],
        'When denominators match, add only the numerators and keep the denominator unchanged.',
        `Adding numerators gives $${n1} + ${n2} = ${n1 + n2}$ over the shared denominator $${den}$: $\\frac{${n1 + n2}}{${den}}$.`,
      ),
      {
        id: `ops-d${day}-s4`,
        type: 'math_input',
        prompt: `Evaluate the exponent before subtracting: $$${k}^2 - ${r}$$`,
        hint: `Square $${k}$ first ($${k} \\times ${k} = ${k * k}$), then subtract $${r}$.`,
        explanation: `$${k}^2 = ${k * k}$, and $${k * k} - ${r} = ${ans4}$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: String(ans4) },
      },
    ];
  }

  if (tier === 2) {
    const a = randInt(rng, 3, 8);
    const b = randInt(rng, 2, 5);
    const c = randInt(rng, 5, 9);
    const d = randInt(rng, 1, 3);
    const ans1 = a - b * (c - d);

    const n1 = randInt(rng, 1, 3);
    const n2 = randInt(rng, 1, 2);
    const fracAns = formatFractionLatex(n1 * 3 + n2 * 2, 6);

    const neg = randInt(rng, 2, 5);
    const mult = randInt(rng, 3, 6);
    const add = randInt(rng, 4, 12);
    const ans3 = -neg * mult + add;

    const base = randInt(rng, 2, 4);
    const sub = randInt(rng, 1, 5);
    const ans4 = 2 * base * base - sub;

    return [
      {
        id: `ops-d${day}-s1`,
        type: 'math_input',
        prompt: `Watch the negative sign as you evaluate: $$${a} - ${b}(${c} - ${d})$$`,
        hint: `Compute $(${c} - ${d}) = ${c - d}$, multiply by $${b}$, and subtract from $${a}$.`,
        explanation: `$(${c} - ${d}) = ${c - d}$, then $${b} \\times ${c - d} = ${b * (c - d)}$, and $${a} - ${b * (c - d)} = ${ans1}$.`,
        config: { placeholder: 'Enter exact integer', solutionLatex: String(ans1) },
      },
      makeMcqStep(
        rng,
        `ops-d${day}-s2`,
        `Add these unlike fractions and simplify: $$\\frac{${n1}}{2} + \\frac{${n2}}{3}$$`,
        `$${fracAns}$`,
        [
          `$\\frac{${n1 + n2}}{5}$`,
          `$\\frac{${n1 + n2}}{6}$`,
          `$${formatFractionLatex(n1 * 2 + n2 * 3, 6)}$`,
        ],
        'Convert both fractions to denominator $6$: multiply $\\frac{a}{2}$ by $\\frac{3}{3}$ and $\\frac{b}{3}$ by $\\frac{2}{2}$.',
        `With denominator $6$, $\\frac{${n1 * 3}}{6} + \\frac{${n2 * 2}}{6} = \\frac{${n1 * 3 + n2 * 2}}{6} = ${fracAns}$.`,
      ),
      {
        id: `ops-d${day}-s3`,
        type: 'math_input',
        prompt: `Evaluate the signed product and sum: $$(-${neg}) \\times ${mult} + ${add}$$`,
        hint: `A negative times a positive is negative: $(-${neg}) \\times ${mult} = ${-neg * mult}$.`,
        explanation: `$(-${neg}) \\times ${mult} = ${-neg * mult}$, and $${-neg * mult} + ${add} = ${ans3}$.`,
        config: { placeholder: 'Enter integer', solutionLatex: String(ans3) },
      },
      makeMcqStep(
        rng,
        `ops-d${day}-s4`,
        `What is the exact value of $$2 \\cdot ${base}^2 - ${sub}$$`,
        `$${ans4}$`,
        [
          `$${(2 * base) ** 2 - sub}$`,
          `$${2 * (base ** 2 - sub)}$`,
          `$${2 * base - sub}$`,
        ],
        'The exponent applies only to the base immediately before it, not to the coefficient $2$.',
        `Square first: $${base}^2 = ${base * base}$. Multiply by $2$ to get $${2 * base * base}$, then subtract $${sub}$ for $${ans4}$.`,
      ),
    ];
  }

  // Tiers 3, 4, 5+ scale progressively with nested brackets, modular arithmetic, and rational simplification
  const shift = (tier - 2) * 2 + scale;
  const a = randInt(rng, 2 + shift, 5 + shift);
  const b = randInt(rng, 2, 4 + Math.min(3, shift));
  const c = randInt(rng, 3, 6 + shift);
  const ans1 = a * a - b * (c - 2);

  const mod = pick(rng, [5, 7, 9, 11]);
  const big = randInt(rng, 25 + shift * 5, 65 + shift * 8);
  const rem = big % mod;

  const numA = randInt(rng, 2, 5 + scale);
  const numB = randInt(rng, 2, 5 + scale);
  const den1 = pick(rng, [3, 4, 5]);
  const den2 = den1 + 1;
  const ratAns = formatFractionLatex(numA * den2 - numB * den1, den1 * den2);

  const x = randInt(rng, 2, 4 + Math.min(2, scale));
  const y = randInt(rng, 1, 3 + Math.min(2, scale));
  const ans4 = (x + y) ** 2 - (x - y) ** 2; // Always equals 4xy

  return [
    {
      id: `ops-d${day}-s1`,
      type: 'math_input',
      prompt: `Evaluate carefully following full precedence: $$${a}^2 - ${b}(${c} - 2)$$`,
      hint: `Compute $${a}^2 = ${a * a}$ and $(${c} - 2) = ${c - 2}$, multiply by $${b}$, then subtract.`,
      explanation: `$${a}^2 = ${a * a}$ and $${b} \\times ${c - 2} = ${b * (c - 2)}$, leaving $${a * a} - ${b * (c - 2)} = ${ans1}$.`,
      config: { placeholder: 'Enter exact integer', solutionLatex: String(ans1) },
    },
    makeMcqStep(
      rng,
      `ops-d${day}-s2`,
      `What is the remainder when $${big}$ is divided by $${mod}$ (i.e., $${big} \\bmod ${mod}$)?`,
      `$${rem}$`,
      [
        `$${(rem + 1) % mod}$`,
        `$${(rem + 2) % mod}$`,
        `$${(rem + mod - 1) % mod}$`,
      ],
      `Find the largest multiple of $${mod}$ that does not exceed $${big}$, then subtract it from $${big}$.`,
      `Since $${mod} \\times ${Math.floor(big / mod)} = ${Math.floor(big / mod) * mod}$, the remainder is $${big} - ${Math.floor(big / mod) * mod} = ${rem}$.`,
    ),
    {
      id: `ops-d${day}-s3`,
      type: 'math_input',
      prompt: `Compute and enter the exact fraction (use \`/\` for division): $$\\frac{${numA}}{${den1}} - \\frac{${numB}}{${den2}}$$`,
      hint: `Use the common denominator $${den1 * den2}$: $\\frac{${numA * den2} - ${numB * den1}}{${den1 * den2}}$.`,
      explanation: `$\\frac{${numA * den2} - ${numB * den1}}{${den1 * den2}} = ${ratAns}$.`,
      config: { placeholder: 'e.g. 5/12', solutionLatex: ratAns },
    },
    {
      id: `ops-d${day}-s4`,
      type: 'math_input',
      prompt: `Use either direct evaluation or the identity $(u+v)^2 - (u-v)^2 = 4uv$: $$(${x} + ${y})^2 - (${x} - ${y})^2$$`,
      hint: `Compute $${x + y}^2 - ${x - y}^2$, or simply evaluate $4 \\cdot ${x} \\cdot ${y}$.`,
      explanation: `Both $(${x + y})^2 - (${x - y})^2 = ${(x + y) ** 2} - ${(x - y) ** 2}$ and $4(${x})(${y})$ equal $${ans4}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(ans4) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 2. ALGEBRA & BASIC GEOMETRY
// ---------------------------------------------------------------------------
function generateAlgebraGeometrySteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 5);
    const xSol = randInt(rng, 2, 7);
    const b = randInt(rng, 3, 9);
    const c = a * xSol + b;

    const ang1 = randInt(rng, 35, 70);
    const ang2 = randInt(rng, 40, 75);
    const ang3 = 180 - ang1 - ang2;

    const w = randInt(rng, 4, 9);
    const h = randInt(rng, 3, 7);

    const targetB = randInt(rng, 1, 2);

    return [
      {
        id: `alg-d${day}-s1`,
        type: 'math_input',
        prompt: `Solve for $x$: $$${a}x + ${b} = ${c}$$`,
        hint: `Subtract $${b}$ from both sides to get $${a}x = ${c - b}$, then divide by $${a}$.`,
        explanation: `Subtracting $${b}$ yields $${a}x = ${c - b}$. Dividing by $${a}$ gives $x = ${xSol}$.`,
        config: { placeholder: 'Enter value of x', solutionLatex: String(xSol) },
      },
      makeMcqStep(
        rng,
        `alg-d${day}-s2`,
        `Two interior angles of a triangle measure $${ang1}^\\circ$ and $${ang2}^\\circ$. What is the third angle?`,
        `$${ang3}^\\circ$`,
        [`$${ang3 + 10}^\\circ$`, `$${Math.abs(ang1 - ang2)}^\\circ$`, `$${ang3 - 10}^\\circ$`],
        'The three interior angles of any triangle always sum to $180^\\circ$.',
        `Subtract the known angles from $180^\\circ$: $180^\\circ - (${ang1}^\\circ + ${ang2}^\\circ) = ${ang3}^\\circ$.`,
      ),
      {
        id: `alg-d${day}-s3`,
        type: 'interactive_graph',
        prompt: `Drag the blue control point so the line $y = x + b$ passes through $(0, ${targetB})$, matching $$y = x + ${targetB}$$`,
        hint: `Move the point directly to the $y$-intercept $(0, ${targetB})$ so the line shifts up to cross the $y$-axis at $${targetB}$.`,
        explanation: `Placing the control point at $(0, ${targetB})$ sets the $y$-intercept to $${targetB}$, producing $y = x + ${targetB}$.`,
        config: {
          targetPoint: [0, targetB],
          initialPoint: [2, -1],
          tolerance: 0.4,
          functionType: 'linear',
        },
      },
      {
        id: `alg-d${day}-s4`,
        type: 'math_input',
        prompt: `A rectangle has width $${w}$ and height $${h}$. What is its **area**?`,
        hint: 'Area of a rectangle equals $\\text{width} \\times \\text{height}$.',
        explanation: `$\\text{Area} = ${w} \\times ${h} = ${w * h}$.`,
        config: { placeholder: 'Enter area', solutionLatex: String(w * h) },
      },
    ];
  }

  if (tier === 2) {
    const a = randInt(rng, 4, 8);
    const c = randInt(rng, 1, 3);
    const xSol = randInt(rng, 2, 6);
    const b = randInt(rng, 2, 7);
    const d = (a - c) * xSol + b;

    const k = pick(rng, [1, 2, 3]);
    const leg1 = 3 * k;
    const leg2 = 4 * k;
    const hyp = 5 * k;

    const r = randInt(rng, 2, 6);
    const targetPt: [number, number] = [1, -1];

    return [
      {
        id: `alg-d${day}-s1`,
        type: 'math_input',
        prompt: `Solve the equation with variables on both sides: $$${a}x - ${b} = ${c}x + ${d - 2 * b}$$`,
        hint: `Collect $x$ terms on the left ($${a - c}x$) and constants on the right ($${d - b}$).`,
        explanation: `Subtracting $${c}x$ and adding $${b}$ gives $${a - c}x = ${(a - c) * xSol}$, so $x = ${xSol}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(xSol) },
      },
      {
        id: `alg-d${day}-s2`,
        type: 'math_input',
        prompt: `A right triangle has legs of length $${leg1}$ and $${leg2}$. Use the Pythagorean theorem to find the hypotenuse $c$.`,
        hint: `Compute $c = \\sqrt{${leg1}^2 + ${leg2}^2} = \\sqrt{${leg1 * leg1 + leg2 * leg2}}$.`,
        explanation: `$${leg1}^2 + ${leg2}^2 = ${leg1 * leg1} + ${leg2 * leg2} = ${hyp * hyp}$, so $c = ${hyp}$.`,
        config: { placeholder: 'Enter hypotenuse', solutionLatex: String(hyp) },
      },
      {
        id: `alg-d${day}-s3`,
        type: 'interactive_graph',
        prompt: `Position the line so that it passes through $(1, -1)$, representing $$y = x - 2$$`,
        hint: `Move the blue point to $(1, -1)$ — notice that $1 - 2 = -1$ lies right on $y = x - 2$.`,
        explanation: `With the point at $(1, -1)$, the slope-$1$ line satisfies $y = (x - 1) - 1 = x - 2$.`,
        config: {
          targetPoint: targetPt,
          initialPoint: [-1, 2],
          tolerance: 0.4,
          functionType: 'linear',
        },
      },
      makeMcqStep(
        rng,
        `alg-d${day}-s4`,
        `A circle has radius $r = ${r}$. What is its exact area in terms of $\\pi$?`,
        `$${r * r}\\pi$`,
        [`$${2 * r}\\pi$`, `$${r}\\pi$`, `$${2 * r * r}\\pi$`],
        'Area of a circle is $A = \\pi r^2$, whereas circumference is $2\\pi r$.',
        `Squaring the radius gives $A = \\pi (${r})^2 = ${r * r}\\pi$.`,
      ),
    ];
  }

  // Tiers 3, 4, 5+
  const r1 = randInt(rng, 1, 4 + scale);
  const r2 = randInt(rng, r1 + 1, r1 + 4 + Math.min(3, scale));
  const sumB = -(r1 + r2);
  const prodC = r1 * r2;

  const xSys = randInt(rng, 2, 5 + scale);
  const ySys = randInt(rng, 1, 4 + scale);
  const s1 = xSys + ySys;
  const s2 = 2 * xSys - ySys;

  const dx = pick(rng, [3, 6, 5]);
  const dy = dx === 5 ? 12 : (dx / 3) * 4;
  const dist = Math.hypot(dx, dy);
  const x0 = randInt(rng, -2, 2);
  const y0 = randInt(rng, -2, 2);

  const coeff = randInt(rng, 2, 4 + scale);
  const offset = randInt(rng, 1, 5);

  return [
    {
      id: `alg-d${day}-s1`,
      type: 'math_input',
      prompt: `Factor and find the **larger** root of the quadratic: $$x^2 ${sumB}x + ${prodC} = 0$$`,
      hint: `Find two numbers that multiply to $${prodC}$ and add to $${-sumB}$.`,
      explanation: `Factoring gives $(x - ${r1})(x - ${r2}) = 0$, so the roots are $${r1}$ and $${r2}$. The larger root is $${r2}$.`,
      config: { placeholder: 'Enter larger root', solutionLatex: String(r2) },
    },
    {
      id: `alg-d${day}-s2`,
      type: 'math_input',
      prompt: `Solve the linear system for $x$: $$x + y = ${s1}, \\quad 2x - y = ${s2}$$`,
      hint: `Add the two equations together to eliminate $y$: $3x = ${s1 + s2}$.`,
      explanation: `Adding both equations cancels $y$, leaving $3x = ${s1 + s2}$, hence $x = ${xSys}$.`,
      config: { placeholder: 'Enter x', solutionLatex: String(xSys) },
    },
    {
      id: `alg-d${day}-s3`,
      type: 'math_input',
      prompt: `Find the Euclidean distance between $P(${x0}, ${y0})$ and $Q(${x0 + dx}, ${y0 + dy})$.`,
      hint: `Use $d = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2} = \\sqrt{${dx}^2 + ${dy}^2}$.`,
      explanation: `$d = \\sqrt{${dx}^2 + ${dy}^2} = \\sqrt{${dx * dx + dy * dy}} = ${dist}$.`,
      config: { placeholder: 'Enter distance', solutionLatex: String(dist) },
    },
    {
      id: `alg-d${day}-s4`,
      type: 'math_input',
      prompt: `Expand and simplify the algebraic expression: $$${coeff}(x + ${offset}) + ${offset}x$$`,
      hint: `Distribute $${coeff}$ into $(x + ${offset})$, then combine the $x$ terms.`,
      explanation: `$${coeff}x + ${coeff * offset} + ${offset}x = ${coeff + offset}x + ${coeff * offset}$.`,
      config: {
        placeholder: 'e.g. 5x + 6',
        solutionLatex: `${coeff + offset}x + ${coeff * offset}`,
      },
    },
  ];
}

// ---------------------------------------------------------------------------
// 3. EXPONENTIALS
// ---------------------------------------------------------------------------
function generateExponentialsSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const base = pick(rng, [2, 3]);
    const exp = base === 2 ? randInt(rng, 3, 5) : randInt(rng, 2, 3);
    const val = base ** exp;

    const m = randInt(rng, 2, 5);
    const n = randInt(rng, 2, 5);
    const zeroBase = randInt(rng, 5, 19);

    const k = randInt(rng, 2, 5);

    return [
      {
        id: `exp-d${day}-s1`,
        type: 'math_input',
        prompt: `Evaluate the integer power: $$${base}^{${exp}}$$`,
        hint: `Multiply $${base}$ by itself $${exp}$ times.`,
        explanation: `$${base}^{${exp}} = ${val}$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: String(val) },
      },
      makeMcqStep(
        rng,
        `exp-d${day}-s2`,
        `Simplify using the product rule of exponents: $$x^{${m}} \\cdot x^{${n}}$$`,
        `$x^{${m + n}}$`,
        [`$x^{${m * n}}$`, `$2x^{${m + n}}$`, `$x^{${Math.abs(m - n) + 1}}$`],
        'When multiplying powers with the same base, add the exponents.',
        `$x^{${m}} \\cdot x^{${n}} = x^{${m} + ${n}} = x^{${m + n}}$.`,
      ),
      makeMcqStep(
        rng,
        `exp-d${day}-s3`,
        `For any nonzero number, what is the value of $$${zeroBase}^0$$`,
        `$1$`,
        [`$0$`, `$${zeroBase}$`, `$-1$`],
        'By the quotient rule, $a^n / a^n = a^{n-n} = a^0 = 1$.',
        `Any nonzero base raised to the $0$th power equals $1$, so $${zeroBase}^0 = 1$.`,
      ),
      {
        id: `exp-d${day}-s4`,
        type: 'math_input',
        prompt: `Solve for $x$: $$2^x = ${2 ** k}$$`,
        hint: `Express $${2 ** k}$ as a power of $2$.`,
        explanation: `Since $${2 ** k} = 2^{${k}}$, equating exponents gives $x = ${k}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(k) },
      },
    ];
  }

  if (tier === 2) {
    const a = randInt(rng, 2, 4);
    const b = randInt(rng, 2, 4);
    const top = randInt(rng, 6, 10);
    const bot = randInt(rng, 2, 4);
    const shift = randInt(rng, 1, 3);
    const targetExp = randInt(rng, 3, 5);
    const initPop = randInt(rng, 3, 8);
    const hours = randInt(rng, 2, 4);

    return [
      makeMcqStep(
        rng,
        `exp-d${day}-s1`,
        `Simplify the power of a power: $$(x^{${a}})^{${b}}$$`,
        `$x^{${a * b}}$`,
        [`$x^{${a + b}}$`, `$x^{${a ** b}}$`, `$${b}x^{${a}}$`],
        'When raising a power to another power, multiply the exponents.',
        `$(x^{${a}})^{${b}} = x^{${a} \\cdot ${b}} = x^{${a * b}}$.`,
      ),
      {
        id: `exp-d${day}-s2`,
        type: 'math_input',
        prompt: `Simplify the quotient of powers: $$\\frac{2^{${top}}}{2^{${bot}}}$$`,
        hint: `Subtract exponents: $2^{${top} - ${bot}} = 2^{${top - bot}}$.`,
        explanation: `$\\frac{2^{${top}}}{2^{${bot}}} = 2^{${top - bot}} = ${2 ** (top - bot)}$.`,
        config: {
          placeholder: 'Enter exact value',
          solutionLatex: String(2 ** (top - bot)),
        },
      },
      {
        id: `exp-d${day}-s3`,
        type: 'math_input',
        prompt: `Solve the exponential equation for $x$: $$2^{x + ${shift}} = ${2 ** targetExp}$$`,
        hint: `Rewrite $${2 ** targetExp} = 2^{${targetExp}}$ and solve $x + ${shift} = ${targetExp}$.`,
        explanation: `Since $2^{x + ${shift}} = 2^{${targetExp}}$, we get $x = ${targetExp} - ${shift} = ${targetExp - shift}$.`,
        config: {
          placeholder: 'Enter x',
          solutionLatex: String(targetExp - shift),
        },
      },
      {
        id: `exp-d${day}-s4`,
        type: 'math_input',
        prompt: `A colony starts with $${initPop}$ cells and **doubles** every hour ($P(t) = ${initPop} \\cdot 2^t$). How many cells exist after $t = ${hours}$ hours?`,
        hint: `Compute $${initPop} \\times 2^{${hours}} = ${initPop} \\times ${2 ** hours}$.`,
        explanation: `$P(${hours}) = ${initPop} \\cdot 2^{${hours}} = ${initPop} \\cdot ${2 ** hours} = ${initPop * 2 ** hours}$.`,
        config: {
          placeholder: 'Enter cell count',
          solutionLatex: String(initPop * 2 ** hours),
        },
      },
    ];
  }

  // Tiers 3, 4, 5+ (negative/fractional exponents & logarithms)
  const negExp = randInt(rng, 2, 3);
  const negBase = pick(rng, [2, 3]);
  const fracAns = formatFractionLatex(1, negBase ** negExp);

  const sq = pick(rng, [4, 9, 16, 25, 36]);
  const rootVal = Math.sqrt(sq);

  const logBase = pick(rng, [2, 3, 5]);
  const logK = randInt(rng, 2, 4 + Math.min(2, scale));
  const logArg = logBase ** logK;

  const multA = randInt(rng, 2, 4 + scale);
  const solX = randInt(rng, 2, 4);
  const rhs = multA * 3 ** solX;

  return [
    {
      id: `exp-d${day}-s1`,
      type: 'math_input',
      prompt: `Evaluate the negative exponent as an exact fraction: $$${negBase}^{-${negExp}}$$`,
      hint: `Recall $a^{-n} = \\frac{1}{a^n}$, so compute $\\frac{1}{${negBase}^{${negExp}}}$.`,
      explanation: `$${negBase}^{-${negExp}} = \\frac{1}{${negBase}^{${negExp}}} = ${fracAns}$.`,
      config: { placeholder: 'e.g. 1/8', solutionLatex: fracAns },
    },
    {
      id: `exp-d${day}-s2`,
      type: 'math_input',
      prompt: `Evaluate the fractional power: $$${sq}^{3/2}$$`,
      hint: `Take the square root first ($${sq}^{1/2} = ${rootVal}$), then cube the result.`,
      explanation: `$${sq}^{3/2} = (\\sqrt{${sq}})^3 = ${rootVal}^3 = ${rootVal ** 3}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(rootVal ** 3) },
    },
    {
      id: `exp-d${day}-s3`,
      type: 'math_input',
      prompt: `Evaluate the logarithm: $$\\log_{${logBase}}(${logArg})$$`,
      hint: `Ask: to what power must you raise $${logBase}$ to obtain $${logArg}$?`,
      explanation: `Because $${logBase}^{${logK}} = ${logArg}$, we have $\\log_{${logBase}}(${logArg}) = ${logK}$.`,
      config: { placeholder: 'Enter exponent', solutionLatex: String(logK) },
    },
    makeMcqStep(
      rng,
      `exp-d${day}-s4`,
      `Solve for $x$: $$${multA} \\cdot 3^x = ${rhs}$$`,
      `$x = ${solX}$`,
      [`$x = ${solX + 1}$`, `$x = ${solX - 1}$`, `$x = ${solX + 2}$`],
      `Divide both sides by $${multA}$ first to isolate $3^x = ${3 ** solX}$.`,
      `Dividing by $${multA}$ gives $3^x = ${3 ** solX} = 3^{${solX}}$, so $x = ${solX}$.`,
    ),
  ];
}

// ---------------------------------------------------------------------------
// 4. FUNCTIONS (Includes Interactive Parabola Vertex Graphs!)
// ---------------------------------------------------------------------------
function generateFunctionsSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, 6);
    const xIn = randInt(rng, 2, 5);
    const h = randInt(rng, 1, 3);
    const k = randInt(rng, -2, 2);
    const kStr = k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`;

    return [
      {
        id: `fn-d${day}-s1`,
        type: 'math_input',
        prompt: `Given the linear function $f(x) = ${a}x + ${b}$, evaluate $$f(${xIn})$$`,
        hint: `Substitute $x = ${xIn}$ directly into $${a}x + ${b}$.`,
        explanation: `$f(${xIn}) = ${a}(${xIn}) + ${b} = ${a * xIn + b}$.`,
        config: { placeholder: 'Enter f(x)', solutionLatex: String(a * xIn + b) },
      },
      makeMcqStep(
        rng,
        `fn-d${day}-s2`,
        `A parabola in vertex form is written as $$y = (x - h)^2 + k$$ Compared to $y = x^2$, how does $y = (x - 3)^2 + 2$ shift?`,
        '3 units right and 2 units up',
        [
          '3 units left and 2 units up',
          '3 units right and 2 units down',
          '2 units right and 3 units up',
        ],
        'Find the value of $x$ that makes $(x - 3) = 0$; that gives the horizontal shift $h = 3$.',
        'Setting $x - 3 = 0$ shifts the vertex $3$ units right, and $+2$ lifts it $2$ units up to $(3, 2)$.',
      ),
      {
        id: `fn-d${day}-s3`,
        type: 'interactive_graph',
        prompt: `Drag the blue vertex point so that the parabola matches: $$y = (x - ${h})^2 ${k === 0 ? '' : kStr}$$`,
        hint: `Compare to $y = (x - h)^2 + k$: set $h = ${h}$ and $k = ${k}$, placing the vertex at $(${h}, ${k})$.`,
        explanation: `With vertex $(${h}, ${k})$, the parabola matches $y = (x - ${h})^2 ${k === 0 ? '' : kStr}$.`,
        config: {
          targetPoint: [h, k],
          initialPoint: [-1, 2],
          tolerance: 0.35,
          functionType: 'quadratic',
        },
      },
      makeMcqStep(
        rng,
        `fn-d${day}-s4`,
        `What is the **minimum value** of $y = (x - 2)^2 - 1$?`,
        `$y = -1$, at $x = 2$`,
        [`$y = 0$, at $x = 1$`, `$y = 2$, at $x = -1$`, `$y = -2$, at $x = 0$`],
        'Since $(x - 2)^2 \\ge 0$ for all real $x$, the minimum occurs when $(x - 2)^2 = 0$.',
        'When $x = 2$, $(x - 2)^2 = 0$, yielding the minimum value $y = -1$.',
      ),
    ];
  }

  // Tiers 2–5+: composition, vertex dragging, roots, inverses, domain restrictions
  const h = randInt(rng, 1, 3);
  const k = pick(rng, [-1, -2]);
  const targetPoint: [number, number] = [h, k];
  const initPoint: [number, number] = [-1, 2];

  const m = randInt(rng, 2, 4 + scale);
  const c = randInt(rng, 1, 5 + scale);
  const gAdd = randInt(rng, 2, 5);
  const xVal = randInt(rng, 1, 4);
  const compVal = m * (xVal + gAdd) + c;

  const shiftRoot = randInt(rng, 1, 3 + scale);
  const sqRadius = pick(rng, [1, 2, 3]);
  const largerRoot = shiftRoot + sqRadius;

  const invA = randInt(rng, 2, 5);
  const invB = randInt(rng, 1, 6);
  const invOut = randInt(rng, 2, 6);
  const invY = invA * invOut + invB;

  return [
    {
      id: `fn-d${day}-s1`,
      type: 'interactive_graph',
      prompt: `Position the vertex of the parabola to match: $$y = (x - ${h})^2 - ${Math.abs(k)}$$`,
      hint: `Read $h = ${h}$ and $k = ${k}$ directly from vertex form and place the vertex at $(${h}, ${k})$.`,
      explanation: `Placing the vertex at $(${h}, ${k})$ produces $y = (x - ${h})^2 - ${Math.abs(k)}$.`,
      config: {
        targetPoint,
        initialPoint: initPoint,
        tolerance: tier >= 4 ? 0.25 : 0.35,
        functionType: 'quadratic',
      },
    },
    {
      id: `fn-d${day}-s2`,
      type: 'math_input',
      prompt: `Find the **larger** root ($x$-intercept) of: $$(x - ${shiftRoot})^2 - ${sqRadius * sqRadius} = 0$$`,
      hint: `Add $${sqRadius * sqRadius}$ to both sides and take the square root: $x - ${shiftRoot} = \\pm ${sqRadius}$.`,
      explanation: `From $x - ${shiftRoot} = \\pm ${sqRadius}$, the roots are $${shiftRoot - sqRadius}$ and $${largerRoot}$. The larger root is $${largerRoot}$.`,
      config: { placeholder: 'Enter larger root', solutionLatex: String(largerRoot) },
    },
    {
      id: `fn-d${day}-s3`,
      type: 'math_input',
      prompt: `Let $f(x) = ${m}x + ${c}$ and $g(x) = x + ${gAdd}$. Evaluate the composition $$f(g(${xVal}))$$`,
      hint: `First find $g(${xVal}) = ${xVal + gAdd}$, then plug that result into $f$.`,
      explanation: `$g(${xVal}) = ${xVal + gAdd}$, and $f(${xVal + gAdd}) = ${m}(${xVal + gAdd}) + ${c} = ${compVal}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(compVal) },
    },
    {
      id: `fn-d${day}-s4`,
      type: 'math_input',
      prompt: `If $f(x) = ${invA}x + ${invB}$, find the inverse evaluation $$f^{-1}(${invY})$$`,
      hint: `Solve $f(x) = ${invY}$, i.e., $${invA}x + ${invB} = ${invY}$.`,
      explanation: `Since $${invA}(${invOut}) + ${invB} = ${invY}$, we have $f^{-1}(${invY}) = ${invOut}$.`,
      config: { placeholder: 'Enter inverse value', solutionLatex: String(invOut) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 5. TRIGONOMETRY
// ---------------------------------------------------------------------------
function generateTrigonometrySteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;

  if (tier === 1) {
    const degChoices = [
      { deg: 90, rad: '\\frac{\\pi}{2}', wrong: ['\\frac{\\pi}{4}', '\\pi', '\\frac{\\pi}{3}'] },
      { deg: 180, rad: '\\pi', wrong: ['\\frac{\\pi}{2}', '2\\pi', '\\frac{3\\pi}{2}'] },
      { deg: 60, rad: '\\frac{\\pi}{3}', wrong: ['\\frac{\\pi}{6}', '\\frac{\\pi}{4}', '\\frac{2\\pi}{3}'] },
      { deg: 45, rad: '\\frac{\\pi}{4}', wrong: ['\\frac{\\pi}{3}', '\\frac{\\pi}{6}', '\\frac{\\pi}{2}'] },
    ];
    const chosen = pick(rng, degChoices);

    return [
      makeMcqStep(
        rng,
        `trig-d${day}-s1`,
        `In a right triangle with opposite side $3$, adjacent side $4$, and hypotenuse $5$, what is $\\sin(\\theta)$?`,
        `$\\frac{3}{5}$`,
        [`$\\frac{4}{5}$`, `$\\frac{3}{4}$`, `$\\frac{5}{3}$`],
        'Recall SOH-CAH-TOA: $\\sin(\\theta) = \\frac{\\text{opposite}}{\\text{hypotenuse}}$.',
        `Opposite $= 3$ and hypotenuse $= 5$, so $\\sin(\\theta) = \\frac{3}{5}$.`,
      ),
      makeMcqStep(
        rng,
        `trig-d${day}-s2`,
        `Convert $${chosen.deg}^\\circ$ into exact radians:`,
        `$${chosen.rad}$`,
        chosen.wrong.map((w) => `$${w}$`),
        'Multiply degrees by $\\frac{\\pi}{180^\\circ}$ and reduce the fraction.',
        `$${chosen.deg}^\\circ \\times \\frac{\\pi}{180^\\circ} = ${chosen.rad}$.`,
      ),
      {
        id: `trig-d${day}-s3`,
        type: 'math_input',
        prompt: `On the unit circle, evaluate $$\\tan\\left(\\frac{\\pi}{4}\\right)$$`,
        hint: `At $45^\\circ = \\frac{\\pi}{4}$, $\\sin(\\theta) = \\cos(\\theta) = \\frac{\\sqrt{2}}{2}$, and $\\tan(\\theta) = \\frac{\\sin\\theta}{\\cos\\theta}$.`,
        explanation: `Because $\\sin(\\pi/4) = \\cos(\\pi/4)$, their ratio is $\\tan(\\pi/4) = 1$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: '1' },
      },
      makeMcqStep(
        rng,
        `trig-d${day}-s4`,
        `Using the Pythagorean identity, what does $\\sin^2(\\theta) + \\cos^2(\\theta)$ always equal?`,
        `$1$`,
        [`$0$`, `$2$`, `$\\tan(\\theta)$`],
        'Think of a point $(x, y) = (\\cos\\theta, \\sin\\theta)$ on the circle of radius $1$: $x^2 + y^2 = 1^2$.',
        'Every point on the unit circle satisfies $\\cos^2(\\theta) + \\sin^2(\\theta) = 1$.',
      ),
    ];
  }

  if (tier === 2) {
    const freq = randInt(rng, 2, 5);
    const amp = randInt(rng, 2, 6);
    const anglePick = pick(rng, [
      { expr: '\\sin\\left(\\frac{\\pi}{6}\\right)', sol: '1/2', explain: '$\\sin(\\pi/6) = \\sin(30^\\circ) = \\frac{1}{2}$.' },
      { expr: '\\cos\\left(\\frac{\\pi}{3}\\right)', sol: '1/2', explain: '$\\cos(\\pi/3) = \\cos(60^\\circ) = \\frac{1}{2}$.' },
    ]);

    return [
      {
        id: `trig-d${day}-s1`,
        type: 'math_input',
        prompt: `Evaluate the exact unit-circle value: $$${anglePick.expr}$$`,
        hint: 'Use the $30^\\circ\\text{-}60^\\circ\\text{-}90^\\circ$ triangle with side ratios $1 : \\sqrt{3} : 2$.',
        explanation: anglePick.explain,
        config: { placeholder: 'e.g. 1/2', solutionLatex: anglePick.sol },
      },
      makeMcqStep(
        rng,
        `trig-d${day}-s2`,
        `If $\\sin(\\theta) = \\frac{5}{13}$ and $\\theta$ is in Quadrant I, find $\\cos(\\theta)$.`,
        `$\\frac{12}{13}$`,
        [`$\\frac{8}{13}$`, `$\\frac{5}{12}$`, `$\\frac{13}{12}$`],
        'Apply $\\cos(\\theta) = \\sqrt{1 - \\sin^2(\\theta)}$ using the $5\\text{-}12\\text{-}13$ right triangle.',
        '$\\cos(\\theta) = \\sqrt{1 - \\frac{25}{169}} = \\sqrt{\\frac{144}{169}} = \\frac{12}{13}$.',
      ),
      {
        id: `trig-d${day}-s3`,
        type: 'math_input',
        prompt: `What is the **amplitude** of the wave $$y = -${amp}\\sin(${freq}x)$$`,
        hint: 'Amplitude is always positive: $|A|$ for $y = A\\sin(Bx)$.',
        explanation: `The amplitude is $|- ${amp}| = ${amp}$.`,
        config: { placeholder: 'Enter positive number', solutionLatex: String(amp) },
      },
      makeMcqStep(
        rng,
        `trig-d${day}-s4`,
        `What is the period of $y = \\cos(${freq}x)$?`,
        `$\\frac{2\\pi}{${freq}}$`,
        [`$${freq}\\pi$`, `$\\frac{\\pi}{${freq}}$`, `$2\\pi$`],
        'For $\\cos(Bx)$, the period is $T = \\frac{2\\pi}{|B|}$.',
        `Dividing the base period $2\\pi$ by $B = ${freq}$ gives $\\frac{2\\pi}{${freq}}$.`,
      ),
    ];
  }

  // Tiers 3, 4, 5+ (identities, double-angle, exact radian combinations)
  const k = randInt(rng, 2, 4 + Math.max(0, day - 4));
  const radCoeff = pick(rng, [2, 4, 6]);
  const degVal = radCoeff * 30;
  const sin2Val = formatFractionLatex(2 * 3 * 4, 25); // 24/25

  return [
    {
      id: `trig-d${day}-s1`,
      type: 'math_input',
      prompt: `Given $\\sin(\\theta) = \\frac{3}{5}$ and $\\cos(\\theta) = \\frac{4}{5}$, use the double-angle formula to compute $$\\sin(2\\theta)$$`,
      hint: 'Use the double-angle identity $\\sin(2\\theta) = 2\\sin(\\theta)\\cos(\\theta)$.',
      explanation: `$\\sin(2\\theta) = 2\\left(\\frac{3}{5}\\right)\\left(\\frac{4}{5}\\right) = \\frac{24}{25}$.`,
      config: { placeholder: 'e.g. 24/25', solutionLatex: sin2Val },
    },
    {
      id: `trig-d${day}-s2`,
      type: 'math_input',
      prompt: `Simplify completely using trig identities: $$${k}\\sin^2(x) + ${k}\\cos^2(x)$$`,
      hint: `Factor out $${k}$ and apply $\\sin^2(x) + \\cos^2(x) = 1$.`,
      explanation: `$${k}(\\sin^2 x + \\cos^2 x) = ${k}(1) = ${k}$.`,
      config: { placeholder: 'Enter simplified value', solutionLatex: String(k) },
    },
    {
      id: `trig-d${day}-s3`,
      type: 'math_input',
      prompt: `Convert $${degVal}^\\circ$ to radians in terms of $\\pi$ (use \`\\pi\` and \`/\`).`,
      hint: `Compute $\\frac{${degVal}}{180}\\pi$ and reduce the fraction.`,
      explanation: `$${degVal}^\\circ = ${formatFractionLatex(degVal, 180)}\\pi$.`,
      config: {
        placeholder: 'e.g. 2\\pi/3',
        solutionLatex: `${formatFractionLatex(degVal, 180)}\\pi`,
      },
    },
    makeMcqStep(
      rng,
      `trig-d${day}-s4`,
      `Evaluate the exact double-angle cosine $\\cos(2\\theta)$ when $\\sin(\\theta) = \\frac{1}{2}$:`,
      `$\\frac{1}{2}$`,
      [`$\\frac{3}{4}$`, `$0$`, `$-\\frac{1}{2}$`],
      'Use $\\cos(2\\theta) = 1 - 2\\sin^2(\\theta)$.',
      `$\\cos(2\\theta) = 1 - 2\\left(\\frac{1}{2}\\right)^2 = 1 - \\frac{1}{2} = \\frac{1}{2}$.`,
    ),
  ];
}

// ---------------------------------------------------------------------------
// 6. SEQUENCES & SERIES
// ---------------------------------------------------------------------------
function generateSequencesSeriesSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a1 = randInt(rng, 2, 7);
    const d = randInt(rng, 2, 6);
    const nextTerm = a1 + 4 * d;

    const g1 = randInt(rng, 2, 4);
    const r = pick(rng, [2, 3]);
    const g4 = g1 * r ** 3;

    const n = randInt(rng, 4, 7);
    const sumN = (n * (n + 1)) / 2;

    return [
      {
        id: `seq-d${day}-s1`,
        type: 'math_input',
        prompt: `Find the next term in the arithmetic sequence: $$${a1},\\; ${a1 + d},\\; ${a1 + 2 * d},\\; ${a1 + 3 * d},\\; \\text{?}$$`,
        hint: `Each term increases by the common difference $d = ${d}$.`,
        explanation: `Adding $d = ${d}$ to $${a1 + 3 * d}$ gives $${nextTerm}$.`,
        config: { placeholder: 'Enter next term', solutionLatex: String(nextTerm) },
      },
      {
        id: `seq-d${day}-s2`,
        type: 'math_input',
        prompt: `Find the $4$th term of the geometric sequence starting at $a_1 = ${g1}$ with ratio $r = ${r}$:`,
        hint: `Use $a_4 = a_1 \\cdot r^3 = ${g1} \\cdot ${r}^3$.`,
        explanation: `$a_4 = ${g1} \\times ${r ** 3} = ${g4}$.`,
        config: { placeholder: 'Enter 4th term', solutionLatex: String(g4) },
      },
      {
        id: `seq-d${day}-s3`,
        type: 'math_input',
        prompt: `Evaluate the finite sigma sum: $$\\sum_{k=1}^{${n}} k$$`,
        hint: `Use Gauss's formula $\\frac{n(n+1)}{2}$ with $n = ${n}$.`,
        explanation: `$\\frac{${n}(${n + 1})}{2} = ${sumN}$.`,
        config: { placeholder: 'Enter sum', solutionLatex: String(sumN) },
      },
      makeMcqStep(
        rng,
        `seq-d${day}-s4`,
        `Which formula gives the $n$-th term of an arithmetic sequence with first term $a_1$ and difference $d$?`,
        `$a_n = a_1 + (n - 1)d$`,
        [`$a_n = a_1 + nd$`, `$a_n = a_1 \\cdot d^{n-1}$`, `$a_n = (a_1 + d)n$`],
        'Test $n = 1$: the formula must return $a_1$, which means $d$ is added $0$ times at $n = 1$.',
        'Stepping from $a_1$ to $a_n$ takes $(n - 1)$ steps of size $d$, giving $a_n = a_1 + (n - 1)d$.',
      ),
    ];
  }

  // Tiers 2–5+: partial sums, infinite geometric series, alternating ratios
  const a1 = randInt(rng, 3, 9 + scale);
  const d = randInt(rng, 2, 5 + scale);
  const nTerm = randInt(rng, 8, 12 + scale);
  const an = a1 + (nTerm - 1) * d;

  const sN = randInt(rng, 6, 10);
  const sLast = a1 + (sN - 1) * d;
  const arithSum = (sN * (a1 + sLast)) / 2;

  const infA1 = pick(rng, [3, 6, 9, 12]) + scale * 3;
  const infRatioDen = pick(rng, [2, 3, 4]); // r = 1/den -> 1/(1 - 1/den) = den/(den - 1)
  const infAns = formatFractionLatex(infA1 * infRatioDen, infRatioDen - 1);

  const sqN = randInt(rng, 3, 5);
  const sqSum = (sqN * (sqN + 1) * (2 * sqN + 1)) / 6;

  return [
    {
      id: `seq-d${day}-s1`,
      type: 'math_input',
      prompt: `An arithmetic sequence has $a_1 = ${a1}$ and $d = ${d}$. Find $a_{${nTerm}}$.`,
      hint: `Compute $a_{${nTerm}} = ${a1} + (${nTerm} - 1)(${d})$.`,
      explanation: `$a_{${nTerm}} = ${a1} + ${nTerm - 1} \\times ${d} = ${an}$.`,
      config: { placeholder: 'Enter term value', solutionLatex: String(an) },
    },
    {
      id: `seq-d${day}-s2`,
      type: 'math_input',
      prompt: `Find the sum of the first $${sN}$ terms of the arithmetic sequence with $a_1 = ${a1}$ and $a_{${sN}} = ${sLast}$.`,
      hint: `Use $S_n = \\frac{n}{2}(a_1 + a_n) = \\frac{${sN}}{2}(${a1} + ${sLast})$.`,
      explanation: `$S_{${sN}} = \\frac{${sN}}{2}(${a1 + sLast}) = ${arithSum}$.`,
      config: { placeholder: 'Enter partial sum', solutionLatex: String(arithSum) },
    },
    {
      id: `seq-d${day}-s3`,
      type: 'math_input',
      prompt: `Evaluate the convergent infinite geometric series: $$\\sum_{k=0}^{\\infty} ${infA1}\\left(\\frac{1}{${infRatioDen}}\\right)^k$$`,
      hint: `Use $S_\\infty = \\frac{a_1}{1 - r}$ with $a_1 = ${infA1}$ and $r = \\frac{1}{${infRatioDen}}$.`,
      explanation: `$S_\\infty = \\frac{${infA1}}{1 - 1/${infRatioDen}} = ${infA1} \\cdot \\frac{${infRatioDen}}{${infRatioDen - 1}} = ${infAns}$.`,
      config: { placeholder: 'Enter exact number or fraction', solutionLatex: infAns },
    },
    {
      id: `seq-d${day}-s4`,
      type: 'math_input',
      prompt: `Compute the sum of squares: $$\\sum_{k=1}^{${sqN}} k^2$$`,
      hint: `Add $1^2 + 2^2 + \\cdots + ${sqN}^2$ (or use $\\frac{n(n+1)(2n+1)}{6}$).`,
      explanation: `Summing the first $${sqN}$ squares yields $${sqSum}$.`,
      config: { placeholder: 'Enter exact sum', solutionLatex: String(sqSum) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 7. COMPLEX NUMBERS
// ---------------------------------------------------------------------------
function generateComplexNumbersSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 1, 5);
    const c = randInt(rng, 1, 5);
    const d = randInt(rng, 2, 6);

    const pwr = pick(rng, [2, 3, 4]);
    const pwrAns = pwr === 2 ? '-1' : pwr === 3 ? '-i' : '1';

    return [
      makeMcqStep(
        rng,
        `cmp-d${day}-s1`,
        `Add the two complex numbers: $$(${a} + ${b}i) + (${c} + ${d}i)$$`,
        `$${a + c} + ${b + d}i$`,
        [
          `$${a + b} + ${c + d}i$`,
          `$${a + c} + ${b * d}i$`,
          `$${a * c - b * d} + ${b + d}i$`,
        ],
        'Combine real parts together and imaginary parts together separately.',
        `Real part: $${a} + ${c} = ${a + c}$. Imaginary part: $${b} + ${d} = ${b + d}$, giving $${a + c} + ${b + d}i$.`,
      ),
      makeMcqStep(
        rng,
        `cmp-d${day}-s2`,
        `Using $i^2 = -1$, simplify $$i^{${pwr}}$$`,
        `$${pwrAns}$`,
        ['$i$', '$-i$', '$1$', '$-1$'].filter((x) => x !== `$${pwrAns}$`),
        'Powers of $i$ cycle every $4$: $i^1 = i,\\; i^2 = -1,\\; i^3 = -i,\\; i^4 = 1$.',
        `By the cycle of powers of $i$, $i^{${pwr}} = ${pwrAns}$.`,
      ),
      {
        id: `cmp-d${day}-s3`,
        type: 'math_input',
        prompt: `Compute the modulus (distance from the origin) of $z = 3 + 4i$: $$|3 + 4i|$$`,
        hint: 'Use $|a + bi| = \\sqrt{a^2 + b^2} = \\sqrt{3^2 + 4^2}$.',
        explanation: `$|3 + 4i| = \\sqrt{9 + 16} = \\sqrt{25} = 5$.`,
        config: { placeholder: 'Enter modulus', solutionLatex: '5' },
      },
      makeMcqStep(
        rng,
        `cmp-d${day}-s4`,
        `What is the complex conjugate $\\overline{z}$ of $z = ${a} - ${b}i$?`,
        `$${a} + ${b}i$`,
        [`$-${a} + ${b}i$`, `$-${a} - ${b}i$`, `$${b} - ${a}i$`],
        'Taking a complex conjugate flips the sign of the imaginary part only.',
        `Flipping the sign on $-${b}i$ yields $\\overline{z} = ${a} + ${b}i$.`,
      ),
    ];
  }

  // Tiers 2–5+: multiplication, conjugate norm, big powers of i, division real part
  const a = randInt(rng, 2, 4 + scale);
  const b = randInt(rng, 1, 3 + scale);
  const c = randInt(rng, 1, 4);
  const d = randInt(rng, 2, 4);
  const realProd = a * c - b * d;
  const imagProd = a * d + b * c;

  const bigExp = randInt(rng, 17 + tier * 4, 41 + tier * 6);
  const mod4 = bigExp % 4;
  const iAns = mod4 === 0 ? '1' : mod4 === 1 ? 'i' : mod4 === 2 ? '-1' : '-i';

  const conjA = randInt(rng, 2, 5 + scale);
  const conjB = randInt(rng, 2, 5 + scale);
  const normSq = conjA * conjA + conjB * conjB;

  const multK = pick(rng, [1, 2]);
  const modPair = pick(rng, [
    { re: 3 * multK, im: 4 * multK, m: 5 * multK },
    { re: 5, im: 12, m: 13 },
  ]);

  return [
    {
      id: `cmp-d${day}-s1`,
      type: 'math_input',
      prompt: `Multiply $(${a} + ${b}i)(${c} + ${d}i)$ and enter **only the real part** of the result:`,
      hint: `Expand using FOIL and replace $i^2$ with $-1$: the real part is $ac - bd = (${a})(${c}) - (${b})(${d})$.`,
      explanation: `$(${a} + ${b}i)(${c} + ${d}i) = (${a * c} - ${b * d}) + (${a * d} + ${b * c})i = ${realProd} + ${imagProd}i$. Its real part is $${realProd}$.`,
      config: { placeholder: 'Enter real part', solutionLatex: String(realProd) },
    },
    {
      id: `cmp-d${day}-s2`,
      type: 'math_input',
      prompt: `Compute the conjugate product (always a real number): $$(${conjA} + ${conjB}i)(${conjA} - ${conjB}i)$$`,
      hint: `Use $(a + bi)(a - bi) = a^2 + b^2 = ${conjA}^2 + ${conjB}^2$.`,
      explanation: `$${conjA}^2 + ${conjB}^2 = ${conjA * conjA} + ${conjB * conjB} = ${normSq}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(normSq) },
    },
    makeMcqStep(
      rng,
      `cmp-d${day}-s3`,
      `Evaluate the high power of the imaginary unit: $$i^{${bigExp}}$$`,
      `$${iAns}$`,
      ['$1$', '$i$', '$-1$', '$-i$'].filter((opt) => opt !== `$${iAns}$`),
      `Divide $${bigExp}$ by $4$ and use the remainder: $${bigExp} \\equiv ${mod4} \\pmod{4}$.`,
      `Since $i^4 = 1$, $i^{${bigExp}} = i^{${mod4}} = ${iAns}$.`,
    ),
    {
      id: `cmp-d${day}-s4`,
      type: 'math_input',
      prompt: `Find the exact modulus $|z|$ of $z = ${modPair.re} - ${modPair.im}i$:`,
      hint: `Compute $\\sqrt{(${modPair.re})^2 + (-${modPair.im})^2}$.`,
      explanation: `$|z| = \\sqrt{${modPair.re * modPair.re} + ${modPair.im * modPair.im}} = ${modPair.m}$.`,
      config: { placeholder: 'Enter modulus', solutionLatex: String(modPair.m) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 8. LIMITS
// ---------------------------------------------------------------------------
function generateLimitsSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, 7);
    const c = randInt(rng, 1, 5);
    const subAns = a * c + b;

    const hole = randInt(rng, 2, 5);
    const constVal = randInt(rng, 3, 12);

    return [
      {
        id: `lim-d${day}-s1`,
        type: 'math_input',
        prompt: `Evaluate the limit by direct substitution: $$\\lim_{x \\to ${c}} (${a}x + ${b})$$`,
        hint: `Polynomials are continuous everywhere—plug $x = ${c}$ directly into $${a}x + ${b}$.`,
        explanation: `Substituting $x = ${c}$ gives $${a}(${c}) + ${b} = ${subAns}$.`,
        config: { placeholder: 'Enter limit value', solutionLatex: String(subAns) },
      },
      {
        id: `lim-d${day}-s2`,
        type: 'math_input',
        prompt: `Factor to cancel the $0/0$ removable hole: $$\\lim_{x \\to ${hole}} \\frac{x^2 - ${hole * hole}}{x - ${hole}}$$`,
        hint: `Factor $x^2 - ${hole * hole} = (x - ${hole})(x + ${hole})$, cancel $(x - ${hole})$, then substitute $x = ${hole}$.`,
        explanation: `Canceling $(x - ${hole})$ leaves $\\lim_{x \\to ${hole}} (x + ${hole}) = ${2 * hole}$.`,
        config: { placeholder: 'Enter limit', solutionLatex: String(2 * hole) },
      },
      makeMcqStep(
        rng,
        `lim-d${day}-s3`,
        `What is the limit of a constant function: $$\\lim_{x \\to 100} ${constVal}$$`,
        `$${constVal}$`,
        [`$100$`, `$0$`, `Does not exist`],
        'A constant function never changes its output, regardless of what $x$ approaches.',
        `The output stays $${constVal}$ for every $x$, so the limit is $${constVal}$.`,
      ),
      makeMcqStep(
        rng,
        `lim-d${day}-s4`,
        `As $x$ grows arbitrarily large, what is $$\\lim_{x \\to \\infty} \\frac{1}{x}$$`,
        `$0$`,
        [`$1$`, `$\\infty$`, `$-1$`],
        'Think of dividing $1$ by $10$, $1000$, $10^9$—the fraction shrinks closer and closer to $0$.',
        'As $x \\to \\infty$, $\\frac{1}{x}$ approaches $0$ arbitrarily closely.',
      ),
    ];
  }

  // Tiers 2–5+: rational limits at infinity, quadratic 0/0 factoring, trig sin(kx)/x, conjugate root
  const r = randInt(rng, 2, 5 + scale);
  const other = randInt(rng, 1, 4 + scale);
  const bCoeff = -(r + other);
  const cCoeff = r * other;
  const cancelAns = r - other;

  const leadTop = randInt(rng, 2, 7 + scale);
  const leadBot = pick(rng, [2, 3, 4]);
  const infRatAns = formatFractionLatex(leadTop, leadBot);

  const trigK = randInt(rng, 3, 8 + scale);
  const trigDen = tier >= 4 ? pick(rng, [2, 3]) : 1;
  const trigAns = formatFractionLatex(trigK, trigDen);

  const sqA = pick(rng, [4, 9, 16]);
  const conjAns = formatFractionLatex(1, 2 * Math.sqrt(sqA));

  return [
    {
      id: `lim-d${day}-s1`,
      type: 'math_input',
      prompt: `Resolve the $0/0$ indeterminate form by factoring: $$\\lim_{x \\to ${r}} \\frac{x^2 ${bCoeff}x + ${cCoeff}}{x - ${r}}$$`,
      hint: `Factor the numerator into $(x - ${r})(x - ${other})$, cancel $(x - ${r})$, then plug in $x = ${r}$.`,
      explanation: `After canceling $(x - ${r})$, we evaluate $\\lim_{x \\to ${r}} (x - ${other}) = ${r} - ${other} = ${cancelAns}$.`,
      config: { placeholder: 'Enter limit', solutionLatex: String(cancelAns) },
    },
    {
      id: `lim-d${day}-s2`,
      type: 'math_input',
      prompt: `Evaluate the limit at infinity by comparing leading terms: $$\\lim_{x \\to \\infty} \\frac{${leadTop}x^2 + 5x - 1}{${leadBot}x^2 - 3x + 7}$$`,
      hint: `Divide numerator and denominator by $x^2$; the lower-degree terms vanish, leaving $\\frac{${leadTop}}{${leadBot}}$.`,
      explanation: `For matching degrees, the limit at $\\infty$ equals the ratio of leading coefficients: $${infRatAns}$.`,
      config: { placeholder: 'e.g. 5/2', solutionLatex: infRatAns },
    },
    {
      id: `lim-d${day}-s3`,
      type: 'math_input',
      prompt:
        trigDen === 1
          ? `Use the fundamental trigonometric limit to evaluate: $$\\lim_{x \\to 0} \\frac{\\sin(${trigK}x)}{x}$$`
          : `Evaluate the composite trigonometric limit: $$\\lim_{x \\to 0} \\frac{\\sin(${trigK}x)}{\\sin(${trigDen}x)}$$`,
      hint: `Recall $\\lim_{u \\to 0} \\frac{\\sin(u)}{u} = 1$, so $\\sin(kx) \\approx kx$ near $x = 0$.`,
      explanation:
        trigDen === 1
          ? `Multiply top and bottom by $${trigK}$: $${trigK} \\lim_{x \\to 0} \\frac{\\sin(${trigK}x)}{${trigK}x} = ${trigK}$.`
          : `Since $\\sin(kx)/x \\to k$, the ratio approaches $\\frac{${trigK}}{${trigDen}} = ${trigAns}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: trigAns },
    },
    {
      id: `lim-d${day}-s4`,
      type: 'math_input',
      prompt: `Rationalize the numerator (or recognize a derivative) to evaluate: $$\\lim_{x \\to ${sqA}} \\frac{\\sqrt{x} - ${Math.sqrt(sqA)}}{x - ${sqA}}$$`,
      hint: `Factor the denominator as $(\\sqrt{x} - ${Math.sqrt(sqA)})(\\sqrt{x} + ${Math.sqrt(sqA)})$ and cancel.`,
      explanation: `Canceling gives $\\lim_{x \\to ${sqA}} \\frac{1}{\\sqrt{x} + ${Math.sqrt(sqA)}} = \\frac{1}{${2 * Math.sqrt(sqA)}} = ${conjAns}$.`,
      config: { placeholder: 'e.g. 1/4', solutionLatex: conjAns },
    },
  ];
}

// ---------------------------------------------------------------------------
// 9. CALCULUS
// ---------------------------------------------------------------------------
function generateCalculusSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const p = randInt(rng, 3, 6);
    const a = randInt(rng, 2, 5);
    const c = randInt(rng, 1, 4);
    const slopeAtC = 2 * a * c;

    const linSlope = randInt(rng, 2, 9);
    const linInt = randInt(rng, 1, 8);

    return [
      makeMcqStep(
        rng,
        `calc-d${day}-s1`,
        `Apply the power rule to differentiate $$f(x) = x^{${p}}$$`,
        `$${p}x^{${p - 1}}$`,
        [`$${p}x^{${p}}$`, `$${p - 1}x^{${p}}$`, `$x^{${p - 1}}$`],
        'Bring the exponent down in front as a multiplier and reduce the exponent by $1$.',
        `By the power rule, $\\frac{d}{dx}(x^{${p}}) = ${p}x^{${p - 1}}$.`,
      ),
      {
        id: `calc-d${day}-s2`,
        type: 'math_input',
        prompt: `Find the slope of the tangent line to $f(x) = ${a}x^2$ at $x = ${c}$ (compute $f'(${c})$):`,
        hint: `First find $f'(x) = ${2 * a}x$, then substitute $x = ${c}$.`,
        explanation: `$f'(x) = ${2 * a}x$, so at $x = ${c}$ the tangent slope is $${2 * a}(${c}) = ${slopeAtC}$.`,
        config: { placeholder: 'Enter slope', solutionLatex: String(slopeAtC) },
      },
      {
        id: `calc-d${day}-s3`,
        type: 'math_input',
        prompt: `What is the derivative $f'(x)$ of the linear function $$f(x) = ${linSlope}x + ${linInt}$$`,
        hint: 'A constant term differentiates to $0$, and a line has constant slope everywhere.',
        explanation: `$\\frac{d}{dx}(${linSlope}x + ${linInt}) = ${linSlope}$.`,
        config: { placeholder: 'Enter derivative', solutionLatex: String(linSlope) },
      },
      makeMcqStep(
        rng,
        `calc-d${day}-s4`,
        `Geometrically, what does the definite integral $\\int_a^b f(x)\\,dx$ represent when $f(x) \\ge 0$?`,
        'The exact area under the curve $y = f(x)$ from $x = a$ to $x = b$',
        [
          'The slope of the tangent line at $x = b$',
          'The maximum height of $f(x)$ on $[a, b]$',
          'The distance between $(a, f(a))$ and $(b, f(b))$',
        ],
        'Think of Riemann sums adding up infinitely thin vertical rectangles of height $f(x)$ and width $dx$.',
        'A definite integral accumulates signed area between $y = f(x)$ and the $x$-axis on $[a, b]$.',
      ),
    ];
  }

  // Tiers 2–5+: critical point graph, chain rule, definite integrals, second derivative
  const critX = randInt(rng, 1, 3);
  const critY = pick(rng, [-1, -2, 1]);

  const a = randInt(rng, 2, 3 + scale);
  const b = randInt(rng, 1, 4);
  const xEval = 1;
  // f(x) = (ax + b)^2 -> f'(x) = 2a(ax + b)
  const chainAns = 2 * a * (a * xEval + b);

  const upper = randInt(rng, 2, 4 + Math.min(2, scale));
  const intCoeff = pick(rng, [2, 3, 4]);
  // Integral from 0 to upper of (3x^2 + 2*intCoeff*x) dx = upper^3 + intCoeff * upper^2
  const intAns = upper ** 3 + intCoeff * upper ** 2;

  const cub = randInt(rng, 2, 4 + scale);
  const x2 = randInt(rng, 1, 3);
  // f(x) = cub * x^3 -> f''(x) = 6 * cub * x
  const secondDerivAns = 6 * cub * x2;

  return [
    {
      id: `calc-d${day}-s1`,
      type: 'interactive_graph',
      prompt: `A parabola has derivative $y' = 2(x - ${critX})$ and minimum value $y = ${critY}$. Drag the vertex to its **critical point** where $y' = 0$:`,
      hint: `Set $y' = 2(x - ${critX}) = 0$ to get $x = ${critX}$. Pair with $y = ${critY}$ to place the vertex at $(${critX}, ${critY})$.`,
      explanation: `At $(${critX}, ${critY})$, the tangent line is horizontal ($y' = 0$), marking the global minimum of the parabola.`,
      config: {
        targetPoint: [critX, critY],
        initialPoint: [-1, 2],
        tolerance: 0.35,
        functionType: 'quadratic',
      },
    },
    {
      id: `calc-d${day}-s2`,
      type: 'math_input',
      prompt: `Use the **chain rule** to evaluate $f'(${xEval})$ for $$f(x) = (${a}x + ${b})^2$$`,
      hint: `By the chain rule, $f'(x) = 2(${a}x + ${b}) \\cdot ${a}$. Plug in $x = ${xEval}$.`,
      explanation: `$f'(x) = ${2 * a}(${a}x + ${b})$, so $f'(${xEval}) = ${2 * a}(${a * xEval + b}) = ${chainAns}$.`,
      config: { placeholder: 'Enter f\'(1)', solutionLatex: String(chainAns) },
    },
    {
      id: `calc-d${day}-s3`,
      type: 'math_input',
      prompt: `Evaluate the definite integral: $$\\int_0^{${upper}} (3x^2 + ${2 * intCoeff}x)\\,dx$$`,
      hint: `An antiderivative is $F(x) = x^3 + ${intCoeff}x^2$. Evaluate $F(${upper}) - F(0)$.`,
      explanation: `$\\left[x^3 + ${intCoeff}x^2\\right]_0^{${upper}} = ${upper}^3 + ${intCoeff}(${upper})^2 = ${intAns}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(intAns) },
    },
    {
      id: `calc-d${day}-s4`,
      type: 'math_input',
      prompt: `Find the **second derivative** $f''(${x2})$ for $$f(x) = ${cub}x^3 - 5x + 7$$`,
      hint: `Differentiate twice: $f'(x) = ${3 * cub}x^2 - 5$, then $f''(x) = ${6 * cub}x$.`,
      explanation: `$f''(x) = ${6 * cub}x$, so $f''(${x2}) = ${secondDerivAns}$.`,
      config: { placeholder: 'Enter f\'\'(x)', solutionLatex: String(secondDerivAns) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 10. LINEAR ALGEBRA
// ---------------------------------------------------------------------------
function generateLinearAlgebraSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const u1 = randInt(rng, 1, 5);
    const u2 = randInt(rng, 2, 6);
    const v1 = randInt(rng, 2, 5);
    const v2 = randInt(rng, 1, 4);
    const dot = u1 * v1 + u2 * v2;

    const c = randInt(rng, 2, 4);

    return [
      makeMcqStep(
        rng,
        `lin-d${day}-s1`,
        `Add the two 2D vectors: $$\\begin{pmatrix} ${u1} \\\\ ${u2} \\end{pmatrix} + \\begin{pmatrix} ${v1} \\\\ ${v2} \\end{pmatrix}$$`,
        `$\\begin{pmatrix} ${u1 + v1} \\\\ ${u2 + v2} \\end{pmatrix}$`,
        [
          `$\\begin{pmatrix} ${u1 * v1} \\\\ ${u2 * v2} \\end{pmatrix}$`,
          `$\\begin{pmatrix} ${u1 + u2} \\\\ ${v1 + v2} \\end{pmatrix}$`,
          `$\\begin{pmatrix} ${u1 + v2} \\\\ ${u2 + v1} \\end{pmatrix}$`,
        ],
        'Vector addition adds corresponding components: top with top, bottom with bottom.',
        `Adding component-wise gives $\\langle ${u1}+${v1},\\; ${u2}+${v2} \\rangle = \\langle ${u1 + v1},\\; ${u2 + v2} \\rangle$.`,
      ),
      {
        id: `lin-d${day}-s2`,
        type: 'math_input',
        prompt: `Compute the dot product: $$\\langle ${u1}, ${u2} \\rangle \\cdot \\langle ${v1}, ${v2} \\rangle$$`,
        hint: `Multiply matching coordinates and add: $(${u1})(${v1}) + (${u2})(${v2})$.`,
        explanation: `$(${u1})(${v1}) + (${u2})(${v2}) = ${u1 * v1} + ${u2 * v2} = ${dot}$.`,
        config: { placeholder: 'Enter scalar value', solutionLatex: String(dot) },
      },
      makeMcqStep(
        rng,
        `lin-d${day}-s3`,
        `Multiply the vector by the scalar $${c}$: $$${c} \\begin{pmatrix} 2 \\\\ -3 \\end{pmatrix}$$`,
        `$\\begin{pmatrix} ${2 * c} \\\\ ${-3 * c} \\end{pmatrix}$`,
        [
          `$\\begin{pmatrix} ${2 + c} \\\\ ${-3 + c} \\end{pmatrix}$`,
          `$\\begin{pmatrix} ${2 * c} \\\\ -3 \\end{pmatrix}$`,
          `$\\begin{pmatrix} 2 \\\\ ${-3 * c} \\end{pmatrix}$`,
        ],
        'Scalar multiplication scales every entry inside the vector by the same factor.',
        `Multiplying both components by $${c}$ produces $\\langle ${2 * c}, ${-3 * c} \\rangle$.`,
      ),
      makeMcqStep(
        rng,
        `lin-d${day}-s4`,
        `Two nonzero vectors $\\vec{u}$ and $\\vec{v}$ are **orthogonal** (perpendicular) if and only if:`,
        `$\\vec{u} \\cdot \\vec{v} = 0$`,
        [`$\\vec{u} \\cdot \\vec{v} = 1$`, `$|\\vec{u}| = |\\vec{v}|$`, `$\\vec{u} + \\vec{v} = \\vec{0}$`],
        'Recall $\\vec{u} \\cdot \\vec{v} = |\\vec{u}||\\vec{v}|\\cos(\\theta)$ and $\\cos(90^\\circ) = 0$.',
        'When the angle between vectors is $90^\\circ$, $\\cos(90^\\circ) = 0$, so their dot product is $0$.',
      ),
    ];
  }

  // Tiers 2–5+: 2x2 determinants, orthogonality solving, trace & eigenvalues
  const a = randInt(rng, 2, 6 + scale);
  const b = randInt(rng, 1, 4 + scale);
  const c = randInt(rng, 1, 4);
  const d = randInt(rng, 2, 6 + scale);
  const det = a * d - b * c;

  const kOrth = randInt(rng, 2, 5 + scale);
  const xOrth = randInt(rng, 1, 4);
  // <kOrth, 2> . <xOrth, y> = 0 -> if y = -kOrth*xOrth/2, pick even kOrth*xOrth:
  const evenK = kOrth * 2;
  const orthSol = -(evenK * xOrth) / 2;

  const eig1 = randInt(rng, 2, 6 + scale);
  const eig2 = randInt(rng, eig1 + 1, eig1 + 5);
  const upperOff = randInt(rng, 2, 7);

  const v1 = randInt(rng, 1, 4);
  const v2 = randInt(rng, 1, 4);
  const mvTop = a * v1 + b * v2;

  return [
    {
      id: `lin-d${day}-s1`,
      type: 'math_input',
      prompt: `Compute the $2\\times 2$ determinant: $$\\det\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix}$$`,
      hint: `Use $\\det = ad - bc = (${a})(${d}) - (${b})(${c})$.`,
      explanation: `$ad - bc = ${a * d} - ${b * c} = ${det}$.`,
      config: { placeholder: 'Enter determinant', solutionLatex: String(det) },
    },
    {
      id: `lin-d${day}-s2`,
      type: 'math_input',
      prompt: `Find the value of $t$ that makes $\\vec{u} = \\langle ${evenK}, 2 \\rangle$ and $\\vec{v} = \\langle ${xOrth}, t \\rangle$ **orthogonal**:`,
      hint: `Set $\\vec{u} \\cdot \\vec{v} = ${evenK}(${xOrth}) + 2t = 0$ and solve for $t$.`,
      explanation: `Solving $${evenK * xOrth} + 2t = 0$ yields $t = ${orthSol}$.`,
      config: { placeholder: 'Enter t', solutionLatex: String(orthSol) },
    },
    {
      id: `lin-d${day}-s3`,
      type: 'math_input',
      prompt: `For the upper-triangular matrix $A = \\begin{pmatrix} ${eig1} & ${upperOff} \\\\ 0 & ${eig2} \\end{pmatrix}$, enter its **larger eigenvalue** $\\lambda$:`,
      hint: 'The eigenvalues of any triangular matrix lie directly on its main diagonal.',
      explanation: `Solving $\\det(A - \\lambda I) = (${eig1} - \\lambda)(${eig2} - \\lambda) = 0$ gives eigenvalues $${eig1}$ and $${eig2}$. The larger is $${eig2}$.`,
      config: { placeholder: 'Enter eigenvalue', solutionLatex: String(eig2) },
    },
    {
      id: `lin-d${day}-s4`,
      type: 'math_input',
      prompt: `Compute the **first (top) component** of the matrix-vector product: $$\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix} \\begin{pmatrix} ${v1} \\\\ ${v2} \\end{pmatrix}$$`,
      hint: `Take the dot product of the top row $\\langle ${a}, ${b} \\rangle$ with $\\langle ${v1}, ${v2} \\rangle$.`,
      explanation: `Top entry $= ${a}(${v1}) + ${b}(${v2}) = ${a * v1} + ${b * v2} = ${mvTop}$.`,
      config: { placeholder: 'Enter top entry', solutionLatex: String(mvTop) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 11. PROBABILITY & STATISTICS
// ---------------------------------------------------------------------------
function generateProbabilityStatsSteps(day: number, rng: () => number): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const red = randInt(rng, 2, 5);
    const blue = randInt(rng, 3, 6);
    const total = red + blue;
    const probAns = formatFractionLatex(red, total);

    const mean = randInt(rng, 5, 11);
    const spread = randInt(rng, 2, 4);
    const data = [mean - spread, mean - 1, mean, mean + 1, mean + spread];

    return [
      {
        id: `prob-d${day}-s1`,
        type: 'math_input',
        prompt: `A bag contains $${red}$ red marbles and $${blue}$ blue marbles. What is the probability of drawing a **red** marble?`,
        hint: `Divide favorable outcomes ($${red}$) by total marbles ($${total}$).`,
        explanation: `$P(\\text{red}) = \\frac{${red}}{${total}} = ${probAns}$.`,
        config: { placeholder: 'e.g. 3/8', solutionLatex: probAns },
      },
      {
        id: `prob-d${day}-s2`,
        type: 'math_input',
        prompt: `Find the **arithmetic mean** of the dataset: $$\\{${data.join(',\\; ')}\\}$$`,
        hint: `Sum all $5$ values ($${mean * 5}$) and divide by $5$.`,
        explanation: `The values are symmetric around $${mean}$, and $\\frac{${mean * 5}}{5} = ${mean}$.`,
        config: { placeholder: 'Enter mean', solutionLatex: String(mean) },
      },
      makeMcqStep(
        rng,
        `prob-d${day}-s3`,
        `A fair 6-sided die is rolled once. What is the probability of rolling an **even** number ($2, 4,$ or $6$)?`,
        `$\\frac{1}{2}$`,
        [`$\\frac{1}{6}$`, `$\\frac{1}{3}$`, `$\\frac{2}{3}$`],
        'Count how many of the $6$ faces are even: $\\{2, 4, 6\\}$ gives $3$ favorable outcomes.',
        '$P(\\text{even}) = \\frac{3}{6} = \\frac{1}{2}$.',
      ),
      {
        id: `prob-d${day}-s4`,
        type: 'math_input',
        prompt: `If the probability of rain tomorrow is $\\frac{3}{10}$, what is the probability that it does **not** rain?`,
        hint: 'Use the complement rule: $P(A^c) = 1 - P(A)$.',
        explanation: `$1 - \\frac{3}{10} = \\frac{7}{10}$.`,
        config: { placeholder: 'e.g. 7/10', solutionLatex: '7/10' },
      },
    ];
  }

  // Tiers 2–5+: combinations, independent events, expected value, population variance
  const nComb = randInt(rng, 5, 7 + Math.min(2, scale));
  const kComb = pick(rng, [2, 3]);
  const combVal =
    kComb === 2
      ? (nComb * (nComb - 1)) / 2
      : (nComb * (nComb - 1) * (nComb - 2)) / 6;

  const winPrize = randInt(rng, 8, 16 + scale * 4);
  const evenPrize = winPrize % 2 === 0 ? winPrize : winPrize + 1;
  // Game: 1/2 chance of evenPrize, 1/2 chance of 2 -> E[X] = evenPrize/2 + 1
  const expVal = evenPrize / 2 + 1;

  const mean = randInt(rng, 4, 10 + scale);
  const dev = randInt(rng, 2, 4);
  // Dataset {mean - dev, mean - dev, mean + dev, mean + dev} has exact population variance = dev^2!
  const varData = [mean - dev, mean - dev, mean + dev, mean + dev];
  const variance = dev * dev;

  const diceSides = 6;
  const indAns = formatFractionLatex(1, diceSides * 2); // rolling a 6 AND flipping Heads = 1/12

  return [
    {
      id: `prob-d${day}-s1`,
      type: 'math_input',
      prompt: `How many distinct ways can you choose $${kComb}$ students from a group of $${nComb}$? Compute $$\\binom{${nComb}}{${kComb}}$$`,
      hint: `Use $\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$.`,
      explanation: `$\\binom{${nComb}}{${kComb}} = ${combVal}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(combVal) },
    },
    {
      id: `prob-d${day}-s2`,
      type: 'math_input',
      prompt: `A fair coin determines a payout: Heads pays $${evenPrize}$ points, Tails pays $2$ points. What is the **expected value** $E[X]$?`,
      hint: `Compute $E[X] = \\frac{1}{2}(${evenPrize}) + \\frac{1}{2}(2)$.`,
      explanation: `$E[X] = ${evenPrize / 2} + 1 = ${expVal}$.`,
      config: { placeholder: 'Enter expected value', solutionLatex: String(expVal) },
    },
    {
      id: `prob-d${day}-s3`,
      type: 'math_input',
      prompt: `Find the **population variance** $\\sigma^2$ of the dataset $$\\{${varData.join(',\\; ')}\\}$$`,
      hint: `The mean is $${mean}$. Every observation deviates from $${mean}$ by exactly $\\pm ${dev}$, so average the squared deviations.`,
      explanation: `Every squared deviation is $(${dev})^2 = ${variance}$, so the average squared deviation is $\\sigma^2 = ${variance}$.`,
      config: { placeholder: 'Enter variance', solutionLatex: String(variance) },
    },
    {
      id: `prob-d${day}-s4`,
      type: 'math_input',
      prompt: `You roll a fair 6-sided die and flip a fair coin. What is the probability of getting **both** a $6$ and Heads?`,
      hint: 'Since the die and coin are independent, multiply $P(6) \\times P(\\text{Heads}) = \\frac{1}{6} \\times \\frac{1}{2}$.',
      explanation: `$P(6 \\cap H) = \\frac{1}{6} \\cdot \\frac{1}{2} = \\frac{1}{12}$.`,
      config: { placeholder: 'e.g. 1/12', solutionLatex: indAns },
    },
  ];
}

/**
 * Procedural Day-by-Day Lesson Generator Algorithm + Live CMS Merge:
 * Takes any of the 11 topics, a 1-indexed Day number, and optional published
 * Manager-authored problems from Firestore. Manager problems for that topic & day
 * are prioritized first, and procedural steps fill out the lesson to at least 4 steps.
 */
export function generateLessonForTopicDay(
  topicId: TopicId,
  day: number,
  publishedCmsProblems: CmsProblem[] = [],
): LessonData {
  const safeDay = Math.max(1, Math.floor(day));
  const topic = getTopicById(topicId);
  const tier = getDifficultyForDay(safeDay);
  const rng = createSeededRng(`${topicId}::day-${safeDay}`);

  let generatedSteps: LessonStep[];
  switch (topicId) {
    case 'operations':
      generatedSteps = generateOperationsSteps(safeDay, rng);
      break;
    case 'algebra-geometry':
      generatedSteps = generateAlgebraGeometrySteps(safeDay, rng);
      break;
    case 'exponentials':
      generatedSteps = generateExponentialsSteps(safeDay, rng);
      break;
    case 'functions':
      generatedSteps = generateFunctionsSteps(safeDay, rng);
      break;
    case 'trigonometry':
      generatedSteps = generateTrigonometrySteps(safeDay, rng);
      break;
    case 'sequences-series':
      generatedSteps = generateSequencesSeriesSteps(safeDay, rng);
      break;
    case 'complex-numbers':
      generatedSteps = generateComplexNumbersSteps(safeDay, rng);
      break;
    case 'limits':
      generatedSteps = generateLimitsSteps(safeDay, rng);
      break;
    case 'calculus':
      generatedSteps = generateCalculusSteps(safeDay, rng);
      break;
    case 'linear-algebra':
      generatedSteps = generateLinearAlgebraSteps(safeDay, rng);
      break;
    case 'probability-statistics':
      generatedSteps = generateProbabilityStatsSteps(safeDay, rng);
      break;
  }

  const customSteps = publishedCmsProblems
    .filter((p) => p.status === 'published' && p.topicId === topicId && p.day === safeDay)
    .map(cmsProblemToLessonStep);

  const steps: LessonStep[] =
    customSteps.length >= 4
      ? customSteps
      : [...customSteps, ...generatedSteps.slice(0, Math.max(0, 4 - customSteps.length))];

  return {
    id: `${topicId}-day-${safeDay}`,
    title: `${topic?.title ?? topicId} · Day ${safeDay}: ${tier.label}`,
    steps,
  };
}
