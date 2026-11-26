import { ComputeEngine } from '@cortex-js/compute-engine';

let engineInstance: ComputeEngine | null = null;

function getEngine(): ComputeEngine {
  if (!engineInstance) {
    engineInstance = new ComputeEngine();
  }
  return engineInstance;
}

/**
 * Checks whether a user-entered LaTeX/math expression is symbolically
 * equivalent to the target solution using @cortex-js/compute-engine.
 */
export function checkMathEquivalence(
  userInput: string,
  solutionLatex: string,
): boolean {
  const trimmedInput = userInput.trim();
  const trimmedSolution = solutionLatex.trim();

  if (!trimmedInput || !trimmedSolution) {
    return false;
  }

  try {
    const ce = getEngine();
    const userExpr = ce.parse(trimmedInput);
    const solExpr = ce.parse(trimmedSolution);

    if (!userExpr || !solExpr) {
      return false;
    }

    // Reject expressions with syntax errors
    if (userExpr.errors && userExpr.errors.length > 0) {
      return false;
    }

    const directEqual = userExpr.isEqual(solExpr);
    if (directEqual === true) {
      return true;
    }
    if (directEqual === false) {
      return false;
    }

    // Fallback when symbolic isEqual is undecidable (undefined):
    // compare canonical simplified difference against 0.
    const diff = ce.box(['Subtract', userExpr, solExpr]).simplify();
    return diff.isEqual(0) === true;
  } catch {
    return false;
  }
}

/**
 * Checks whether the movable point is within Euclidean `tolerance` of `targetPoint`.
 */
export function checkPointWithinTolerance(
  currentPoint: [number, number],
  targetPoint: [number, number],
  tolerance: number,
): boolean {
  const dx = currentPoint[0] - targetPoint[0];
  const dy = currentPoint[1] - targetPoint[1];
  return Math.hypot(dx, dy) <= tolerance;
}

/**
 * Evaluates the 2D graph curve controlled by a key point `(h, k)`.
 * - quadratic: vertex form y = (x - h)^2 + k
 * - linear: slope-1 line passing through (h, k), y = (x - h) + k
 */
export function evaluateGraphFunction(
  functionType: 'linear' | 'quadratic',
  point: [number, number],
  x: number,
): number {
  const [h, k] = point;
  if (functionType === 'quadratic') {
    return (x - h) * (x - h) + k;
  }
  return x - h + k;
}

function formatNumberClean(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  if (Object.is(rounded, -0) || rounded === 0) {
    return '0';
  }
  return String(rounded);
}

/**
 * Formats the live LaTeX equation string for the interactive graph widget.
 */
export function formatEquationLatex(
  functionType: 'linear' | 'quadratic',
  point: [number, number],
): string {
  const h = Math.round(point[0] * 100) / 100;
  const k = Math.round(point[1] * 100) / 100;

  if (functionType === 'quadratic') {
    let xPart = 'x^2';
    if (h > 0) {
      xPart = `(x - ${formatNumberClean(h)})^2`;
    } else if (h < 0) {
      xPart = `(x + ${formatNumberClean(Math.abs(h))})^2`;
    }

    if (k > 0) {
      return `y = ${xPart} + ${formatNumberClean(k)}`;
    }
    if (k < 0) {
      return `y = ${xPart} - ${formatNumberClean(Math.abs(k))}`;
    }
    return `y = ${xPart}`;
  }

  // Linear: y = x + (k - h)
  const intercept = Math.round((k - h) * 100) / 100;
  if (intercept > 0) {
    return `y = x + ${formatNumberClean(intercept)}`;
  }
  if (intercept < 0) {
    return `y = x - ${formatNumberClean(Math.abs(intercept))}`;
  }
  return 'y = x';
}
