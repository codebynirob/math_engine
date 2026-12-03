import type { LessonStep } from '../../types/lesson';
import {
  formatFractionLatex,
  getDifficultyForDay,
  makeMcqStep,
  pick,
  randInt,
} from '../generatorHelpers';

// ---------------------------------------------------------------------------
// 5. TRIGONOMETRY (10 problems per day)
// ---------------------------------------------------------------------------
export function generateTrigonometrySteps(
  day: number,
  rng: () => number,
): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const degChoices = [
      { deg: 90, rad: '\\frac{\\pi}{2}', wrong: ['\\frac{\\pi}{4}', '\\pi', '\\frac{\\pi}{3}'] },
      { deg: 180, rad: '\\pi', wrong: ['\\frac{\\pi}{2}', '2\\pi', '\\frac{3\\pi}{2}'] },
      { deg: 60, rad: '\\frac{\\pi}{3}', wrong: ['\\frac{\\pi}{6}', '\\frac{\\pi}{4}', '\\frac{2\\pi}{3}'] },
      { deg: 45, rad: '\\frac{\\pi}{4}', wrong: ['\\frac{\\pi}{3}', '\\frac{\\pi}{6}', '\\frac{\\pi}{2}'] },
    ];
    const chosen = pick(rng, degChoices);

    const radToDeg = pick(rng, [
      { rad: '\\frac{\\pi}{6}', deg: 30 },
      { rad: '\\frac{\\pi}{3}', deg: 60 },
      { rad: '\\frac{\\pi}{2}', deg: 90 },
      { rad: '\\frac{3\\pi}{2}', deg: 270 },
    ]);

    const amp = randInt(rng, 2, 7);
    const compDeg = randInt(rng, 15, 75);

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
      makeMcqStep(
        rng,
        `trig-d${day}-s5`,
        `In the same $3\\text{-}4\\text{-}5$ right triangle (opposite $= 3$, adjacent $= 4$, hypotenuse $= 5$), what is $\\cos(\\theta)$?`,
        `$\\frac{4}{5}$`,
        [`$\\frac{3}{5}$`, `$\\frac{4}{3}$`, `$\\frac{5}{4}$`],
        'Recall CAH: $\\cos(\\theta) = \\frac{\\text{adjacent}}{\\text{hypotenuse}}$.',
        `Adjacent $= 4$ and hypotenuse $= 5$, so $\\cos(\\theta) = \\frac{4}{5}$.`,
      ),
      {
        id: `trig-d${day}-s6`,
        type: 'math_input',
        prompt: `Convert $${radToDeg.rad}$ radians into degrees (enter the number only):`,
        hint: `Replace $\\pi$ with $180^\\circ$ and simplify.`,
        explanation: `Substituting $\\pi = 180^\\circ$ yields $${radToDeg.deg}^\\circ$.`,
        config: { placeholder: 'Enter degrees', solutionLatex: String(radToDeg.deg) },
      },
      {
        id: `trig-d${day}-s7`,
        type: 'math_input',
        prompt: `On the unit circle, what is the exact value of $$\\cos(0)$$`,
        hint: `At angle $0$, the point on the unit circle is $(1, 0)$, and $\\cos(0)$ is its $x$-coordinate.`,
        explanation: `The $x$-coordinate at angle $0$ on the unit circle is $1$, so $\\cos(0) = 1$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: '1' },
      },
      {
        id: `trig-d${day}-s8`,
        type: 'math_input',
        prompt: `On the unit circle, evaluate $$\\sin\\left(\\frac{\\pi}{2}\\right)$$`,
        hint: `At $90^\\circ = \\frac{\\pi}{2}$, the point on the unit circle is $(0, 1)$, and $\\sin$ is the $y$-coordinate.`,
        explanation: `At the top of the unit circle $(0, 1)$, the $y$-coordinate is $1$, so $\\sin(\\pi/2) = 1$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: '1' },
      },
      {
        id: `trig-d${day}-s9`,
        type: 'math_input',
        prompt: `What is the maximum value reached by the wave $$y = ${amp}\\sin(x)$$`,
        hint: `Since $\\sin(x)$ ranges between $-1$ and $1$, multiply the maximum $1$ by $${amp}$.`,
        explanation: `The maximum of $${amp}\\sin(x)$ is $${amp}(1) = ${amp}$.`,
        config: { placeholder: 'Enter maximum value', solutionLatex: String(amp) },
      },
      {
        id: `trig-d${day}-s10`,
        type: 'math_input',
        prompt: `By cofunction symmetry, $\\sin(${compDeg}^\\circ) = \\cos(\\alpha)$ for what acute angle $\\alpha$ (in degrees)?`,
        hint: `Recall $\\sin(\\theta) = \\cos(90^\\circ - \\theta)$.`,
        explanation: `$\\alpha = 90^\\circ - ${compDeg}^\\circ = ${90 - compDeg}^\\circ$.`,
        config: { placeholder: 'Enter angle in degrees', solutionLatex: String(90 - compDeg) },
      },
    ];
  }

  if (tier === 2) {
    const freq = randInt(rng, 2, 5);
    const amp = randInt(rng, 2, 6);
    const anglePick = pick(rng, [
      { expr: '\\sin\\left(\\frac{\\pi}{6}\\right)', sol: '1/2', explain: '$\\sin(\\pi/6) = \\sin(30^\\circ) = \\frac{1}{2}$.' },
      { expr: '\\cos\\left(\\frac{\\pi}{3}\\right)', sol: '1/2', explain: '$\\cos(\\pi/3) = \\cos(60^\\circ) = \\frac{1}{2}$.' },
    ]);

    const midline = randInt(rng, 2, 7);
    const waveMax = midline + amp;
    const hyp8 = 17; // 8-15-17 triangle
    const tan8 = formatFractionLatex(8, 15);
    const cosPiVal = -1;
    const shiftMult = randInt(rng, 2, 5);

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
      {
        id: `trig-d${day}-s5`,
        type: 'math_input',
        prompt: `What is the **maximum value** of the shifted wave $$y = ${amp}\\cos(x) + ${midline}$$`,
        hint: `Since $\\cos(x)$ has maximum $1$, compute $${amp}(1) + ${midline}$.`,
        explanation: `The wave oscillates around midline $${midline}$ with amplitude $${amp}$, reaching $${waveMax}$.`,
        config: { placeholder: 'Enter maximum', solutionLatex: String(waveMax) },
      },
      {
        id: `trig-d${day}-s6`,
        type: 'math_input',
        prompt: `In a right triangle with opposite side $8$, adjacent side $15$, and hypotenuse $${hyp8}$, find $\\tan(\\theta)$ as a fraction:`,
        hint: `Use $\\tan(\\theta) = \\frac{\\text{opposite}}{\\text{adjacent}}$.`,
        explanation: `$\\tan(\\theta) = \\frac{8}{15}$.`,
        config: { placeholder: 'e.g. 8/15', solutionLatex: tan8 },
      },
      {
        id: `trig-d${day}-s7`,
        type: 'math_input',
        prompt: `Evaluate the exact unit-circle value: $$\\cos(\\pi)$$`,
        hint: `At $\\pi$ radians ($180^\\circ$), the unit-circle point is $(-1, 0)$.`,
        explanation: `The $x$-coordinate at $\\pi$ is $-1$, so $\\cos(\\pi) = ${cosPiVal}$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: String(cosPiVal) },
      },
      makeMcqStep(
        rng,
        `trig-d${day}-s8`,
        `Which identity is equivalent to $\\sec(\\theta)$?`,
        `$\\frac{1}{\\cos(\\theta)}$`,
        [`$\\frac{1}{\\sin(\\theta)}$`, `$\\frac{\\cos(\\theta)}{\\sin(\\theta)}$`, `$1 - \\cos(\\theta)$`],
        'Secant is the reciprocal of cosine, while cosecant is the reciprocal of sine.',
        'By definition, $\\sec(\\theta) = \\frac{1}{\\cos(\\theta)}$.',
      ),
      {
        id: `trig-d${day}-s9`,
        type: 'math_input',
        prompt: `Use even/odd symmetry ($\\cos(-x) = \\cos(x)$) to evaluate: $$${shiftMult}\\cos\\left(-\\frac{\\pi}{3}\\right)$$`,
        hint: `$\\cos(-\\pi/3) = \\cos(\\pi/3) = \\frac{1}{2}$, then multiply by $${shiftMult}$.`,
        explanation: `$${shiftMult} \\cdot \\frac{1}{2} = ${formatFractionLatex(shiftMult, 2)}$.`,
        config: {
          placeholder: 'e.g. 3/2',
          solutionLatex: formatFractionLatex(shiftMult, 2),
        },
      },
      {
        id: `trig-d${day}-s10`,
        type: 'math_input',
        prompt: `Evaluate: $$\\sin\\left(\\frac{3\\pi}{2}\\right)$$`,
        hint: `At $\\frac{3\\pi}{2}$ ($270^\\circ$), the point on the unit circle is $(0, -1)$.`,
        explanation: `The $y$-coordinate at $\\frac{3\\pi}{2}$ is $-1$, so $\\sin(3\\pi/2) = -1$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: '-1' },
      },
    ];
  }

  // Tiers 3, 4, 5+
  const k = randInt(rng, 2, 4 + Math.max(0, day - 4));
  const radCoeff = pick(rng, [2, 4, 6]);
  const degVal = radCoeff * 30;
  const sin2Val = formatFractionLatex(2 * 3 * 4, 25); // 24/25
  const cos2Tri = formatFractionLatex(4 * 4 - 3 * 3, 25); // 7/25
  const secVal = formatFractionLatex(5, 4);
  const cscVal = formatFractionLatex(5, 3);
  const cotVal = formatFractionLatex(4, 3);
  const periodDen = pick(rng, [2, 3, 4]);
  const fullPeriods = randInt(rng, 2, 4 + Math.min(2, scale));
  const sumAngleAns = 1; // sin(a)cos(b) + cos(a)sin(b) = sin(pi/2) = 1
  const secSqCoeff = randInt(rng, 2, 6 + scale);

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
    {
      id: `trig-d${day}-s5`,
      type: 'math_input',
      prompt: `With $\\sin(\\theta) = \\frac{3}{5}$ and $\\cos(\\theta) = \\frac{4}{5}$, compute $$\\cos(2\\theta) = \\cos^2(\\theta) - \\sin^2(\\theta)$$`,
      hint: `Evaluate $\\left(\\frac{4}{5}\\right)^2 - \\left(\\frac{3}{5}\\right)^2 = \\frac{16 - 9}{25}$.`,
      explanation: `$\\frac{16}{25} - \\frac{9}{25} = \\frac{7}{25}$.`,
      config: { placeholder: 'e.g. 7/25', solutionLatex: cos2Tri },
    },
    {
      id: `trig-d${day}-s6`,
      type: 'math_input',
      prompt: `If $\\cos(\\theta) = \\frac{4}{5}$ in Quadrant I, find the exact value of $$\\sec(\\theta)$$`,
      hint: `$\\sec(\\theta)$ is the reciprocal of $\\cos(\\theta)$.`,
      explanation: `$\\sec(\\theta) = \\frac{1}{4/5} = \\frac{5}{4}$.`,
      config: { placeholder: 'e.g. 5/4', solutionLatex: secVal },
    },
    {
      id: `trig-d${day}-s7`,
      type: 'math_input',
      prompt: `If $\\sin(\\theta) = \\frac{3}{5}$ and $\\cos(\\theta) = \\frac{4}{5}$, evaluate $$\\cot(\\theta)$$`,
      hint: `Recall $\\cot(\\theta) = \\frac{\\cos(\\theta)}{\\sin(\\theta)}$ (and $\\csc(\\theta) = ${cscVal}$).`,
      explanation: `$\\cot(\\theta) = \\frac{4/5}{3/5} = \\frac{4}{3}$.`,
      config: { placeholder: 'e.g. 4/3', solutionLatex: cotVal },
    },
    {
      id: `trig-d${day}-s8`,
      type: 'math_input',
      prompt: `Use the angle-addition identity to evaluate: $$\\sin\\left(\\frac{\\pi}{6}\\right)\\cos\\left(\\frac{\\pi}{3}\\right) + \\cos\\left(\\frac{\\pi}{6}\\right)\\sin\\left(\\frac{\\pi}{3}\\right)$$`,
      hint: `Recognize $\\sin(A + B) = \\sin A \\cos B + \\cos A \\sin B$ with $A = \\frac{\\pi}{6}$ and $B = \\frac{\\pi}{3}$.`,
      explanation: `$\\sin\\left(\\frac{\\pi}{6} + \\frac{\\pi}{3}\\right) = \\sin\\left(\\frac{\\pi}{2}\\right) = 1$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(sumAngleAns) },
    },
    {
      id: `trig-d${day}-s9`,
      type: 'math_input',
      prompt: `Using $1 + \\tan^2(x) = \\sec^2(x)$, simplify: $$${secSqCoeff}\\sec^2(x) - ${secSqCoeff}\\tan^2(x)$$`,
      hint: `Factor out $${secSqCoeff}$ and apply $\\sec^2(x) - \\tan^2(x) = 1$.`,
      explanation: `$${secSqCoeff}(\\sec^2 x - \\tan^2 x) = ${secSqCoeff}(1) = ${secSqCoeff}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(secSqCoeff) },
    },
    {
      id: `trig-d${day}-s10`,
      type: 'math_input',
      prompt: `How many full periods of $y = \\sin(${periodDen}x)$ occur on the interval $[0, ${2 * fullPeriods}\\pi]$?`,
      hint: `One period has length $\\frac{2\\pi}{${periodDen}}$. Divide the interval length $${2 * fullPeriods}\\pi$ by the period.`,
      explanation: `$\\frac{${2 * fullPeriods}\\pi}{2\\pi / ${periodDen}} = ${fullPeriods * periodDen}$ full periods.`,
      config: { placeholder: 'Enter count', solutionLatex: String(fullPeriods * periodDen) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 6. SEQUENCES & SERIES (10 problems per day)
// ---------------------------------------------------------------------------
export function generateSequencesSeriesSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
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

    const decStart = randInt(rng, 22, 35);
    const decStep = randInt(rng, 3, 6);
    const decNext = decStart - 3 * decStep;

    const nthA1 = randInt(rng, 1, 5);
    const nthD = randInt(rng, 3, 6);
    const nthK = randInt(rng, 5, 8);
    const nthAns = nthA1 + (nthK - 1) * nthD;

    const constC = randInt(rng, 3, 8);
    const constN = randInt(rng, 4, 7);

    const gNext1 = randInt(rng, 1, 3);
    const gNextR = pick(rng, [2, 3]);
    const gNextAns = gNext1 * gNextR ** 3;

    const oddN = randInt(rng, 4, 7); // sum of first oddN odd numbers = oddN^2
    const recA1 = randInt(rng, 2, 5);
    const recAdd = randInt(rng, 3, 6);
    const recA3 = recA1 + 2 * recAdd;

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
      {
        id: `seq-d${day}-s5`,
        type: 'math_input',
        prompt: `Find the next term in the decreasing arithmetic sequence: $$${decStart},\\; ${decStart - decStep},\\; ${decStart - 2 * decStep},\\; \\text{?}$$`,
        hint: `Subtract the common difference $${decStep}$ from $${decStart - 2 * decStep}$.`,
        explanation: `$${decStart - 2 * decStep} - ${decStep} = ${decNext}$.`,
        config: { placeholder: 'Enter next term', solutionLatex: String(decNext) },
      },
      {
        id: `seq-d${day}-s6`,
        type: 'math_input',
        prompt: `An arithmetic sequence has $a_1 = ${nthA1}$ and $d = ${nthD}$. Compute $a_{${nthK}}$.`,
        hint: `Substitute into $a_{${nthK}} = ${nthA1} + (${nthK} - 1)(${nthD})$.`,
        explanation: `$a_{${nthK}} = ${nthA1} + ${nthK - 1} \\times ${nthD} = ${nthAns}$.`,
        config: { placeholder: 'Enter term value', solutionLatex: String(nthAns) },
      },
      {
        id: `seq-d${day}-s7`,
        type: 'math_input',
        prompt: `Evaluate the constant sigma sum: $$\\sum_{k=1}^{${constN}} ${constC}$$`,
        hint: `You are adding the constant $${constC}$ a total of $${constN}$ times.`,
        explanation: `$${constN} \\times ${constC} = ${constN * constC}$.`,
        config: { placeholder: 'Enter sum', solutionLatex: String(constN * constC) },
      },
      {
        id: `seq-d${day}-s8`,
        type: 'math_input',
        prompt: `Find the next term in the geometric sequence: $$${gNext1},\\; ${gNext1 * gNextR},\\; ${gNext1 * gNextR * gNextR},\\; \\text{?}$$`,
        hint: `Each term is multiplied by the common ratio $r = ${gNextR}$.`,
        explanation: `$${gNext1 * gNextR * gNextR} \\times ${gNextR} = ${gNextAns}$.`,
        config: { placeholder: 'Enter next term', solutionLatex: String(gNextAns) },
      },
      {
        id: `seq-d${day}-s9`,
        type: 'math_input',
        prompt: `Evaluate the sum of the first $${oddN}$ positive odd numbers: $$\\sum_{k=1}^{${oddN}} (2k - 1)$$`,
        hint: `Notice $1 = 1^2$, $1 + 3 = 2^2$, $1 + 3 + 5 = 3^2$, and in general the sum of the first $n$ odd numbers is $n^2$.`,
        explanation: `The sum of the first $${oddN}$ odd integers equals $${oddN}^2 = ${oddN * oddN}$.`,
        config: { placeholder: 'Enter sum', solutionLatex: String(oddN * oddN) },
      },
      {
        id: `seq-d${day}-s10`,
        type: 'math_input',
        prompt: `A sequence is defined recursively by $a_1 = ${recA1}$ and $a_n = a_{n-1} + ${recAdd}$. Find $a_3$.`,
        hint: `Compute $a_2 = ${recA1} + ${recAdd} = ${recA1 + recAdd}$, then add $${recAdd}$ once more.`,
        explanation: `$a_2 = ${recA1 + recAdd}$ and $a_3 = ${recA1 + recAdd} + ${recAdd} = ${recA3}$.`,
        config: { placeholder: 'Enter a_3', solutionLatex: String(recA3) },
      },
    ];
  }

  // Tiers 2–5+
  const a1 = randInt(rng, 3, 9 + scale);
  const d = randInt(rng, 2, 5 + scale);
  const nTerm = randInt(rng, 8, 12 + scale);
  const an = a1 + (nTerm - 1) * d;

  const sN = randInt(rng, 6, 10);
  const sLast = a1 + (sN - 1) * d;
  const arithSum = (sN * (a1 + sLast)) / 2;

  const infA1 = pick(rng, [3, 6, 9, 12]) + scale * 3;
  const infRatioDen = pick(rng, [2, 3, 4]);
  const infAns = formatFractionLatex(infA1 * infRatioDen, infRatioDen - 1);

  const sqN = randInt(rng, 3, 5);
  const sqSum = (sqN * (sqN + 1) * (2 * sqN + 1)) / 6;

  const geoSumA1 = randInt(rng, 2, 5);
  const geoSumN = randInt(rng, 4, 5);
  const geoFinSum = geoSumA1 * (2 ** geoSumN - 1);

  const linC = randInt(rng, 2, 4);
  const linB = randInt(rng, 1, 5);
  const linN = randInt(rng, 4, 6);
  const linSum = (linC * linN * (linN + 1)) / 2 + linB * linN;

  const altA1 = pick(rng, [6, 9, 12, 15]);
  const altAns = formatFractionLatex(altA1 * 2, 3); // r = -1/2 -> a1 / (3/2) = 2*a1/3

  const teleN = randInt(rng, 4, 9 + scale);
  const teleAns = formatFractionLatex(teleN, teleN + 1); // sum_{k=1}^N (1/k - 1/(k+1)) = 1 - 1/(N+1)

  const fibA1 = randInt(rng, 1, 3);
  const fibA2 = randInt(rng, 2, 5);
  const fibA3 = fibA1 + fibA2;
  const fibA4 = fibA2 + fibA3;
  const fibA5 = fibA3 + fibA4;

  const convRatio = pick(rng, [
    { r: '\\frac{3}{4}', converges: true },
    { r: '-\\frac{2}{5}', converges: true },
  ]);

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
    {
      id: `seq-d${day}-s5`,
      type: 'math_input',
      prompt: `Find the finite geometric sum of the first $${geoSumN}$ terms with $a_1 = ${geoSumA1}$ and $r = 2$: $$\\sum_{k=0}^{${geoSumN - 1}} ${geoSumA1} \\cdot 2^k$$`,
      hint: `Use $S_n = a_1 \\frac{r^n - 1}{r - 1} = ${geoSumA1}(2^{${geoSumN}} - 1)$.`,
      explanation: `$S_{${geoSumN}} = ${geoSumA1}(${2 ** geoSumN} - 1) = ${geoFinSum}$.`,
      config: { placeholder: 'Enter finite sum', solutionLatex: String(geoFinSum) },
    },
    {
      id: `seq-d${day}-s6`,
      type: 'math_input',
      prompt: `Evaluate the linear sigma sum: $$\\sum_{k=1}^{${linN}} (${linC}k + ${linB})$$`,
      hint: `Split the sum: $${linC}\\sum_{k=1}^{${linN}} k + \\sum_{k=1}^{${linN}} ${linB}$.`,
      explanation: `$${linC} \\cdot ${(linN * (linN + 1)) / 2} + ${linB * linN} = ${linSum}$.`,
      config: { placeholder: 'Enter exact sum', solutionLatex: String(linSum) },
    },
    {
      id: `seq-d${day}-s7`,
      type: 'math_input',
      prompt: `Evaluate the alternating infinite geometric series: $$\\sum_{k=0}^{\\infty} ${altA1}\\left(-\\frac{1}{2}\\right)^k$$`,
      hint: `Use $S_\\infty = \\frac{a_1}{1 - r}$ with $r = -\\frac{1}{2}$, so $1 - r = \\frac{3}{2}$.`,
      explanation: `$S_\\infty = \\frac{${altA1}}{3/2} = ${altAns}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: altAns },
    },
    {
      id: `seq-d${day}-s8`,
      type: 'math_input',
      prompt: `Evaluate the telescoping sum: $$\\sum_{k=1}^{${teleN}} \\left(\\frac{1}{k} - \\frac{1}{k + 1}\\right)$$`,
      hint: `Write out the first few terms—every intermediate term cancels, leaving $1 - \\frac{1}{${teleN + 1}}$.`,
      explanation: `After telescoping cancellation, $1 - \\frac{1}{${teleN + 1}} = ${teleAns}$.`,
      config: { placeholder: 'e.g. 5/6', solutionLatex: teleAns },
    },
    {
      id: `seq-d${day}-s9`,
      type: 'math_input',
      prompt: `A Fibonacci-like sequence starts with $F_1 = ${fibA1},\\; F_2 = ${fibA2}$ and obeys $F_n = F_{n-1} + F_{n-2}$. Find $F_5$.`,
      hint: `Compute sequentially: $F_3 = ${fibA3}$, $F_4 = ${fibA4}$, then $F_5 = F_4 + F_3$.`,
      explanation: `$F_3 = ${fibA3},\\; F_4 = ${fibA4},\\; F_5 = ${fibA4} + ${fibA3} = ${fibA5}$.`,
      config: { placeholder: 'Enter F_5', solutionLatex: String(fibA5) },
    },
    makeMcqStep(
      rng,
      `seq-d${day}-s10`,
      `Which geometric series ratio $r$ guarantees **convergence** of $\\sum_{k=0}^{\\infty} a r^k$ (with $a \\neq 0$)?`,
      `$r = ${convRatio.r}$`,
      [`$r = 1$`, `$r = -1$`, `$r = \\frac{5}{4}$`],
      'An infinite geometric series converges if and only if $|r| < 1$.',
      `Because $|${convRatio.r}| < 1$ (${convRatio.converges ? 'strictly inside $(-1, 1)$' : ''}), only $r = ${convRatio.r}$ converges.`,
    ),
  ];
}

// ---------------------------------------------------------------------------
// 8. LIMITS (10 problems per day)
// ---------------------------------------------------------------------------
export function generateLimitsSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, 7);
    const c = randInt(rng, 1, 5);
    const subAns = a * c + b;

    const hole = randInt(rng, 2, 5);
    const constVal = randInt(rng, 3, 12);

    const qX = randInt(rng, 2, 4);
    const qB = randInt(rng, 1, 5);
    const qC = randInt(rng, 1, 6);
    const qAns = qX * qX + qB * qX + qC;

    const ratX = randInt(rng, 2, 5);
    const ratNum = 2 * ratX + 4;
    const ratDen = ratX + 1;
    const ratAns = formatFractionLatex(ratNum, ratDen);

    const sqC = pick(rng, [4, 9, 16, 25]);
    const sqShift = randInt(rng, 1, 4);
    const sqAns = Math.sqrt(sqC) + sqShift;

    const absX = randInt(rng, 2, 6);
    const absShift = randInt(rng, 7, 12);
    const absAns = Math.abs(absX - absShift);

    const factorK = randInt(rng, 2, 6);
    const infC = randInt(rng, 2, 9);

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
      {
        id: `lim-d${day}-s5`,
        type: 'math_input',
        prompt: `Evaluate the quadratic polynomial limit: $$\\lim_{x \\to ${qX}} (x^2 + ${qB}x + ${qC})$$`,
        hint: `Direct substitution works for all polynomials: compute $${qX}^2 + ${qB}(${qX}) + ${qC}$.`,
        explanation: `$${qX * qX} + ${qB * qX} + ${qC} = ${qAns}$.`,
        config: { placeholder: 'Enter limit', solutionLatex: String(qAns) },
      },
      {
        id: `lim-d${day}-s6`,
        type: 'math_input',
        prompt: `Evaluate the continuous rational limit: $$\\lim_{x \\to ${ratX}} \\frac{2x + 4}{x + 1}$$`,
        hint: `The denominator is nonzero at $x = ${ratX}$ ($${ratX} + 1 = ${ratDen}$), so plug in directly.`,
        explanation: `$\\frac{2(${ratX}) + 4}{${ratX} + 1} = \\frac{${ratNum}}{${ratDen}} = ${ratAns}$.`,
        config: { placeholder: 'e.g. 5/2', solutionLatex: ratAns },
      },
      {
        id: `lim-d${day}-s7`,
        type: 'math_input',
        prompt: `Evaluate the radical limit: $$\\lim_{x \\to ${sqC}} (\\sqrt{x} + ${sqShift})$$`,
        hint: `Substitute $x = ${sqC}$: $\\sqrt{${sqC}} = ${Math.sqrt(sqC)}$.`,
        explanation: `$\\sqrt{${sqC}} + ${sqShift} = ${sqAns}$.`,
        config: { placeholder: 'Enter limit', solutionLatex: String(sqAns) },
      },
      {
        id: `lim-d${day}-s8`,
        type: 'math_input',
        prompt: `Evaluate the absolute-value limit: $$\\lim_{x \\to ${absX}} |x - ${absShift}|$$`,
        hint: `Compute $|${absX} - ${absShift}| = |${absX - absShift}|$.`,
        explanation: `$|${absX - absShift}| = ${absAns}$.`,
        config: { placeholder: 'Enter limit', solutionLatex: String(absAns) },
      },
      {
        id: `lim-d${day}-s9`,
        type: 'math_input',
        prompt: `Cancel the common factor $x$ to evaluate: $$\\lim_{x \\to 0} \\frac{x^2 + ${factorK}x}{x}$$`,
        hint: `Factor $x$ from the numerator to get $x + ${factorK}$, then let $x \\to 0$.`,
        explanation: `$\\lim_{x \\to 0} (x + ${factorK}) = ${factorK}$.`,
        config: { placeholder: 'Enter limit', solutionLatex: String(factorK) },
      },
      {
        id: `lim-d${day}-s10`,
        type: 'math_input',
        prompt: `Evaluate the limit at infinity: $$\\lim_{x \\to \\infty} \\left(${infC} + \\frac{5}{x}\\right)$$`,
        hint: `As $x \\to \\infty$, $\\frac{5}{x} \\to 0$.`,
        explanation: `$\\lim_{x \\to \\infty} \\left(${infC} + \\frac{5}{x}\\right) = ${infC} + 0 = ${infC}$.`,
        config: { placeholder: 'Enter limit', solutionLatex: String(infC) },
      },
    ];
  }

  // Tiers 2–5+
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

  const diffA = randInt(rng, 2, 5 + scale);
  const diffAns = 2 * diffA; // lim_{h->0} ((a+h)^2 - a^2)/h = 2a

  const cubeR = randInt(rng, 2, 4);
  const cubeAns = 3 * cubeR * cubeR; // lim_{x->r} (x^3 - r^3)/(x - r) = 3r^2

  const cosLimK = randInt(rng, 2, 6 + scale);

  const tanK = randInt(rng, 2, 7 + scale);
  const leftVal = randInt(rng, 3, 9);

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
    {
      id: `lim-d${day}-s5`,
      type: 'math_input',
      prompt: `Evaluate the difference-quotient limit: $$\\lim_{h \\to 0} \\frac{(${diffA} + h)^2 - ${diffA * diffA}}{h}$$`,
      hint: `Expand $(${diffA} + h)^2 = ${diffA * diffA} + ${2 * diffA}h + h^2$, cancel $h$, then set $h = 0$.`,
      explanation: `Simplifying gives $\\lim_{h \\to 0} (${2 * diffA} + h) = ${diffAns}$.`,
      config: { placeholder: 'Enter limit', solutionLatex: String(diffAns) },
    },
    {
      id: `lim-d${day}-s6`,
      type: 'math_input',
      prompt: `Factor the difference of cubes to evaluate: $$\\lim_{x \\to ${cubeR}} \\frac{x^3 - ${cubeR ** 3}}{x - ${cubeR}}$$`,
      hint: `Use $x^3 - a^3 = (x - a)(x^2 + ax + a^2)$, cancel $(x - ${cubeR})$, and substitute $x = ${cubeR}$.`,
      explanation: `Substituting $x = ${cubeR}$ into $x^2 + ${cubeR}x + ${cubeR * cubeR}$ gives $3(${cubeR}^2) = ${cubeAns}$.`,
      config: { placeholder: 'Enter limit', solutionLatex: String(cubeAns) },
    },
    makeMcqStep(
      rng,
      `lim-d${day}-s7`,
      `Evaluate the limit at infinity where the denominator has higher degree: $$\\lim_{x \\to \\infty} \\frac{${leadTop}x + 9}{x^2 + ${cosLimK}x + 1}$$`,
      `$0$`,
      [`$${leadTop}$`, `$\\infty$`, `$1$`],
      'Divide numerator and denominator by $x^2$; the numerator shrinks toward $0$ while the denominator approaches $1$.',
      'Whenever the denominator degree exceeds the numerator degree, the rational limit at $\\infty$ is $0$.',
    ),
    {
      id: `lim-d${day}-s8`,
      type: 'math_input',
      prompt: `Evaluate the tangent limit near zero: $$\\lim_{x \\to 0} \\frac{\\tan(${tanK}x)}{x}$$`,
      hint: `Rewrite $\\frac{\\tan(${tanK}x)}{x} = \\frac{\\sin(${tanK}x)}{x} \\cdot \\frac{1}{\\cos(${tanK}x)}$ and use $\\cos(0) = 1$.`,
      explanation: `$\\lim_{x \\to 0} \\frac{\\sin(${tanK}x)}{x} \\cdot \\frac{1}{\\cos(${tanK}x)} = ${tanK} \\cdot 1 = ${tanK}$.`,
      config: { placeholder: 'Enter limit', solutionLatex: String(tanK) },
    },
    {
      id: `lim-d${day}-s9`,
      type: 'math_input',
      prompt: `Evaluate the right-hand limit: $$\\lim_{x \\to 0^+} \\frac{|x|}{x} + ${leftVal}$$`,
      hint: `For $x > 0$, $|x| = x$, so $\\frac{|x|}{x} = 1$.`,
      explanation: `From the right ($x > 0$), $\\frac{|x|}{x} = 1$, giving $1 + ${leftVal} = ${leftVal + 1}$.`,
      config: { placeholder: 'Enter limit', solutionLatex: String(leftVal + 1) },
    },
    {
      id: `lim-d${day}-s10`,
      type: 'math_input',
      prompt: `Evaluate the exponential continuity limit: $$\\lim_{x \\to 0} \\left(${cosLimK}\\cos(x) + e^x\\right)$$`,
      hint: `Both $\\cos(x)$ and $e^x$ are continuous at $x = 0$, with $\\cos(0) = 1$ and $e^0 = 1$.`,
      explanation: `$${cosLimK}(1) + 1 = ${cosLimK + 1}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(cosLimK + 1) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 9. CALCULUS (10 problems per day)
// ---------------------------------------------------------------------------
export function generateCalculusSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const p = randInt(rng, 3, 6);
    const a = randInt(rng, 2, 5);
    const c = randInt(rng, 1, 4);
    const slopeAtC = 2 * a * c;

    const linSlope = randInt(rng, 2, 9);
    const linInt = randInt(rng, 1, 8);

    const constC = randInt(rng, 7, 29);

    const sumA = randInt(rng, 2, 4);
    const sumB = randInt(rng, 2, 6);
    const sumX = randInt(rng, 1, 3);
    // f(x) = sumA*x^2 + sumB*x -> f'(x) = 2*sumA*x + sumB
    const sumDeriv = 2 * sumA * sumX + sumB;

    const cubX = randInt(rng, 2, 3);
    // d/dx(x^3) at cubX = 3*cubX^2
    const cubSlope = 3 * cubX * cubX;

    const intC = randInt(rng, 3, 8);
    const intB = randInt(rng, 2, 5);
    const intConstArea = intC * intB;

    const linIntUpper = randInt(rng, 2, 5);
    // integral from 0 to upper of 2x dx = upper^2
    const linIntAns = linIntUpper * linIntUpper;

    const critB = randInt(rng, 2, 6);
    // f(x) = x^2 - 2*critB*x + 5 -> f'(x) = 0 at x = critB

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
      {
        id: `calc-d${day}-s5`,
        type: 'math_input',
        prompt: `What is the derivative of the constant function $$f(x) = ${constC}$$`,
        hint: 'A horizontal line has zero slope everywhere.',
        explanation: `The derivative of any constant is $0$.`,
        config: { placeholder: 'Enter derivative', solutionLatex: '0' },
      },
      {
        id: `calc-d${day}-s6`,
        type: 'math_input',
        prompt: `Differentiate term by term and evaluate $f'(${sumX})$ for $$f(x) = ${sumA}x^2 + ${sumB}x$$`,
        hint: `Compute $f'(x) = ${2 * sumA}x + ${sumB}$, then plug in $x = ${sumX}$.`,
        explanation: `$f'(${sumX}) = ${2 * sumA}(${sumX}) + ${sumB} = ${sumDeriv}$.`,
        config: { placeholder: 'Enter f\'(x)', solutionLatex: String(sumDeriv) },
      },
      {
        id: `calc-d${day}-s7`,
        type: 'math_input',
        prompt: `Find the instantaneous rate of change of $f(x) = x^3$ at $x = ${cubX}$:`,
        hint: `Use $f'(x) = 3x^2$ and substitute $x = ${cubX}$.`,
        explanation: `$f'(${cubX}) = 3(${cubX})^2 = ${cubSlope}$.`,
        config: { placeholder: 'Enter rate of change', solutionLatex: String(cubSlope) },
      },
      {
        id: `calc-d${day}-s8`,
        type: 'math_input',
        prompt: `Evaluate the constant definite integral: $$\\int_0^{${intB}} ${intC}\\,dx$$`,
        hint: `This is the area of a rectangle of width $${intB}$ and height $${intC}$.`,
        explanation: `$\\left[${intC}x\\right]_0^{${intB}} = ${intC} \\times ${intB} = ${intConstArea}$.`,
        config: { placeholder: 'Enter area', solutionLatex: String(intConstArea) },
      },
      {
        id: `calc-d${day}-s9`,
        type: 'math_input',
        prompt: `Evaluate the definite integral: $$\\int_0^{${linIntUpper}} 2x\\,dx$$`,
        hint: `An antiderivative of $2x$ is $x^2$. Evaluate $\\left[x^2\\right]_0^{${linIntUpper}}$.`,
        explanation: `$${linIntUpper}^2 - 0^2 = ${linIntAns}$.`,
        config: { placeholder: 'Enter integral', solutionLatex: String(linIntAns) },
      },
      {
        id: `calc-d${day}-s10`,
        type: 'math_input',
        prompt: `Find the **critical point** $x$ where $f'(x) = 0$ for $$f(x) = x^2 - ${2 * critB}x + 5$$`,
        hint: `Differentiate to get $f'(x) = 2x - ${2 * critB}$, then solve $2x - ${2 * critB} = 0$.`,
        explanation: `$2x - ${2 * critB} = 0 \\implies x = ${critB}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(critB) },
      },
    ];
  }

  // Tiers 2–5+
  const critX = randInt(rng, 1, 3);
  const critY = pick(rng, [-1, -2, 1]);

  const a = randInt(rng, 2, 3 + scale);
  const b = randInt(rng, 1, 4);
  const xEval = 1;
  const chainAns = 2 * a * (a * xEval + b);

  const upper = randInt(rng, 2, 4 + Math.min(2, scale));
  const intCoeff = pick(rng, [2, 3, 4]);
  const intAns = upper ** 3 + intCoeff * upper ** 2;

  const cub = randInt(rng, 2, 4 + scale);
  const x2 = randInt(rng, 1, 3);
  const secondDerivAns = 6 * cub * x2;

  const prodA = randInt(rng, 2, 5);
  const prodB = randInt(rng, 1, 4);
  // f(x) = x * (prodA*x + prodB) = prodA*x^2 + prodB*x -> f'(2) = 4*prodA + prodB
  const prodDeriv = 4 * prodA + prodB;

  const expK = randInt(rng, 2, 6 + scale);
  // d/dx(e^{expK*x}) at x = 0 is expK

  const sinK = randInt(rng, 2, 7 + scale);
  // d/dx(sin(sinK*x)) at x = 0 is sinK*cos(0) = sinK

  const accA = randInt(rng, 2, 5 + scale);
  const accT = randInt(rng, 2, 4);
  // s(t) = accA*t^2 + 3t -> velocity v(t) = 2*accA*t + 3, acceleration a(t) = 2*accA
  const velAtT = 2 * accA * accT + 3;

  const lowLim = 1;
  const highLim = randInt(rng, 2, 4);
  // int_1^highLim 4x^3 dx = highLim^4 - 1
  const quartInt = highLim ** 4 - lowLim ** 4;

  const lnCoeff = randInt(rng, 2, 6);
  const lnX = pick(rng, [2, 3, 4]);
  // d/dx(lnCoeff * ln(x)) at x = lnX is lnCoeff / lnX
  const lnDeriv = formatFractionLatex(lnCoeff, lnX);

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
      config: { placeholder: "Enter f'(1)", solutionLatex: String(chainAns) },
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
      config: { placeholder: "Enter f''(x)", solutionLatex: String(secondDerivAns) },
    },
    {
      id: `calc-d${day}-s5`,
      type: 'math_input',
      prompt: `Use the **product rule** (or expand) to find $f'(2)$ for $$f(x) = x(${prodA}x + ${prodB})$$`,
      hint: `Product rule: $f'(x) = 1 \\cdot (${prodA}x + ${prodB}) + x(${prodA}) = ${2 * prodA}x + ${prodB}$.`,
      explanation: `$f'(2) = ${2 * prodA}(2) + ${prodB} = ${prodDeriv}$.`,
      config: { placeholder: "Enter f'(2)", solutionLatex: String(prodDeriv) },
    },
    {
      id: `calc-d${day}-s6`,
      type: 'math_input',
      prompt: `Evaluate the exponential derivative $f'(0)$ for $$f(x) = e^{${expK}x}$$`,
      hint: `By the chain rule, $\\frac{d}{dx}(e^{kx}) = ke^{kx}$, and $e^0 = 1$.`,
      explanation: `$f'(x) = ${expK}e^{${expK}x}$, so $f'(0) = ${expK} \\cdot 1 = ${expK}$.`,
      config: { placeholder: "Enter f'(0)", solutionLatex: String(expK) },
    },
    {
      id: `calc-d${day}-s7`,
      type: 'math_input',
      prompt: `Find $f'(0)$ for the trigonometric function $$f(x) = \\sin(${sinK}x)$$`,
      hint: `Differentiate using the chain rule: $f'(x) = ${sinK}\\cos(${sinK}x)$, then use $\\cos(0) = 1$.`,
      explanation: `$f'(0) = ${sinK}\\cos(0) = ${sinK}$.`,
      config: { placeholder: "Enter f'(0)", solutionLatex: String(sinK) },
    },
    {
      id: `calc-d${day}-s8`,
      type: 'math_input',
      prompt: `A particle's position is $s(t) = ${accA}t^2 + 3t$. Find its instantaneous **velocity** $v(${accT}) = s'(${accT})$.`,
      hint: `Velocity is the derivative of position: $v(t) = ${2 * accA}t + 3$.`,
      explanation: `$v(${accT}) = ${2 * accA}(${accT}) + 3 = ${velAtT}$.`,
      config: { placeholder: 'Enter velocity', solutionLatex: String(velAtT) },
    },
    {
      id: `calc-d${day}-s9`,
      type: 'math_input',
      prompt: `Evaluate the definite integral: $$\\int_{${lowLim}}^{${highLim}} 4x^3\\,dx$$`,
      hint: `An antiderivative of $4x^3$ is $x^4$. Compute $${highLim}^4 - ${lowLim}^4$.`,
      explanation: `$\\left[x^4\\right]_{${lowLim}}^{${highLim}} = ${highLim ** 4} - 1 = ${quartInt}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(quartInt) },
    },
    {
      id: `calc-d${day}-s10`,
      type: 'math_input',
      prompt: `Evaluate the derivative $f'(${lnX})$ for $$f(x) = ${lnCoeff}\\ln(x)$$`,
      hint: `Recall $\\frac{d}{dx}(\\ln x) = \\frac{1}{x}$, so $f'(x) = \\frac{${lnCoeff}}{x}$.`,
      explanation: `Substituting $x = ${lnX}$ gives $f'(${lnX}) = \\frac{${lnCoeff}}{${lnX}} = ${lnDeriv}$.`,
      config: { placeholder: 'e.g. 3/2', solutionLatex: lnDeriv },
    },
  ];
}
