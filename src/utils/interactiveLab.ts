import { ComputeEngine } from '@cortex-js/compute-engine';
import type { TopicId } from '../types/curriculum';

let ceInstance: ComputeEngine | null = null;

function getCe(): ComputeEngine {
  if (!ceInstance) {
    ceInstance = new ComputeEngine();
  }
  return ceInstance;
}

export interface MathSyntaxCheck {
  status: 'empty' | 'valid' | 'syntax_error';
  message: string;
}

/**
 * Validates whether a math/LaTeX string is syntactically parseable without
 * revealing whether it matches the problem's solution.
 */
export function validateMathSyntax(input: string): MathSyntaxCheck {
  const trimmed = input.trim();
  if (!trimmed) {
    return { status: 'empty', message: 'Enter an expression to preview' };
  }

  // Check balanced braces and parentheses before ComputeEngine parsing
  let parenDepth = 0;
  let braceDepth = 0;
  for (const ch of trimmed) {
    if (ch === '(') parenDepth++;
    else if (ch === ')') parenDepth--;
    else if (ch === '{') braceDepth++;
    else if (ch === '}') braceDepth--;
    if (parenDepth < 0 || braceDepth < 0) {
      return {
        status: 'syntax_error',
        message: 'Unmatched closing bracket or brace',
      };
    }
  }
  if (parenDepth !== 0 || braceDepth !== 0) {
    return {
      status: 'syntax_error',
      message: 'Close all open parentheses or braces',
    };
  }

  try {
    const ce = getCe();
    const expr = ce.parse(trimmed);
    if (!expr || (expr.errors && expr.errors.length > 0)) {
      return {
        status: 'syntax_error',
        message: 'Check operator or LaTeX syntax',
      };
    }
    return { status: 'valid', message: 'Valid math expression' };
  } catch {
    return { status: 'syntax_error', message: 'Unable to parse expression' };
  }
}

export interface ScratchpadResult {
  ok: boolean;
  formatted: string;
  numeric: number | null;
  exactLatex: string;
  error?: string;
}

function formatCleanNumber(value: number): string {
  if (!Number.isFinite(value)) return 'Undefined';
  const rounded = Math.round(value * 10000) / 10000;
  if (Object.is(rounded, -0) || Math.abs(rounded) < 1e-12) return '0';
  return String(rounded);
}

/**
 * Safely evaluates an intermediate scratchpad calculation using ComputeEngine.
 */
export function evaluateScratchpadExpression(raw: string): ScratchpadResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      formatted: '',
      numeric: null,
      exactLatex: '',
      error: 'Type an expression like 14 * 6 or (3 + 5)^2',
    };
  }

  // Normalize plain text shortcuts like sqrt(9) -> \sqrt{9} and pi -> \pi
  const normalized = trimmed
    .replace(/\bsqrt\(([^)]+)\)/gi, '\\sqrt{$1}')
    .replace(/\bpi\b/gi, '\\pi');

  try {
    const ce = getCe();
    const parsed = ce.parse(normalized);
    if (!parsed || (parsed.errors && parsed.errors.length > 0)) {
      return {
        ok: false,
        formatted: '',
        numeric: null,
        exactLatex: '',
        error: 'Could not evaluate — check syntax',
      };
    }

    const simplified = parsed.simplify();
    const numericExpr = parsed.N();
    const reVal = numericExpr.re;
    const imVal = numericExpr.im;

    let numeric: number | null = null;
    if (
      typeof reVal === 'number' &&
      Number.isFinite(reVal) &&
      typeof imVal === 'number' &&
      Math.abs(imVal) < 1e-10
    ) {
      numeric = reVal;
    }

    const exactLatex = simplified.latex || parsed.latex;
    if (numeric !== null) {
      return {
        ok: true,
        formatted: formatCleanNumber(numeric),
        numeric,
        exactLatex,
      };
    }

    // Symbolic expression (e.g. contains variable x)
    return {
      ok: true,
      formatted: exactLatex,
      numeric: null,
      exactLatex,
    };
  } catch {
    return {
      ok: false,
      formatted: '',
      numeric: null,
      exactLatex: '',
      error: 'Invalid expression',
    };
  }
}

/**
 * Evaluates a LaTeX expression containing a single free variable (e.g. `4x + 6` or `2k + 1`)
 * at a numeric value using ComputeEngine AST substitution, avoiding string-concatenation bugs.
 */
export function evaluateLatexWithVariable(
  exprLatex: string,
  variable: string,
  value: number,
): number | null {
  if (!Number.isFinite(value)) return null;
  const normalized = exprLatex
    .trim()
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .replace(/\\left|\\right/g, '');
  if (!normalized) return null;

  try {
    const ce = getCe();
    const parsed = ce.parse(normalized);
    if (!parsed || (parsed.errors && parsed.errors.length > 0)) {
      return null;
    }
    const evaluated = parsed.subs({ [variable]: value }).N();
    const reVal = evaluated.re;
    const imVal = evaluated.im;
    if (
      typeof reVal === 'number' &&
      Number.isFinite(reVal) &&
      typeof imVal === 'number' &&
      Math.abs(imVal) < 1e-10
    ) {
      return reVal;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Returns the interactive lab metadata for each curriculum topic.
 */
export function getLabMetadataForTopic(topicId: TopicId): {
  title: string;
  subtitle: string;
} {
  switch (topicId) {
    case 'operations':
      return {
        title: 'Interactive Operations & Precedence Lab',
        subtitle: 'Test operations on the number line or step through PEMDAS priority.',
      };
    case 'algebra-geometry':
      return {
        title: 'Equation Balance & Right-Triangle Lab',
        subtitle: 'Slide values to balance an equation or reshape a right triangle live.',
      };
    case 'exponentials':
      return {
        title: 'Powers & Logarithms Explorer',
        subtitle: 'Adjust base and exponent to observe exponential growth and its inverse log.',
      };
    case 'functions':
      return {
        title: 'Function Machine & Curve Explorer',
        subtitle: 'Slide x and shift (h, k) to trace live inputs and outputs on the graph.',
      };
    case 'trigonometry':
      return {
        title: 'Interactive Unit Circle',
        subtitle: 'Sweep angle θ to inspect exact radians, cos θ (x), sin θ (y), and tan θ.',
      };
    case 'sequences-series':
      return {
        title: 'Sequence & Partial Sum Stepper',
        subtitle: 'Adjust the first term, step, and n to compare individual terms and Sₙ.',
      };
    case 'complex-numbers':
      return {
        title: 'Argand Plane & ×i Rotator',
        subtitle: 'Move z = a + bi, rotate by 90° with ×i, or inspect its conjugate and modulus.',
      };
    case 'limits':
      return {
        title: 'Approach-the-Limit Explorer',
        subtitle: 'Slide x closer to c from the left or right to observe convergence near a hole.',
      };
    case 'calculus':
      return {
        title: 'Tangent Slope & Area Explorer',
        subtitle: 'Slide along the curve to measure instantaneous slope f′(x) or accumulate area.',
      };
    case 'linear-algebra':
      return {
        title: '2D Vector & Determinant Grid',
        subtitle: 'Adjust vectors u and v to inspect dot product, orthogonality, and |det| area.',
      };
    case 'probability-statistics':
      return {
        title: 'Live Trial Simulator & Data Explorer',
        subtitle: 'Run repeated random trials or adjust sample values to see live statistics.',
      };
  }
}

export interface OperationsLabState {
  a: number;
  b: number;
  op: '+' | '-' | '*' | '/' | '^';
  result: number | null;
  resultText: string;
}

export function computeOperationsLab(
  a: number,
  b: number,
  op: '+' | '-' | '*' | '/' | '^',
): OperationsLabState {
  let result: number | null = null;
  if (op === '+') result = a + b;
  else if (op === '-') result = a - b;
  else if (op === '*') result = a * b;
  else if (op === '/') result = b === 0 ? null : a / b;
  else if (op === '^') result = Math.pow(a, b);

  return {
    a,
    b,
    op,
    result,
    resultText: result === null ? 'Undefined (÷ 0)' : formatCleanNumber(result),
  };
}

export interface RightTriangleState {
  a: number;
  b: number;
  c: number;
  area: number;
  perimeter: number;
  angleADeg: number;
  angleBDeg: number;
}

export function computeRightTriangle(a: number, b: number): RightTriangleState {
  const safeA = Math.max(1, a);
  const safeB = Math.max(1, b);
  const c = Math.hypot(safeA, safeB);
  const angleADeg = (Math.atan2(safeA, safeB) * 180) / Math.PI;
  const angleBDeg = 90 - angleADeg;
  return {
    a: safeA,
    b: safeB,
    c: Math.round(c * 100) / 100,
    area: Math.round(0.5 * safeA * safeB * 100) / 100,
    perimeter: Math.round((safeA + safeB + c) * 100) / 100,
    angleADeg: Math.round(angleADeg * 10) / 10,
    angleBDeg: Math.round(angleBDeg * 10) / 10,
  };
}

export interface UnitCircleState {
  degrees: number;
  radians: number;
  radiansLabel: string;
  sinVal: number;
  cosVal: number;
  tanLabel: string;
  quadrant: string;
}

const EXACT_RADIAN_LABELS: Record<number, string> = {
  0: '0',
  30: 'π/6',
  45: 'π/4',
  60: 'π/3',
  90: 'π/2',
  120: '2π/3',
  135: '3π/4',
  150: '5π/6',
  180: 'π',
  210: '7π/6',
  225: '5π/4',
  240: '4π/3',
  270: '3π/2',
  300: '5π/3',
  315: '7π/4',
  330: '11π/6',
  360: '2π',
};

export function computeUnitCircleState(degrees: number): UnitCircleState {
  const normDeg = ((Math.round(degrees) % 360) + 360) % 360;
  const displayDeg = degrees === 360 ? 360 : normDeg;
  const radians = (displayDeg * Math.PI) / 180;
  const rawSin = Math.sin(radians);
  const rawCos = Math.cos(radians);
  const sinVal = Math.abs(rawSin) < 1e-10 ? 0 : Math.round(rawSin * 1000) / 1000;
  const cosVal = Math.abs(rawCos) < 1e-10 ? 0 : Math.round(rawCos * 1000) / 1000;

  let tanLabel = 'Undefined';
  if (Math.abs(rawCos) > 1e-6) {
    const tanVal = Math.round((rawSin / rawCos) * 1000) / 1000;
    tanLabel = Object.is(tanVal, -0) ? '0' : String(tanVal);
  }

  let quadrant = 'Axis';
  if (normDeg > 0 && normDeg < 90) quadrant = 'Quadrant I';
  else if (normDeg > 90 && normDeg < 180) quadrant = 'Quadrant II';
  else if (normDeg > 180 && normDeg < 270) quadrant = 'Quadrant III';
  else if (normDeg > 270 && normDeg < 360) quadrant = 'Quadrant IV';

  const radiansLabel =
    EXACT_RADIAN_LABELS[displayDeg] ?? `${(radians / Math.PI).toFixed(2)}π`;

  return {
    degrees: displayDeg,
    radians,
    radiansLabel,
    sinVal,
    cosVal,
    tanLabel,
    quadrant,
  };
}

export interface SequenceLabState {
  terms: number[];
  nthTerm: number;
  partialSum: number;
}

export function computeSequenceTerms(
  mode: 'arithmetic' | 'geometric',
  a1: number,
  step: number,
  count: number,
): SequenceLabState {
  const safeCount = Math.max(1, Math.min(8, Math.round(count)));
  const terms: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    const term =
      mode === 'arithmetic'
        ? a1 + i * step
        : Math.round(a1 * Math.pow(step, i) * 100) / 100;
    terms.push(term);
  }
  const partialSum =
    Math.round(terms.reduce((acc, v) => acc + v, 0) * 100) / 100;
  return {
    terms,
    nthTerm: terms[terms.length - 1],
    partialSum,
  };
}

export interface ComplexLabState {
  re: number;
  im: number;
  modulus: number;
  conjugateRe: number;
  conjugateIm: number;
  angleDeg: number;
}

export function computeComplexVector(
  a: number,
  b: number,
  quarterTurns = 0,
): ComplexLabState {
  const turns = ((quarterTurns % 4) + 4) % 4;
  let re = a;
  let im = b;
  for (let i = 0; i < turns; i++) {
    const nextRe = -im;
    const nextIm = re;
    re = nextRe;
    im = nextIm;
  }
  const modulus = Math.round(Math.hypot(re, im) * 100) / 100;
  const angleDeg =
    re === 0 && im === 0
      ? 0
      : Math.round(((Math.atan2(im, re) * 180) / Math.PI) * 10) / 10;
  return {
    re,
    im,
    modulus,
    conjugateRe: re,
    conjugateIm: -im,
    angleDeg,
  };
}

export interface Vector2DLabState {
  dot: number;
  det: number;
  area: number;
  angleDeg: number | null;
  isOrthogonal: boolean;
}

export function computeVector2D(
  u: [number, number],
  v: [number, number],
): Vector2DLabState {
  const dot = u[0] * v[0] + u[1] * v[1];
  const det = u[0] * v[1] - u[1] * v[0];
  const magU = Math.hypot(u[0], u[1]);
  const magV = Math.hypot(v[0], v[1]);
  let angleDeg: number | null = null;
  if (magU > 0 && magV > 0) {
    const cosTheta = Math.max(-1, Math.min(1, dot / (magU * magV)));
    angleDeg = Math.round(((Math.acos(cosTheta) * 180) / Math.PI) * 10) / 10;
  }
  return {
    dot,
    det,
    area: Math.abs(det),
    angleDeg,
    isOrthogonal: magU > 0 && magV > 0 && dot === 0,
  };
}

export interface StatsSummary {
  mean: number;
  median: number;
  variance: number;
  stdDev: number;
  min: number;
  max: number;
}

export function computeStatsSummary(values: number[]): StatsSummary {
  if (values.length === 0) {
    return { mean: 0, median: 0, variance: 0, stdDev: 0, min: 0, max: 0 };
  }
  const sorted = [...values].sort((x, y) => x - y);
  const sum = values.reduce((acc, v) => acc + v, 0);
  const mean = sum / values.length;
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1
      ? sorted[mid]
      : (sorted[mid - 1] + sorted[mid]) / 2;
  const variance =
    values.reduce((acc, v) => acc + (v - mean) * (v - mean), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  return {
    mean: Math.round(mean * 100) / 100,
    median: Math.round(median * 100) / 100,
    variance: Math.round(variance * 100) / 100,
    stdDev: Math.round(stdDev * 100) / 100,
    min: sorted[0],
    max: sorted[sorted.length - 1],
  };
}

export interface GraphGuidance {
  distance: number;
  isWithinTolerance: boolean;
  directionHint: string;
}

/**
 * Computes gentle directional guidance for InteractiveGraphWidget after a wrong check.
 */
export function computeGraphGuidance(
  currentPoint: [number, number],
  targetPoint: [number, number],
  tolerance: number,
): GraphGuidance {
  const dx = targetPoint[0] - currentPoint[0];
  const dy = targetPoint[1] - currentPoint[1];
  const distance = Math.round(Math.hypot(dx, dy) * 100) / 100;
  const isWithinTolerance = distance <= tolerance;

  if (isWithinTolerance) {
    return {
      distance,
      isWithinTolerance: true,
      directionHint: 'Right on target — press Check Answer!',
    };
  }

  const dirs: string[] = [];
  if (Math.abs(dx) > tolerance * 0.5) {
    dirs.push(dx > 0 ? 'right' : 'left');
  }
  if (Math.abs(dy) > tolerance * 0.5) {
    dirs.push(dy > 0 ? 'up' : 'down');
  }

  const moveStr =
    dirs.length > 0 ? `Try moving ${dirs.join(' and ')}` : 'Almost there — nudge slightly';

  return {
    distance,
    isWithinTolerance: false,
    directionHint: `${moveStr} (${distance} units away)`,
  };
}
