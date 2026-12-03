import type { TopicId } from '../types/curriculum';
import {
  evaluateLatexWithVariable,
  evaluateScratchpadExpression,
} from './interactiveLab';

export type ProblemLabContext =
  | {
      kind: 'ops_fractions';
      n1: number;
      d1: number;
      n2: number;
      d2: number;
      op: '+' | '-' | '*' | '/';
    }
  | {
      kind: 'ops_precedence';
      displayExpr: string;
      steps: {
        label: string;
        correctFirst: boolean;
        feedback: string;
        reducedExpr?: string;
      }[];
    }
  | {
      kind: 'ops_arithmetic_pair';
      a: number;
      b: number;
      op: '+' | '-' | '*' | '/';
    }
  | {
      kind: 'ops_percent';
      percent: number;
      base: number;
    }
  | {
      kind: 'ops_modulo';
      dividend: number;
      modulus: number;
    }
  | {
      kind: 'alg_balance';
      /** LHS = lhsA * x + lhsB, RHS = rhsA * x + rhsB */
      lhsA: number;
      lhsB: number;
      rhsA: number;
      rhsB: number;
      equationLabel: string;
      solutionX: number | null;
    }
  | {
      kind: 'alg_angles';
      knownAngles: number[];
      targetSum: number;
    }
  | {
      kind: 'alg_geometry_shape';
      shape: 'rectangle' | 'triangle' | 'right_triangle' | 'circle' | 'trapezoid' | 'cylinder';
      dims: Record<string, number>;
      metricLabel: string;
    }
  | {
      kind: 'alg_two_points';
      p1: [number, number];
      p2: [number, number];
    }
  | {
      kind: 'exp_power_match';
      base: number;
      targetValue?: number;
      targetExp?: number;
      mode: 'solve_x' | 'evaluate';
    }
  | {
      kind: 'exp_rule_factors';
      rule: 'product' | 'quotient';
      m: number;
      n: number;
    }
  | {
      kind: 'trig_right_triangle';
      opposite: number;
      adjacent: number;
      hypotenuse: number;
      askedFunc: 'sin' | 'cos' | 'tan' | 'general';
    }
  | {
      kind: 'trig_unit_circle';
      highlightDeg: number | null;
      promptHint: string;
    }
  | {
      kind: 'trig_wave';
      amplitude: number;
      frequency: number;
      midline: number;
      func: 'sin' | 'cos';
    }
  | {
      kind: 'seq_terms';
      terms: number[];
      mode: 'arithmetic' | 'geometric';
      a1?: number;
      step?: number;
      targetIndex?: number;
    }
  | {
      kind: 'seq_sigma';
      upperN: number;
      bodyLatex: string;
      sampleTerms: number[];
    }
  | {
      kind: 'complex_argand';
      z1: [number, number];
      z2?: [number, number];
      op?: '+' | '-' | '*' | 'conjugate' | 'modulus';
    }
  | {
      kind: 'complex_i_power';
      exponent: number;
    }
  | {
      kind: 'limit_probe';
      approachValue: number | 'infinity';
      exprLatex: string;
      evaluatorLatex: string;
    }
  | {
      kind: 'calc_curve';
      mode: 'derivative' | 'integral';
      exprLatex: string;
      targetX?: number;
      boundA?: number;
      boundB?: number;
    }
  | {
      kind: 'lin_vectors';
      u: [number, number];
      v?: [number, number];
      scalar?: number;
      mode: 'add' | 'sub' | 'dot' | 'scale' | 'norm';
    }
  | {
      kind: 'lin_matrix2x2';
      a: number;
      b: number;
      c: number;
      d: number;
      vec?: [number, number];
      mode: 'det' | 'trace' | 'matvec' | 'eigen';
    }
  | {
      kind: 'prob_marbles';
      labelA: string;
      countA: number;
      labelB: string;
      countB: number;
    }
  | {
      kind: 'prob_dataset';
      values: number[];
      focus: 'mean' | 'median' | 'range' | 'mode' | 'variance' | 'general';
    }
  | {
      kind: 'prob_die';
      promptNote: string;
    }
  | {
      kind: 'func_machine';
      exprLatex: string;
      testX?: number;
    }
  | {
      kind: 'generic_topic_lab';
    };

/**
 * Evaluates a single-variable LaTeX expression f(x) at numeric x using ComputeEngine.
 */
export function evaluateFunctionAtX(exprLatex: string, xVal: number): number | null {
  return evaluateLatexWithVariable(exprLatex, 'x', xVal);
}

function parseIntSafe(s: string): number {
  return Number.parseInt(s.replace(/\s+/g, ''), 10);
}

function extractBlockMath(prompt: string): string | null {
  const blockMatch = prompt.match(/\$\$([\s\S]*?)\$\$/);
  if (blockMatch) return blockMatch[1].trim();
  const inlineMatch = prompt.match(/\$([^$]+)\$/);
  return inlineMatch ? inlineMatch[1].trim() : null;
}

/**
 * Parses a lesson step's prompt into a structured, problem-bound interactive lab context
 * so the manipulative directly mirrors the exact numbers, equation, triangle, dataset,
 * vectors, or curve the learner is solving.
 */
export function parseProblemLabContext(
  topicId: TopicId,
  prompt: string,
): ProblemLabContext {
  const mathBlock = extractBlockMath(prompt) ?? '';

  // -------------------------------------------------------------------------
  // 1. OPERATIONS
  // -------------------------------------------------------------------------
  if (topicId === 'operations') {
    // Two fractions: \frac{a}{b} (+|-|\times|\div) \frac{c}{d}
    const fracMatch = mathBlock.match(
      /\\frac\{(-?\d+)\}\{(-?\d+)\}\s*(\+|-|\\times|\\div)\s*\\frac\{(-?\d+)\}\{(-?\d+)\}/,
    );
    if (fracMatch) {
      const opRaw = fracMatch[3];
      const op: '+' | '-' | '*' | '/' =
        opRaw === '\\times' ? '*' : opRaw === '\\div' ? '/' : (opRaw as '+' | '-');
      return {
        kind: 'ops_fractions',
        n1: parseIntSafe(fracMatch[1]),
        d1: parseIntSafe(fracMatch[2]),
        n2: parseIntSafe(fracMatch[4]),
        d2: parseIntSafe(fracMatch[5]),
        op,
      };
    }

    // Percentage: Compute $25\%$ of $160$
    const pctMatch = prompt.match(/\$(\d+)\\%\$\s*of\s*\$(\d+)\$/i);
    if (pctMatch) {
      return {
        kind: 'ops_percent',
        percent: parseIntSafe(pctMatch[1]),
        base: parseIntSafe(pctMatch[2]),
      };
    }

    // Modulo: $37 \bmod 7$
    const modMatch = prompt.match(/\$(\d+)\s*\\bmod\s*(\d+)\$/);
    if (modMatch) {
      return {
        kind: 'ops_modulo',
        dividend: parseIntSafe(modMatch[1]),
        modulus: parseIntSafe(modMatch[2]),
      };
    }

    // Precedence: a + b \times c
    const addMul = mathBlock.match(/^(\d+)\s*\+\s*(\d+)\s*\\times\s*(\d+)$/);
    if (addMul) {
      const a = parseIntSafe(addMul[1]);
      const b = parseIntSafe(addMul[2]);
      const c = parseIntSafe(addMul[3]);
      return {
        kind: 'ops_precedence',
        displayExpr: `${a} + ${b} × ${c}`,
        steps: [
          {
            label: `${a} + ${b} first`,
            correctFirst: false,
            feedback: 'Multiplication has higher precedence than addition in PEMDAS.',
          },
          {
            label: `${b} × ${c} first`,
            correctFirst: true,
            feedback: `Right! Multiply first: ${b} × ${c} = ${b * c}. Now add ${a}.`,
            reducedExpr: `${a} + ${b * c}`,
          },
        ],
      };
    }

    // Precedence: a \times b - c
    const mulSub = mathBlock.match(/^(\d+)\s*\\times\s*(\d+)\s*-\s*(\d+)$/);
    if (mulSub) {
      const a = parseIntSafe(mulSub[1]);
      const b = parseIntSafe(mulSub[2]);
      const c = parseIntSafe(mulSub[3]);
      return {
        kind: 'ops_precedence',
        displayExpr: `${a} × ${b} − ${c}`,
        steps: [
          {
            label: `${a} × ${b} first`,
            correctFirst: true,
            feedback: `Right! Compute ${a} × ${b} = ${a * b} first, then subtract ${c}.`,
            reducedExpr: `${a * b} − ${c}`,
          },
          {
            label: `${b} − ${c} first`,
            correctFirst: false,
            feedback: 'Without parentheses, multiply before subtracting.',
          },
        ],
      };
    }

    // Parentheses: (p + q) \times m
    const parenMul = mathBlock.match(/^\((\d+)\s*\+\s*(\d+)\)\s*\\times\s*(\d+)$/);
    if (parenMul) {
      const p = parseIntSafe(parenMul[1]);
      const q = parseIntSafe(parenMul[2]);
      const m = parseIntSafe(parenMul[3]);
      return {
        kind: 'ops_precedence',
        displayExpr: `(${p} + ${q}) × ${m}`,
        steps: [
          {
            label: `Inside (${p} + ${q}) first`,
            correctFirst: true,
            feedback: `Right! Parentheses come first: ${p} + ${q} = ${p + q}. Now multiply by ${m}.`,
            reducedExpr: `${p + q} × ${m}`,
          },
          {
            label: `${q} × ${m} first`,
            correctFirst: false,
            feedback: 'Parentheses override multiplication — evaluate inside ( ) first.',
          },
        ],
      };
    }

    // Grouping: da \times (db - dc) + dd
    const groupExpr = mathBlock.match(
      /^(\d+)\s*\\times\s*\((\d+)\s*-\s*(\d+)\)\s*\+\s*(\d+)$/,
    );
    if (groupExpr) {
      const da = parseIntSafe(groupExpr[1]);
      const db = parseIntSafe(groupExpr[2]);
      const dc = parseIntSafe(groupExpr[3]);
      const dd = parseIntSafe(groupExpr[4]);
      return {
        kind: 'ops_precedence',
        displayExpr: `${da} × (${db} − ${dc}) + ${dd}`,
        steps: [
          {
            label: `Parentheses (${db} − ${dc}) first`,
            correctFirst: true,
            feedback: `Right! ${db} − ${dc} = ${db - dc}, leaving ${da} × ${db - dc} + ${dd}.`,
            reducedExpr: `${da} × ${db - dc} + ${dd}`,
          },
          {
            label: `${da} × ${db} first`,
            correctFirst: false,
            feedback: 'Evaluate inside the parentheses before multiplying.',
          },
        ],
      };
    }

    // Exponent before subtraction: k^2 - r or a^2 - b(c - 2)
    const sqSub = mathBlock.match(/^(\d+)\^2\s*-\s*(\d+)$/);
    if (sqSub) {
      const k = parseIntSafe(sqSub[1]);
      const r = parseIntSafe(sqSub[2]);
      return {
        kind: 'ops_precedence',
        displayExpr: `${k}² − ${r}`,
        steps: [
          {
            label: `Exponent ${k}² first`,
            correctFirst: true,
            feedback: `Right! ${k}² = ${k * k}. Now subtract ${r}.`,
            reducedExpr: `${k * k} − ${r}`,
          },
          {
            label: `${k} − ${r} first`,
            correctFirst: false,
            feedback: 'Exponents always evaluate before subtraction.',
          },
        ],
      };
    }

    // Simple binary pair: a + b, a - b, a \div b, a \times b
    const simpleBin = mathBlock.match(/^(-?\d+)\s*(\+|-|\\times|\\div)\s*(-?\d+)$/);
    if (simpleBin) {
      const opRaw = simpleBin[2];
      const op: '+' | '-' | '*' | '/' =
        opRaw === '\\times' ? '*' : opRaw === '\\div' ? '/' : (opRaw as '+' | '-');
      return {
        kind: 'ops_arithmetic_pair',
        a: parseIntSafe(simpleBin[1]),
        b: parseIntSafe(simpleBin[3]),
        op,
      };
    }
  }

  // -------------------------------------------------------------------------
  // 2. ALGEBRA & BASIC GEOMETRY
  // -------------------------------------------------------------------------
  if (topicId === 'algebra-geometry') {
    // Linear equation ax + b = c  OR  ax - b = c  OR  ax - b = cx + d
    const eqBoth = mathBlock.match(
      /^(-?\d*)x\s*([+-])\s*(\d+)\s*=\s*(-?\d*)x\s*([+-])\s*(-?\d+)$/,
    );
    if (eqBoth) {
      const lhsA = eqBoth[1] === '' ? 1 : eqBoth[1] === '-' ? -1 : parseIntSafe(eqBoth[1]);
      const lhsB = (eqBoth[2] === '-' ? -1 : 1) * parseIntSafe(eqBoth[3]);
      const rhsA = eqBoth[4] === '' ? 1 : eqBoth[4] === '-' ? -1 : parseIntSafe(eqBoth[4]);
      const rhsB = (eqBoth[5] === '-' ? -1 : 1) * parseIntSafe(eqBoth[6]);
      const sol = lhsA !== rhsA ? (rhsB - lhsB) / (lhsA - rhsA) : null;
      return {
        kind: 'alg_balance',
        lhsA,
        lhsB,
        rhsA,
        rhsB,
        equationLabel: mathBlock,
        solutionX: sol,
      };
    }

    const eqOne = mathBlock.match(/^(-?\d*)x\s*([+-])\s*(\d+)\s*=\s*(-?\d+)$/);
    if (eqOne) {
      const lhsA = eqOne[1] === '' ? 1 : eqOne[1] === '-' ? -1 : parseIntSafe(eqOne[1]);
      const lhsB = (eqOne[2] === '-' ? -1 : 1) * parseIntSafe(eqOne[3]);
      const rhsB = parseIntSafe(eqOne[4]);
      const sol = lhsA !== 0 ? (rhsB - lhsB) / lhsA : null;
      return {
        kind: 'alg_balance',
        lhsA,
        lhsB,
        rhsA: 0,
        rhsB,
        equationLabel: mathBlock,
        solutionX: sol,
      };
    }

    // Triangle interior angles: $ang1^\circ$ and $ang2^\circ$
    const twoAngles = prompt.match(/\$(\d+)\^\\circ\$\s*and\s*\$(\d+)\^\\circ\$/);
    if (twoAngles) {
      return {
        kind: 'alg_angles',
        knownAngles: [parseIntSafe(twoAngles[1]), parseIntSafe(twoAngles[2])],
        targetSum: 180,
      };
    }

    // Supplementary angle
    const suppAngle = prompt.match(/supplementary[\s\S]*?\$(\d+)\^\\circ\$/i);
    if (suppAngle) {
      return {
        kind: 'alg_angles',
        knownAngles: [parseIntSafe(suppAngle[1])],
        targetSum: 180,
      };
    }

    // Rectangle width & height
    const rectMatch = prompt.match(/rectangle[\s\S]*?width\s*\$(\d+)\$\s*and\s*height\s*\$(\d+)\$/i);
    if (rectMatch) {
      return {
        kind: 'alg_geometry_shape',
        shape: 'rectangle',
        dims: { width: parseIntSafe(rectMatch[1]), height: parseIntSafe(rectMatch[2]) },
        metricLabel: /perimeter/i.test(prompt) ? 'perimeter' : 'area',
      };
    }

    // Triangle base & height
    const triMatch = prompt.match(/triangle[\s\S]*?base\s*\$(\d+)\$\s*and\s*height\s*\$(\d+)\$/i);
    if (triMatch) {
      return {
        kind: 'alg_geometry_shape',
        shape: 'triangle',
        dims: { base: parseIntSafe(triMatch[1]), height: parseIntSafe(triMatch[2]) },
        metricLabel: 'area',
      };
    }

    // Right triangle legs
    const rightTriMatch = prompt.match(/legs of length\s*\$(\d+)\$\s*and\s*\$(\d+)\$/i);
    if (rightTriMatch) {
      return {
        kind: 'alg_geometry_shape',
        shape: 'right_triangle',
        dims: { a: parseIntSafe(rightTriMatch[1]), b: parseIntSafe(rightTriMatch[2]) },
        metricLabel: 'hypotenuse',
      };
    }

    // Circle radius
    const circleMatch = prompt.match(/circle has radius\s*\$r\s*=\s*(\d+)\$/i);
    if (circleMatch) {
      return {
        kind: 'alg_geometry_shape',
        shape: 'circle',
        dims: { r: parseIntSafe(circleMatch[1]) },
        metricLabel: /circumference/i.test(prompt) ? 'circumference' : 'area',
      };
    }

    // Trapezoid
    const trapMatch = prompt.match(
      /trapezoid[\s\S]*?bases\s*\$(\d+)\$\s*and\s*\$(\d+)\$[\s\S]*?height\s*\$(\d+)\$/i,
    );
    if (trapMatch) {
      return {
        kind: 'alg_geometry_shape',
        shape: 'trapezoid',
        dims: {
          b1: parseIntSafe(trapMatch[1]),
          b2: parseIntSafe(trapMatch[2]),
          h: parseIntSafe(trapMatch[3]),
        },
        metricLabel: 'area',
      };
    }

    // Two coordinate points (x1, y1) and (x2, y2)
    const ptsMatch = prompt.match(
      /\$\s*[PQ]?\((-?\d+),\s*(-?\d+)\)\$\s*and\s*\$\s*[PQ]?\((-?\d+),\s*(-?\d+)\)\$/,
    );
    if (ptsMatch) {
      return {
        kind: 'alg_two_points',
        p1: [parseIntSafe(ptsMatch[1]), parseIntSafe(ptsMatch[2])],
        p2: [parseIntSafe(ptsMatch[3]), parseIntSafe(ptsMatch[4])],
      };
    }
  }

  // -------------------------------------------------------------------------
  // 3. EXPONENTIALS
  // -------------------------------------------------------------------------
  if (topicId === 'exponentials') {
    const solveExp = mathBlock.match(/^(\d+)\^x\s*=\s*(\d+)$/);
    if (solveExp) {
      return {
        kind: 'exp_power_match',
        base: parseIntSafe(solveExp[1]),
        targetValue: parseIntSafe(solveExp[2]),
        mode: 'solve_x',
      };
    }

    const evalPow = mathBlock.match(/^(\d+)\^\{?(\d+)\}?$/);
    if (evalPow) {
      return {
        kind: 'exp_power_match',
        base: parseIntSafe(evalPow[1]),
        targetExp: parseIntSafe(evalPow[2]),
        mode: 'evaluate',
      };
    }

    const prodRule = mathBlock.match(/^x\^\{?(\d+)\}?\s*\\cdot\s*x\^\{?(\d+)\}?$/);
    if (prodRule) {
      return {
        kind: 'exp_rule_factors',
        rule: 'product',
        m: parseIntSafe(prodRule[1]),
        n: parseIntSafe(prodRule[2]),
      };
    }

    const quotRule = mathBlock.match(/^\\frac\{x\^\{?(\d+)\}?\}\{x\^\{?(\d+)\}?\}$/);
    if (quotRule) {
      return {
        kind: 'exp_rule_factors',
        rule: 'quotient',
        m: parseIntSafe(quotRule[1]),
        n: parseIntSafe(quotRule[2]),
      };
    }
  }

  // -------------------------------------------------------------------------
  // 4. FUNCTIONS
  // -------------------------------------------------------------------------
  if (topicId === 'functions') {
    const fxMatch = prompt.match(/f\(x\)\s*=\s*([^$,\n]+)/);
    const evalAtMatch = prompt.match(/f\((-?\d+)\)/);
    if (fxMatch) {
      return {
        kind: 'func_machine',
        exprLatex: fxMatch[1].trim(),
        testX: evalAtMatch ? parseIntSafe(evalAtMatch[1]) : undefined,
      };
    }
  }

  // -------------------------------------------------------------------------
  // 5. TRIGONOMETRY
  // -------------------------------------------------------------------------
  if (topicId === 'trigonometry') {
    // Explicit right triangle sides
    const rtMatch = prompt.match(
      /opposite[^0-9]*(\d+)[^0-9]*adjacent[^0-9]*(\d+)[^0-9]*hypotenuse[^0-9]*(\d+)/i,
    );
    if (rtMatch) {
      const askedFunc = /\\cos/.test(prompt)
        ? 'cos'
        : /\\tan/.test(prompt)
          ? 'tan'
          : /\\sin/.test(prompt)
            ? 'sin'
            : 'general';
      return {
        kind: 'trig_right_triangle',
        opposite: parseIntSafe(rtMatch[1]),
        adjacent: parseIntSafe(rtMatch[2]),
        hypotenuse: parseIntSafe(rtMatch[3]),
        askedFunc,
      };
    }

    // Wave: y = -?A \sin(Bx) + C
    const waveMatch = mathBlock.match(
      /^y\s*=\s*(-?)(\d+)?\\(sin|cos)\((\d*)x\)(?:\s*\+\s*(\d+))?$/,
    );
    if (waveMatch) {
      const sign = waveMatch[1] === '-' ? -1 : 1;
      const amp = sign * (waveMatch[2] ? parseIntSafe(waveMatch[2]) : 1);
      const func = waveMatch[3] as 'sin' | 'cos';
      const freq = waveMatch[4] ? parseIntSafe(waveMatch[4]) : 1;
      const midline = waveMatch[5] ? parseIntSafe(waveMatch[5]) : 0;
      return {
        kind: 'trig_wave',
        amplitude: amp,
        frequency: freq,
        midline,
        func,
      };
    }

    // Degree or radian hint for Unit Circle
    const degMatch = prompt.match(/\$(\d+)\^\\circ\$/);
    if (degMatch) {
      return {
        kind: 'trig_unit_circle',
        highlightDeg: parseIntSafe(degMatch[1]),
        promptHint: `Explore ${degMatch[1]}° on the unit circle below`,
      };
    }
  }

  // -------------------------------------------------------------------------
  // 6. SEQUENCES & SERIES
  // -------------------------------------------------------------------------
  if (topicId === 'sequences-series') {
    // Explicit listed terms: a, b, c, d, ?
    const listMatch = mathBlock.match(
      /^(-?\d+),\\;\s*(-?\d+),\\;\s*(-?\d+)(?:,\\;\s*(-?\d+))?/,
    );
    if (listMatch) {
      const terms = [listMatch[1], listMatch[2], listMatch[3], listMatch[4]]
        .filter(Boolean)
        .map((v) => parseIntSafe(v!));
      const isArith = terms.length >= 3 && terms[1] - terms[0] === terms[2] - terms[1];
      return {
        kind: 'seq_terms',
        terms,
        mode: isArith ? 'arithmetic' : 'geometric',
        a1: terms[0],
        step: isArith ? terms[1] - terms[0] : terms[0] !== 0 ? terms[1] / terms[0] : 2,
      };
    }

    // Explicit a_1 and d or r
    const a1dMatch = prompt.match(/a_1\s*=\s*(-?\d+)[\s\S]*?(?:d|r)\s*=\s*(-?\d+)/);
    if (a1dMatch) {
      const isGeo = /geometric|ratio\s*\$r/i.test(prompt);
      const a1 = parseIntSafe(a1dMatch[1]);
      const step = parseIntSafe(a1dMatch[2]);
      const terms = Array.from({ length: 4 }, (_, i) =>
        isGeo ? a1 * Math.pow(step, i) : a1 + i * step,
      );
      return {
        kind: 'seq_terms',
        terms,
        mode: isGeo ? 'geometric' : 'arithmetic',
        a1,
        step,
      };
    }

    // Finite sigma sum: \sum_{k=1}^{n} ...
    const sigmaMatch = mathBlock.match(/\\sum_\{k=1\}\^\{(\d+)\}\s*(.+)$/);
    if (sigmaMatch) {
      const upperN = Math.min(10, parseIntSafe(sigmaMatch[1]));
      const body = sigmaMatch[2].trim();
      const sampleTerms: number[] = [];
      for (let k = 1; k <= upperN; k++) {
        const val = evaluateLatexWithVariable(body, 'k', k);
        if (val !== null) {
          sampleTerms.push(Math.round(val * 1000) / 1000);
        }
      }
      if (sampleTerms.length === upperN) {
        return {
          kind: 'seq_sigma',
          upperN,
          bodyLatex: body,
          sampleTerms,
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // 7. COMPLEX NUMBERS
  // -------------------------------------------------------------------------
  if (topicId === 'complex-numbers') {
    const iPow = mathBlock.match(/^i\^\{?(\d+)\}?$/);
    if (iPow) {
      return {
        kind: 'complex_i_power',
        exponent: parseIntSafe(iPow[1]),
      };
    }

    const twoComplex = mathBlock.match(
      /\((-?\d+)\s*([+-])\s*(\d+)i\)\s*([+-]?)\s*\((-?\d+)\s*([+-])\s*(\d+)i\)/,
    );
    if (twoComplex) {
      const z1: [number, number] = [
        parseIntSafe(twoComplex[1]),
        (twoComplex[2] === '-' ? -1 : 1) * parseIntSafe(twoComplex[3]),
      ];
      const z2: [number, number] = [
        parseIntSafe(twoComplex[5]),
        (twoComplex[6] === '-' ? -1 : 1) * parseIntSafe(twoComplex[7]),
      ];
      const op: '+' | '-' | '*' =
        twoComplex[4] === '+' ? '+' : twoComplex[4] === '-' ? '-' : '*';
      return { kind: 'complex_argand', z1, z2, op };
    }

    const singleZ = prompt.match(/z\s*=\s*(-?\d+)\s*([+-])\s*(\d+)i/);
    if (singleZ) {
      const z1: [number, number] = [
        parseIntSafe(singleZ[1]),
        (singleZ[2] === '-' ? -1 : 1) * parseIntSafe(singleZ[3]),
      ];
      const op = /conjugate/i.test(prompt)
        ? 'conjugate'
        : /modulus|\|z\||\|3/i.test(prompt)
          ? 'modulus'
          : undefined;
      return { kind: 'complex_argand', z1, op };
    }
  }

  // -------------------------------------------------------------------------
  // 8. LIMITS
  // -------------------------------------------------------------------------
  if (topicId === 'limits') {
    const limMatch = mathBlock.match(/\\lim_\{x\s*\\to\s*(-?\d+|\\infty)\+?\}\s*(.+)$/);
    if (limMatch) {
      const targetRaw = limMatch[1];
      const expr = limMatch[2].trim();
      const approachValue: number | 'infinity' =
        targetRaw === '\\infty' ? 'infinity' : parseIntSafe(targetRaw);
      // Strip outer parentheses if wrapped
      const cleanExpr =
        expr.startsWith('(') && expr.endsWith(')')
          ? expr.slice(1, -1)
          : expr.replace(/^\\left\(|\\right\)$/g, '');
      const testVal = evaluateFunctionAtX(
        cleanExpr,
        approachValue === 'infinity' ? 10 : approachValue + 0.5,
      );
      if (testVal !== null) {
        return {
          kind: 'limit_probe',
          approachValue,
          exprLatex: cleanExpr,
          evaluatorLatex: cleanExpr,
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // 9. CALCULUS
  // -------------------------------------------------------------------------
  if (topicId === 'calculus') {
    // Definite integral \int_a^b expr dx
    const intMatch = mathBlock.match(/\\int_\{?(-?\d+)\}?\^\{?(-?\d+)\}?\s*(.+?)\\,?dx/);
    if (intMatch) {
      const a = parseIntSafe(intMatch[1]);
      const b = parseIntSafe(intMatch[2]);
      const expr = intMatch[3].trim();
      if (evaluateFunctionAtX(expr, (a + b) / 2) !== null) {
        return {
          kind: 'calc_curve',
          mode: 'integral',
          exprLatex: expr,
          boundA: a,
          boundB: b,
        };
      }
    }

    // Derivative of f(x) = ... at x = c
    const fxMatch = prompt.match(/f\(x\)\s*=\s*([^$,\n]+)/);
    const atXMatch = prompt.match(/(?:at\s*\$x\s*=\s*(-?\d+)\$|f'\((-?\d+)\))/);
    if (fxMatch) {
      const expr = fxMatch[1].trim();
      if (evaluateFunctionAtX(expr, 1) !== null) {
        const targetX = atXMatch
          ? parseIntSafe(atXMatch[1] ?? atXMatch[2])
          : 1;
        return {
          kind: 'calc_curve',
          mode: 'derivative',
          exprLatex: expr,
          targetX,
        };
      }
    }
  }

  // -------------------------------------------------------------------------
  // 10. LINEAR ALGEBRA
  // -------------------------------------------------------------------------
  if (topicId === 'linear-algebra') {
    // Matrix-vector product
    const mvMatch = mathBlock.match(
      /\\begin\{pmatrix\}\s*(-?\d+)\s*&\s*(-?\d+)\s*\\\\\s*(-?\d+)\s*&\s*(-?\d+)\s*\\end\{pmatrix\}\s*\\begin\{pmatrix\}\s*(-?\d+)\s*\\\\\s*(-?\d+)\s*\\end\{pmatrix\}/,
    );
    if (mvMatch) {
      return {
        kind: 'lin_matrix2x2',
        a: parseIntSafe(mvMatch[1]),
        b: parseIntSafe(mvMatch[2]),
        c: parseIntSafe(mvMatch[3]),
        d: parseIntSafe(mvMatch[4]),
        vec: [parseIntSafe(mvMatch[5]), parseIntSafe(mvMatch[6])],
        mode: 'matvec',
      };
    }

    // 2x2 Matrix (det, trace, eigen)
    const matMatch = prompt.match(
      /\\begin\{pmatrix\}\s*(-?\d+)\s*&\s*(-?\d+)\s*\\\\\s*(-?\d+)\s*&\s*(-?\d+)\s*\\end\{pmatrix\}/,
    );
    if (matMatch) {
      const mode = /trace/i.test(prompt)
        ? 'trace'
        : /eigen/i.test(prompt)
          ? 'eigen'
          : 'det';
      return {
        kind: 'lin_matrix2x2',
        a: parseIntSafe(matMatch[1]),
        b: parseIntSafe(matMatch[2]),
        c: parseIntSafe(matMatch[3]),
        d: parseIntSafe(matMatch[4]),
        mode,
      };
    }

    // Two column vectors added/subtracted
    const colVecs = mathBlock.match(
      /\\begin\{pmatrix\}\s*(-?\d+)\s*\\\\\s*(-?\d+)\s*\\end\{pmatrix\}\s*([+-])\s*\\begin\{pmatrix\}\s*(-?\d+)\s*\\\\\s*(-?\d+)\s*\\end\{pmatrix\}/,
    );
    if (colVecs) {
      return {
        kind: 'lin_vectors',
        u: [parseIntSafe(colVecs[1]), parseIntSafe(colVecs[2])],
        v: [parseIntSafe(colVecs[4]), parseIntSafe(colVecs[5])],
        mode: colVecs[3] === '-' ? 'sub' : 'add',
      };
    }

    // Scalar * vector
    const scalarVec = mathBlock.match(
      /^(-?\d+)\s*\\begin\{pmatrix\}\s*(-?\d+)\s*\\\\\s*(-?\d+)\s*\\end\{pmatrix\}$/,
    );
    if (scalarVec) {
      return {
        kind: 'lin_vectors',
        u: [parseIntSafe(scalarVec[2]), parseIntSafe(scalarVec[3])],
        scalar: parseIntSafe(scalarVec[1]),
        mode: 'scale',
      };
    }

    // 2D dot product \langle u1, u2 \rangle \cdot \langle v1, v2 \rangle
    const dotMatch = mathBlock.match(
      /\\langle\s*(-?\d+),\s*(-?\d+)\s*\\rangle\s*\\cdot\s*\\langle\s*(-?\d+),\s*(-?\d+)\s*\\rangle/,
    );
    if (dotMatch) {
      return {
        kind: 'lin_vectors',
        u: [parseIntSafe(dotMatch[1]), parseIntSafe(dotMatch[2])],
        v: [parseIntSafe(dotMatch[3]), parseIntSafe(dotMatch[4])],
        mode: 'dot',
      };
    }

    // Magnitude of 2D vector
    const normMatch = prompt.match(/\\langle\s*(-?\d+),\s*(-?\d+)\s*\\rangle/);
    if (normMatch && /length|magnitude|norm/i.test(prompt)) {
      return {
        kind: 'lin_vectors',
        u: [parseIntSafe(normMatch[1]), parseIntSafe(normMatch[2])],
        mode: 'norm',
      };
    }
  }

  // -------------------------------------------------------------------------
  // 11. PROBABILITY & STATISTICS
  // -------------------------------------------------------------------------
  if (topicId === 'probability-statistics') {
    // Marbles / tokens bag: $3$ red marbles and $5$ blue marbles
    const bagMatch = prompt.match(
      /\$(\d+)\$\s+(\w+)\s+(?:marbles|tokens)\s+and\s+\$(\d+)\$\s+(\w+)\s+(?:marbles|tokens)/i,
    );
    if (bagMatch) {
      return {
        kind: 'prob_marbles',
        countA: parseIntSafe(bagMatch[1]),
        labelA: bagMatch[2],
        countB: parseIntSafe(bagMatch[3]),
        labelB: bagMatch[4],
      };
    }

    // Dataset \{a, b, c, d, ...\}
    const datasetMatch = mathBlock.match(/\\\{([\s\S]*?)\\\}/);
    if (datasetMatch) {
      const nums = datasetMatch[1]
        .replace(/\\;/g, '')
        .split(',')
        .map((s) => Number.parseFloat(s.trim()))
        .filter((n) => Number.isFinite(n));
      if (nums.length >= 3) {
        const focus = /median/i.test(prompt)
          ? 'median'
          : /range/i.test(prompt)
            ? 'range'
            : /mode/i.test(prompt)
              ? 'mode'
              : /variance|standard deviation/i.test(prompt)
                ? 'variance'
                : /mean/i.test(prompt)
                  ? 'mean'
                  : 'general';
        return {
          kind: 'prob_dataset',
          values: nums,
          focus,
        };
      }
    }

    // 6-sided die
    if (/6-sided die/i.test(prompt)) {
      return {
        kind: 'prob_die',
        promptNote: 'Tap the favorable die faces below to count outcomes out of 6.',
      };
    }
  }

  return { kind: 'generic_topic_lab' };
}
