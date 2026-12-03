import type { LessonStep } from '../../types/lesson';
import {
  formatFractionLatex,
  formatSignedTerm,
  gcd,
  getDifficultyForDay,
  lcm,
  makeMcqStep,
  pick,
  randInt,
} from '../generatorHelpers';

// ---------------------------------------------------------------------------
// 1. OPERATIONS (10 problems per day covering every arithmetic operation)
// ---------------------------------------------------------------------------
export function generateOperationsSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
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

    const addA = randInt(rng, 18, 49);
    const addB = randInt(rng, 14, 46);
    const addAns = addA + addB;

    const subBig = randInt(rng, 52, 95);
    const subSmall = randInt(rng, 17, 44);
    const subAns = subBig - subSmall;

    const divD = randInt(rng, 3, 9);
    const divQ = randInt(rng, 4, 12);
    const divDividend = divD * divQ;

    const mulA = randInt(rng, 4, 9);
    const mulB = randInt(rng, 3, 8);
    const mulSub = randInt(rng, 2, 9);
    const mulAns = mulA * mulB - mulSub;

    const den = pick(rng, [5, 7, 9]);
    const n1 = randInt(rng, 1, Math.floor(den / 2));
    const n2 = randInt(rng, 1, den - n1 - 1);

    const subDen = pick(rng, [7, 9, 11]);
    const sn1 = randInt(rng, Math.ceil(subDen / 2) + 1, subDen - 1);
    const sn2 = randInt(rng, 1, Math.floor(subDen / 2));
    const fracSubAns = formatFractionLatex(sn1 - sn2, subDen);

    const k = randInt(rng, 3, 8);
    const r = randInt(rng, 2, 5);
    const ans9 = k * k - r;

    const da = randInt(rng, 3, 6);
    const db = randInt(rng, 5, 9);
    const dc = randInt(rng, 1, 4);
    const dd = randInt(rng, 2, 7);
    const distAns = da * (db - dc) + dd;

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
      {
        id: `ops-d${day}-s3`,
        type: 'math_input',
        prompt: `Compute the exact sum: $$${addA} + ${addB}$$`,
        hint: `Add the tens ($${Math.floor(addA / 10) * 10} + ${Math.floor(addB / 10) * 10}$) and the ones ($${addA % 10} + ${addB % 10}$) separately, then combine.`,
        explanation: `$${addA} + ${addB} = ${addAns}$.`,
        config: { placeholder: 'Enter sum', solutionLatex: String(addAns) },
      },
      {
        id: `ops-d${day}-s4`,
        type: 'math_input',
        prompt: `Find the exact difference: $$${subBig} - ${subSmall}$$`,
        hint: `Subtract $${Math.floor(subSmall / 10) * 10}$ from $${subBig}$ first, then subtract the remaining $${subSmall % 10}$.`,
        explanation: `$${subBig} - ${subSmall} = ${subAns}$.`,
        config: { placeholder: 'Enter difference', solutionLatex: String(subAns) },
      },
      {
        id: `ops-d${day}-s5`,
        type: 'math_input',
        prompt: `Evaluate the exact division: $$${divDividend} \\div ${divD}$$`,
        hint: `Ask: what number multiplied by $${divD}$ equals $${divDividend}$?`,
        explanation: `Since $${divD} \\times ${divQ} = ${divDividend}$, we have $${divDividend} \\div ${divD} = ${divQ}$.`,
        config: { placeholder: 'Enter quotient', solutionLatex: String(divQ) },
      },
      makeMcqStep(
        rng,
        `ops-d${day}-s6`,
        `Evaluate multiplication before subtraction: $$${mulA} \\times ${mulB} - ${mulSub}$$`,
        `$${mulAns}$`,
        [
          `$${mulA * (mulB - mulSub)}$`,
          `$${mulA * mulB + mulSub}$`,
          `$${mulA + mulB - mulSub}$`,
        ],
        `Compute $${mulA} \\times ${mulB} = ${mulA * mulB}$ first, then subtract $${mulSub}$.`,
        `$${mulA} \\times ${mulB} = ${mulA * mulB}$, and $${mulA * mulB} - ${mulSub} = ${mulAns}$.`,
      ),
      makeMcqStep(
        rng,
        `ops-d${day}-s7`,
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
        id: `ops-d${day}-s8`,
        type: 'math_input',
        prompt: `Subtract the fractions and enter the simplified fraction: $$\\frac{${sn1}}{${subDen}} - \\frac{${sn2}}{${subDen}}$$`,
        hint: `Keep denominator $${subDen}$ and subtract numerators: $${sn1} - ${sn2} = ${sn1 - sn2}$.`,
        explanation: `$\\frac{${sn1} - ${sn2}}{${subDen}} = ${fracSubAns}$.`,
        config: { placeholder: 'e.g. 3/7', solutionLatex: fracSubAns },
      },
      {
        id: `ops-d${day}-s9`,
        type: 'math_input',
        prompt: `Evaluate the exponent before subtracting: $$${k}^2 - ${r}$$`,
        hint: `Square $${k}$ first ($${k} \\times ${k} = ${k * k}$), then subtract $${r}$.`,
        explanation: `$${k}^2 = ${k * k}$, and $${k * k} - ${r} = ${ans9}$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: String(ans9) },
      },
      makeMcqStep(
        rng,
        `ops-d${day}-s10`,
        `Evaluate the combined grouping expression: $$${da} \\times (${db} - ${dc}) + ${dd}$$`,
        `$${distAns}$`,
        [
          `$${da * db - dc + dd}$`,
          `$${da * (db - dc + dd)}$`,
          `$${da * (db + dc) + dd}$`,
        ],
        `Start inside the parentheses ($${db} - ${dc} = ${db - dc}$), multiply by $${da}$, then add $${dd}$.`,
        `$${db} - ${dc} = ${db - dc}$, then $${da} \\times ${db - dc} = ${da * (db - dc)}$, and adding $${dd}$ gives $${distAns}$.`,
      ),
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

    const sDiv = randInt(rng, 3, 8);
    const sQuot = randInt(rng, 4, 9);
    const sDividend = -sDiv * sQuot;
    const ans5 = -sQuot;

    const snA = randInt(rng, 5, 14);
    const snB = randInt(rng, 3, 9);
    const snC = randInt(rng, 4, 11);
    const ans6 = snA + snB - snC;

    const fmN1 = randInt(rng, 2, 5);
    const fmD1 = pick(rng, [3, 5, 7]);
    const fmN2 = randInt(rng, 1, 4);
    const fmD2 = pick(rng, [4, 6]);
    const fmAns = formatFractionLatex(fmN1 * fmN2, fmD1 * fmD2);

    const fdN1 = randInt(rng, 2, 5);
    const fdD1 = pick(rng, [3, 5]);
    const fdN2 = randInt(rng, 1, 3);
    const fdD2 = pick(rng, [2, 4]);
    const fdAns = formatFractionLatex(fdN1 * fdD2, fdD1 * fdN2);

    const cdK = randInt(rng, 3, 7);
    const cdM = randInt(rng, 4, 9);
    const cdR = randInt(rng, 2, 5);
    const cdS = randInt(rng, 2, 6);
    const ans9 = cdM + cdR * cdS;

    const absA = randInt(rng, 2, 6);
    const absB = randInt(rng, 8, 15);
    const absC = randInt(rng, 2, 5);
    const absD = randInt(rng, 2, 4);
    const ans10 = Math.abs(absA - absB) + absC * absD;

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
      {
        id: `ops-d${day}-s5`,
        type: 'math_input',
        prompt: `Evaluate the signed division: $$\\frac{${sDividend}}{${sDiv}}$$`,
        hint: `A negative divided by a positive is negative. Divide $${-sDividend}$ by $${sDiv}$ and attach a minus sign.`,
        explanation: `$\\frac{${sDividend}}{${sDiv}} = ${ans5}$.`,
        config: { placeholder: 'Enter signed integer', solutionLatex: String(ans5) },
      },
      {
        id: `ops-d${day}-s6`,
        type: 'math_input',
        prompt: `Evaluate carefully with double negation: $$${snA} - (-${snB}) - ${snC}$$`,
        hint: `Subtracting a negative is the same as adding: $${snA} - (-${snB}) = ${snA} + ${snB}$.`,
        explanation: `$${snA} + ${snB} - ${snC} = ${snA + snB} - ${snC} = ${ans6}$.`,
        config: { placeholder: 'Enter integer', solutionLatex: String(ans6) },
      },
      {
        id: `ops-d${day}-s7`,
        type: 'math_input',
        prompt: `Multiply the fractions and enter the simplified result: $$\\frac{${fmN1}}{${fmD1}} \\times \\frac{${fmN2}}{${fmD2}}$$`,
        hint: `Multiply numerators ($${fmN1} \\times ${fmN2}$) and denominators ($${fmD1} \\times ${fmD2}$), then reduce.`,
        explanation: `$\\frac{${fmN1 * fmN2}}{${fmD1 * fmD2}} = ${fmAns}$.`,
        config: { placeholder: 'e.g. 2/5', solutionLatex: fmAns },
      },
      makeMcqStep(
        rng,
        `ops-d${day}-s8`,
        `Divide the fractions by multiplying by the reciprocal: $$\\frac{${fdN1}}{${fdD1}} \\div \\frac{${fdN2}}{${fdD2}}$$`,
        `$${fdAns}$`,
        [
          `$${formatFractionLatex(fdN1 * fdN2, fdD1 * fdD2)}$`,
          `$${formatFractionLatex(fdD1 * fdN2, fdN1 * fdD2)}$`,
          `$${formatFractionLatex(fdN1 + fdN2, fdD1 + fdD2)}$`,
        ],
        `Flip the second fraction and multiply: $\\frac{${fdN1}}{${fdD1}} \\times \\frac{${fdD2}}{${fdN2}}$.`,
        `$\\frac{${fdN1}}{${fdD1}} \\times \\frac{${fdD2}}{${fdN2}} = \\frac{${fdN1 * fdD2}}{${fdD1 * fdN2}} = ${fdAns}$.`,
      ),
      {
        id: `ops-d${day}-s9`,
        type: 'math_input',
        prompt: `Evaluate division and multiplication before adding: $$${cdM * cdK} \\div ${cdK} + ${cdR} \\times ${cdS}$$`,
        hint: `Compute $${cdM * cdK} \\div ${cdK} = ${cdM}$ and $${cdR} \\times ${cdS} = ${cdR * cdS}$, then add.`,
        explanation: `$${cdM} + ${cdR * cdS} = ${ans9}$.`,
        config: { placeholder: 'Enter integer', solutionLatex: String(ans9) },
      },
      {
        id: `ops-d${day}-s10`,
        type: 'math_input',
        prompt: `Evaluate the expression with absolute value: $$|${absA} - ${absB}| + ${absC} \\times ${absD}$$`,
        hint: `Inside the bars, $${absA} - ${absB} = ${absA - absB}$, and $|${absA - absB}| = ${Math.abs(absA - absB)}$.`,
        explanation: `$|${absA - absB}| + ${absC * absD} = ${Math.abs(absA - absB)} + ${absC * absD} = ${ans10}$.`,
        config: { placeholder: 'Enter integer', solutionLatex: String(ans10) },
      },
    ];
  }

  // Tiers 3, 4, 5+ scale progressively with nested brackets, modular arithmetic, GCD/LCM, percents, and rational simplification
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

  const brDiv = pick(rng, [3, 4, 5]);
  const brQ = randInt(rng, 3, 7 + Math.min(3, scale));
  const brA = randInt(rng, 2, brDiv * brQ - 2);
  const brB = brDiv * brQ - brA;
  const brMult = randInt(rng, 2, 4);
  const brAdd = randInt(rng, 3, 9);
  const ans5 = brQ * brMult + brAdd;

  const cubeBase = randInt(rng, 2, 4);
  const sqBase = randInt(rng, 4, 7 + Math.min(3, scale));
  const ans6 = -(cubeBase ** 3) + sqBase * sqBase;

  const cfN1 = randInt(rng, 3, 6 + Math.min(2, scale));
  const cfD1 = pick(rng, [4, 5, 7]);
  const cfN2 = randInt(rng, 2, 5);
  const cfD2 = pick(rng, [3, 6]);
  const cfAns = formatFractionLatex(cfN1 * cfD2, cfD1 * cfN2);

  const gBase = pick(rng, [3, 4, 5, 6]);
  const gP = pick(rng, [2, 3, 5]);
  const gQ = gP === 2 ? 5 : gP === 3 ? 4 : 6;
  const g1 = gBase * gP;
  const g2 = gBase * gQ;
  const gcdVal = gcd(g1, g2);
  const lcmVal = lcm(g1, g2);

  const pct = pick(rng, [15, 20, 25, 30, 40]);
  const baseAmt = randInt(rng, 3 + scale, 9 + scale) * 20;
  const pctAns = (pct * baseAmt) / 100;

  const dsA = randInt(rng, 6 + Math.min(3, scale), 12 + Math.min(4, scale));
  const dsB = randInt(rng, 2, 5);
  const dsC = randInt(rng, 3, 9);
  const ans10 = (dsA + dsB) * (dsA - dsB) + dsC;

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
    {
      id: `ops-d${day}-s5`,
      type: 'math_input',
      prompt: `Evaluate the nested bracket expression: $$\\left(\\frac{${brA} + ${brB}}{${brDiv}}\\right) \\times ${brMult} + ${brAdd}$$`,
      hint: `Add $${brA} + ${brB} = ${brA + brB}$, divide by $${brDiv}$ to get $${brQ}$, then multiply by $${brMult}$ and add $${brAdd}$.`,
      explanation: `$\\frac{${brA + brB}}{${brDiv}} = ${brQ}$, then $${brQ} \\times ${brMult} + ${brAdd} = ${ans5}$.`,
      config: { placeholder: 'Enter exact integer', solutionLatex: String(ans5) },
    },
    {
      id: `ops-d${day}-s6`,
      type: 'math_input',
      prompt: `Evaluate the signed powers carefully: $$(-${cubeBase})^3 + ${sqBase}^2$$`,
      hint: `An odd power of a negative number stays negative: $(-${cubeBase})^3 = ${-(cubeBase ** 3)}$.`,
      explanation: `$(-${cubeBase})^3 = ${-(cubeBase ** 3)}$ and $${sqBase}^2 = ${sqBase * sqBase}$, so their sum is $${ans6}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(ans6) },
    },
    {
      id: `ops-d${day}-s7`,
      type: 'math_input',
      prompt: `Simplify the compound fraction division: $$\\frac{${cfN1}}{${cfD1}} \\div \\frac{${cfN2}}{${cfD2}}$$`,
      hint: `Multiply $\\frac{${cfN1}}{${cfD1}}$ by the reciprocal $\\frac{${cfD2}}{${cfN2}}$ and reduce.`,
      explanation: `$\\frac{${cfN1} \\times ${cfD2}}{${cfD1} \\times ${cfN2}} = \\frac{${cfN1 * cfD2}}{${cfD1 * cfN2}} = ${cfAns}$.`,
      config: { placeholder: 'e.g. 9/10', solutionLatex: cfAns },
    },
    makeMcqStep(
      rng,
      `ops-d${day}-s8`,
      `What is the greatest common divisor $\\gcd(${g1}, ${g2})$?`,
      `$${gcdVal}$`,
      [`$${gcdVal * 2}$`, `$${Math.max(1, gcdVal - 1)}$`, `$${lcmVal}$`],
      `List the shared factors of $${g1}$ and $${g2}$ and pick the largest one.`,
      `Both $${g1}$ and $${g2}$ are divisible by $${gcdVal}$, and $\\gcd(${g1 / gcdVal}, ${g2 / gcdVal}) = 1$, so $\\gcd(${g1}, ${g2}) = ${gcdVal}$.`,
    ),
    {
      id: `ops-d${day}-s9`,
      type: 'math_input',
      prompt: `Compute $${pct}\\%$ of $${baseAmt}$:`,
      hint: `Convert $${pct}\\%$ to $\\frac{${pct}}{100}$ and multiply by $${baseAmt}$.`,
      explanation: `$\\frac{${pct}}{100} \\times ${baseAmt} = ${pctAns}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(pctAns) },
    },
    {
      id: `ops-d${day}-s10`,
      type: 'math_input',
      prompt: `Use the difference-of-squares shortcut $(a+b)(a-b) = a^2 - b^2$ to evaluate: $$(${dsA} + ${dsB})(${dsA} - ${dsB}) + ${dsC}$$`,
      hint: `Compute $${dsA}^2 - ${dsB}^2 = ${dsA * dsA - dsB * dsB}$, then add $${dsC}$.`,
      explanation: `$${dsA}^2 - ${dsB}^2 + ${dsC} = ${dsA * dsA} - ${dsB * dsB} + ${dsC} = ${ans10}$.`,
      config: { placeholder: 'Enter exact integer', solutionLatex: String(ans10) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 2. ALGEBRA & BASIC GEOMETRY (10 problems per day)
// ---------------------------------------------------------------------------
export function generateAlgebraGeometrySteps(
  day: number,
  rng: () => number,
): LessonStep[] {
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

    const perimW = randInt(rng, 5, 11);
    const perimH = randInt(rng, 3, 8);
    const perim = 2 * (perimW + perimH);

    const triBase = randInt(rng, 3, 8) * 2;
    const triHeight = randInt(rng, 3, 9);
    const triArea = (triBase * triHeight) / 2;

    const subA = randInt(rng, 2, 6);
    const subX = randInt(rng, 3, 8);
    const subB = randInt(rng, 2, 7);
    const subC = subA * subX - subB;

    const x1 = randInt(rng, 1, 3);
    const y1 = randInt(rng, 1, 4);
    const slope = randInt(rng, 2, 5);
    const dx = randInt(rng, 2, 4);
    const x2 = x1 + dx;
    const y2 = y1 + slope * dx;

    const distK = randInt(rng, 2, 5);
    const distM = randInt(rng, 2, 6);

    const sqSide = randInt(rng, 4, 11);
    const compAng = randInt(rng, 20, 70);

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
      {
        id: `alg-d${day}-s5`,
        type: 'math_input',
        prompt: `Find the **perimeter** of a rectangle with width $${perimW}$ and height $${perimH}$.`,
        hint: 'Add all four sides: $P = 2(\\text{width} + \\text{height})$.',
        explanation: `$P = 2(${perimW} + ${perimH}) = 2(${perimW + perimH}) = ${perim}$.`,
        config: { placeholder: 'Enter perimeter', solutionLatex: String(perim) },
      },
      {
        id: `alg-d${day}-s6`,
        type: 'math_input',
        prompt: `A triangle has base $${triBase}$ and height $${triHeight}$. What is its **area**?`,
        hint: 'Use $A = \\frac{1}{2} \\times \\text{base} \\times \\text{height}$.',
        explanation: `$A = \\frac{1}{2}(${triBase})(${triHeight}) = ${triArea}$.`,
        config: { placeholder: 'Enter area', solutionLatex: String(triArea) },
      },
      {
        id: `alg-d${day}-s7`,
        type: 'math_input',
        prompt: `Solve the linear equation for $x$: $$${subA}x - ${subB} = ${subC}$$`,
        hint: `Add $${subB}$ to both sides to get $${subA}x = ${subC + subB}$, then divide by $${subA}$.`,
        explanation: `$${subA}x = ${subC + subB} \\implies x = ${subX}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(subX) },
      },
      {
        id: `alg-d${day}-s8`,
        type: 'math_input',
        prompt: `Find the **slope** of the line passing through $(${x1}, ${y1})$ and $(${x2}, ${y2})$.`,
        hint: `Use $m = \\frac{y_2 - y_1}{x_2 - x_1} = \\frac{${y2} - ${y1}}{${x2} - ${x1}}$.`,
        explanation: `$m = \\frac{${y2 - y1}}{${x2 - x1}} = ${slope}$.`,
        config: { placeholder: 'Enter slope', solutionLatex: String(slope) },
      },
      makeMcqStep(
        rng,
        `alg-d${day}-s9`,
        `Use the distributive law to expand: $$${distK}(x + ${distM})$$`,
        `$${distK}x + ${distK * distM}$`,
        [
          `$${distK}x + ${distM}$`,
          `$x + ${distK * distM}$`,
          `$${distK}x + ${distK + distM}$`,
        ],
        `Multiply $${distK}$ by both $x$ and $${distM}$.`,
        `$${distK}(x + ${distM}) = ${distK}x + ${distK} \\cdot ${distM} = ${distK}x + ${distK * distM}$.`,
      ),
      makeMcqStep(
        rng,
        `alg-d${day}-s10`,
        `Two angles are **supplementary** (their sum is $180^\\circ$). If one angle measures $${compAng}^\\circ$, what is the other?`,
        `$${180 - compAng}^\\circ$`,
        [
          `$${90 - compAng}^\\circ$`,
          `$${180 - compAng + 10}^\\circ$`,
          `$${compAng}^\\circ$`,
        ],
        `Subtract $${compAng}^\\circ$ from $180^\\circ$ (a straight line). Side note: squares with side $${sqSide}$ have perimeter $${4 * sqSide}$, while straight angles always total $180^\\circ$.`,
        `$180^\\circ - ${compAng}^\\circ = ${180 - compAng}^\\circ$.`,
      ),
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

    const r = randInt(rng, 3, 7);
    const targetPt: [number, number] = [1, -1];

    const circR = randInt(rng, 3, 9);
    const mx1 = randInt(rng, 1, 5) * 2;
    const my1 = randInt(rng, 1, 4) * 2;
    const mx2 = mx1 + randInt(rng, 2, 5) * 2;
    const my2 = my1 + randInt(rng, 1, 4) * 2;
    const midX = (mx1 + mx2) / 2;

    const propA = randInt(rng, 2, 6);
    const propB = randInt(rng, 3, 7);
    const propScale = randInt(rng, 2, 5);
    const propAns = propA * propScale;

    const trapB1 = randInt(rng, 4, 8);
    const trapB2 = trapB1 + randInt(rng, 2, 6) * 2;
    const trapH = randInt(rng, 3, 7);
    const trapArea = ((trapB1 + trapB2) / 2) * trapH;

    const yIntM = randInt(rng, 2, 5);
    const yIntX = randInt(rng, 2, 4);
    const yIntB = randInt(rng, 1, 6);
    const yIntY = yIntM * yIntX + yIntB;

    const combA = randInt(rng, 2, 6);
    const combB = randInt(rng, 2, 5);
    const combC = randInt(rng, 1, 5);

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
      makeMcqStep(
        rng,
        `alg-d${day}-s5`,
        `A circle has radius $r = ${circR}$. What is its exact **circumference**?`,
        `$${2 * circR}\\pi$`,
        [`$${circR * circR}\\pi$`, `$${circR}\\pi$`, `$${4 * circR}\\pi$`],
        'Use the circumference formula $C = 2\\pi r$.',
        `Multiplying $2 \\times ${circR} \\times \\pi$ gives $${2 * circR}\\pi$.`,
      ),
      {
        id: `alg-d${day}-s6`,
        type: 'math_input',
        prompt: `Find the **$x$-coordinate of the midpoint** between $(${mx1}, ${my1})$ and $(${mx2}, ${my2})$.`,
        hint: `Average the two $x$-coordinates: $\\frac{${mx1} + ${mx2}}{2}$.`,
        explanation: `$x_M = \\frac{${mx1} + ${mx2}}{2} = ${midX}$.`,
        config: { placeholder: 'Enter midpoint x', solutionLatex: String(midX) },
      },
      {
        id: `alg-d${day}-s7`,
        type: 'math_input',
        prompt: `Solve the proportion for $x$: $$\\frac{x}{${propB * propScale}} = \\frac{${propA}}{${propB}}$$`,
        hint: `Multiply both sides by $${propB * propScale}$ or notice the denominator is scaled by $${propScale}$.`,
        explanation: `Scaling both numerator and denominator by $${propScale}$ gives $x = ${propA} \\times ${propScale} = ${propAns}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(propAns) },
      },
      {
        id: `alg-d${day}-s8`,
        type: 'math_input',
        prompt: `A trapezoid has parallel bases $${trapB1}$ and $${trapB2}$, and height $${trapH}$. Find its **area**.`,
        hint: `Use $A = \\frac{b_1 + b_2}{2} \\cdot h = \\frac{${trapB1} + ${trapB2}}{2} \\cdot ${trapH}$.`,
        explanation: `The average base is $${(trapB1 + trapB2) / 2}$, and multiplying by height $${trapH}$ gives $${trapArea}$.`,
        config: { placeholder: 'Enter area', solutionLatex: String(trapArea) },
      },
      {
        id: `alg-d${day}-s9`,
        type: 'math_input',
        prompt: `A line with slope $${yIntM}$ passes through $(${yIntX}, ${yIntY})$. Find its **$y$-intercept** $b$ in $y = ${yIntM}x + b$.`,
        hint: `Substitute $x = ${yIntX}, y = ${yIntY}$ into $y = ${yIntM}x + b$ and solve for $b$.`,
        explanation: `$${yIntY} = ${yIntM}(${yIntX}) + b = ${yIntM * yIntX} + b$, so $b = ${yIntB}$.`,
        config: { placeholder: 'Enter b', solutionLatex: String(yIntB) },
      },
      {
        id: `alg-d${day}-s10`,
        type: 'math_input',
        prompt: `Expand and simplify: $$${combA}(x + ${combB}) - ${combC}x$$`,
        hint: `Distribute $${combA}$ to get $${combA}x + ${combA * combB}$, then subtract $${combC}x$.`,
        explanation: `Combining like terms gives $${combA - combC}x + ${combA * combB}$.`,
        config: {
          placeholder: 'e.g. 3x + 10',
          solutionLatex: `${combA - combC}x + ${combA * combB}`,
        },
      },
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

  const polyN = pick(rng, [5, 6, 8, 10]);
  const polySum = (polyN - 2) * 180;

  const perpSlope = pick(rng, [2, 3, 4, 5]);
  const perpAns = formatFractionLatex(-1, perpSlope);

  const discA = 1;
  const discB = randInt(rng, 4, 8 + Math.min(2, scale));
  const discC = randInt(rng, 1, 3);
  const discVal = discB * discB - 4 * discA * discC;

  const cylR = randInt(rng, 2, 5);
  const cylH = randInt(rng, 3, 7 + Math.min(2, scale));
  const cylVolCoeff = cylR * cylR * cylH;

  const vSumA = randInt(rng, 1, 3);
  const vSumB = randInt(rng, 4, 9 + Math.min(3, scale));
  const foilP = randInt(rng, 2, 5);
  const foilQ = randInt(rng, 1, 4);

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
    {
      id: `alg-d${day}-s5`,
      type: 'math_input',
      prompt: `Using the system $x + y = ${s1}$ and $2x - y = ${s2}$, find the value of $y$.`,
      hint: `Since $x = ${xSys}$, substitute into $x + y = ${s1}$ to get $y = ${s1} - ${xSys}$.`,
      explanation: `$y = ${s1} - ${xSys} = ${ySys}$.`,
      config: { placeholder: 'Enter y', solutionLatex: String(ySys) },
    },
    {
      id: `alg-d${day}-s6`,
      type: 'math_input',
      prompt: `What is the sum of the interior angles (in degrees) of a convex $${polyN}$-sided polygon?`,
      hint: `Use the polygon angle sum formula $(n - 2) \\times 180^\\circ$ with $n = ${polyN}$.`,
      explanation: `$(${polyN} - 2) \\times 180^\\circ = ${polyN - 2} \\times 180^\\circ = ${polySum}^\\circ$.`,
      config: { placeholder: 'Enter degrees', solutionLatex: String(polySum) },
    },
    {
      id: `alg-d${day}-s7`,
      type: 'math_input',
      prompt: `A line has slope $m = ${perpSlope}$. What is the slope of a line **perpendicular** to it?`,
      hint: `Perpendicular slopes are negative reciprocals: $m_\\perp = -\\frac{1}{m}$.`,
      explanation: `The negative reciprocal of $${perpSlope}$ is $${perpAns}$.`,
      config: { placeholder: 'e.g. -1/3', solutionLatex: perpAns },
    },
    {
      id: `alg-d${day}-s8`,
      type: 'math_input',
      prompt: `Compute the **discriminant** $\\Delta = b^2 - 4ac$ of $$x^2 + ${discB}x + ${discC} = 0$$`,
      hint: `Identify $a = 1, b = ${discB}, c = ${discC}$ and compute ${discB}^2 - 4(1)(${discC}).`,
      explanation: `$\\Delta = ${discB * discB} - ${4 * discC} = ${discVal}$.`,
      config: { placeholder: 'Enter discriminant', solutionLatex: String(discVal) },
    },
    makeMcqStep(
      rng,
      `alg-d${day}-s9`,
      `A right circular cylinder has radius $r = ${cylR}$ and height $h = ${cylH}$. What is its volume $V = \\pi r^2 h$?`,
      `$${cylVolCoeff}\\pi$`,
      [
        `$${cylR * cylH}\\pi$`,
        `$${2 * cylR * cylH}\\pi$`,
        `$${cylR * cylH * cylH}\\pi$`,
      ],
      `Square the radius ($r^2 = ${cylR * cylR}$) and multiply by height $${cylH}$ and $\\pi$.`,
      `$V = \\pi(${cylR})^2(${cylH}) = ${cylVolCoeff}\\pi$.`,
    ),
    {
      id: `alg-d${day}-s10`,
      type: 'math_input',
      prompt: `Expand the product of binomials: $$(x + ${foilP})(x + ${foilQ})$$`,
      hint: `Use FOIL: $x^2 + (${foilP} + ${foilQ})x + (${foilP} \\cdot ${foilQ})$. (Note: by Vieta's formulas on $${vSumA}x^2 - ${vSumB}x + 1$, the coefficients always track sums and products of roots.)`,
      explanation: `$(x + ${foilP})(x + ${foilQ}) = x^2 + ${foilP + foilQ}x + ${foilP * foilQ}$.`,
      config: {
        placeholder: 'e.g. x^2 + 5x + 6',
        solutionLatex: `x^2 + ${foilP + foilQ}x + ${foilP * foilQ}`,
      },
    },
  ];
}

// ---------------------------------------------------------------------------
// 3. EXPONENTIALS (10 problems per day)
// ---------------------------------------------------------------------------
export function generateExponentialsSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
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

    const b2 = pick(rng, [4, 5, 6]);
    const b2Val = b2 ** 2;

    const qTop = randInt(rng, 6, 9);
    const qBot = randInt(rng, 2, 4);

    const oneBase = randInt(rng, 7, 25);
    const tenExp = randInt(rng, 2, 4);
    const threeK = randInt(rng, 2, 4);
    const negPowExp = pick(rng, [2, 3, 4]);
    const negPowAns = (-2) ** negPowExp;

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
      {
        id: `exp-d${day}-s5`,
        type: 'math_input',
        prompt: `Evaluate the square plus a power of $2$: $$${b2}^2 + 2^3$$`,
        hint: `Compute $${b2}^2 = ${b2Val}$ and $2^3 = 8$, then add them.`,
        explanation: `$${b2Val} + 8 = ${b2Val + 8}$.`,
        config: { placeholder: 'Enter exact value', solutionLatex: String(b2Val + 8) },
      },
      makeMcqStep(
        rng,
        `exp-d${day}-s6`,
        `Simplify using the quotient rule: $$\\frac{x^{${qTop}}}{x^{${qBot}}}$$`,
        `$x^{${qTop - qBot}}$`,
        [
          `$x^{${qTop + qBot}}$`,
          `$x^{${qTop * qBot}}$`,
          `$${qTop - qBot}x$`,
        ],
        'When dividing powers with the same base, subtract the bottom exponent from the top exponent.',
        `$\\frac{x^{${qTop}}}{x^{${qBot}}} = x^{${qTop} - ${qBot}} = x^{${qTop - qBot}}$.`,
      ),
      {
        id: `exp-d${day}-s7`,
        type: 'math_input',
        prompt: `Evaluate: $$${oneBase}^1 + 1^{${oneBase}}$$`,
        hint: `Any number to the power $1$ is itself, and $1$ raised to any power is $1$.`,
        explanation: `$${oneBase}^1 = ${oneBase}$ and $1^{${oneBase}} = 1$, so the sum is $${oneBase + 1}$.`,
        config: { placeholder: 'Enter integer', solutionLatex: String(oneBase + 1) },
      },
      {
        id: `exp-d${day}-s8`,
        type: 'math_input',
        prompt: `Evaluate the power of ten: $$10^{${tenExp}}$$`,
        hint: `$10^n$ is $1$ followed by $n$ zeros.`,
        explanation: `$10^{${tenExp}} = ${10 ** tenExp}$.`,
        config: { placeholder: 'Enter value', solutionLatex: String(10 ** tenExp) },
      },
      {
        id: `exp-d${day}-s9`,
        type: 'math_input',
        prompt: `Solve for $x$: $$3^x = ${3 ** threeK}$$`,
        hint: `Count how many factors of $3$ multiply to $${3 ** threeK}$.`,
        explanation: `Because $3^{${threeK}} = ${3 ** threeK}$, we get $x = ${threeK}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(threeK) },
      },
      {
        id: `exp-d${day}-s10`,
        type: 'math_input',
        prompt: `Evaluate the power of a negative base: $$(-2)^{${negPowExp}}$$`,
        hint: `Even exponents yield a positive result; odd exponents preserve the minus sign.`,
        explanation: `$(-2)^{${negPowExp}} = ${negPowAns}$.`,
        config: { placeholder: 'Enter signed integer', solutionLatex: String(negPowAns) },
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

    const decayInit = pick(rng, [32, 48, 64, 80]);
    const decaySteps = pick(rng, [2, 3]);
    const decayAns = decayInit / 2 ** decaySteps;

    const prodBase = randInt(rng, 2, 3);
    const prodExp = randInt(rng, 2, 3);

    const negExp = randInt(rng, 1, 3);
    const negFrac = formatFractionLatex(1, 2 ** negExp);

    const log2K = randInt(rng, 3, 6);
    const commonBaseK = randInt(rng, 2, 4); // 4^k = 2^(2k)
    const expEqX = randInt(rng, 1, 4);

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
      {
        id: `exp-d${day}-s5`,
        type: 'math_input',
        prompt: `A sample starts at $${decayInit}\\text{ g}$ and halves every cycle: $M(t) = ${decayInit}\\left(\\frac{1}{2}\\right)^t$. Find $M(${decaySteps})$.`,
        hint: `Divide $${decayInit}$ by $2^{${decaySteps}} = ${2 ** decaySteps}$.`,
        explanation: `$M(${decaySteps}) = \\frac{${decayInit}}{${2 ** decaySteps}} = ${decayAns}$.`,
        config: { placeholder: 'Enter remaining mass', solutionLatex: String(decayAns) },
      },
      makeMcqStep(
        rng,
        `exp-d${day}-s6`,
        `Distribute the exponent over the product: $$(${prodBase}x)^{${prodExp}}$$`,
        `$${prodBase ** prodExp}x^{${prodExp}}$`,
        [
          `$${prodBase}x^{${prodExp}}$`,
          `$${prodBase * prodExp}x^{${prodExp}}$`,
          `$${prodBase ** prodExp}x$`,
        ],
        `Apply the exponent $${prodExp}$ to both the coefficient $${prodBase}$ and $x$.`,
        `$(${prodBase}x)^{${prodExp}} = ${prodBase}^{${prodExp}} x^{${prodExp}} = ${prodBase ** prodExp}x^{${prodExp}}$.`,
      ),
      {
        id: `exp-d${day}-s7`,
        type: 'math_input',
        prompt: `Write as an exact fraction: $$2^{-${negExp}}$$`,
        hint: `Use $a^{-n} = \\frac{1}{a^n}$ to get $\\frac{1}{2^{${negExp}}}$.`,
        explanation: `$2^{-${negExp}} = \\frac{1}{${2 ** negExp}} = ${negFrac}$.`,
        config: { placeholder: 'e.g. 1/4', solutionLatex: negFrac },
      },
      {
        id: `exp-d${day}-s8`,
        type: 'math_input',
        prompt: `Evaluate the base-2 logarithm: $$\\log_2(${2 ** log2K})$$`,
        hint: `Find the exponent $y$ such that $2^y = ${2 ** log2K}$.`,
        explanation: `Since $2^{${log2K}} = ${2 ** log2K}$, $\\log_2(${2 ** log2K}) = ${log2K}$.`,
        config: { placeholder: 'Enter exponent', solutionLatex: String(log2K) },
      },
      {
        id: `exp-d${day}-s9`,
        type: 'math_input',
        prompt: `Rewrite $4 = 2^2$ to solve for $x$: $$2^x = 4^{${commonBaseK}}$$`,
        hint: `$4^{${commonBaseK}} = (2^2)^{${commonBaseK}} = 2^{${2 * commonBaseK}}$.`,
        explanation: `Equating exponents on base $2$ gives $x = 2 \\times ${commonBaseK} = ${2 * commonBaseK}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(2 * commonBaseK) },
      },
      {
        id: `exp-d${day}-s10`,
        type: 'math_input',
        prompt: `Solve for $x$: $$3^{2x} = ${3 ** (2 * expEqX)}$$`,
        hint: `Write $${3 ** (2 * expEqX)} = 3^{${2 * expEqX}}$, then solve $2x = ${2 * expEqX}$.`,
        explanation: `$2x = ${2 * expEqX} \\implies x = ${expEqX}$.`,
        config: { placeholder: 'Enter x', solutionLatex: String(expEqX) },
      },
    ];
  }

  // Tiers 3, 4, 5+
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

  const cube = pick(rng, [8, 27, 64]);
  const cubeRoot = Math.round(Math.cbrt(cube));
  const cubeAns = cubeRoot ** 2;

  const logSumA = randInt(rng, 1, 3);
  const logSumB = randInt(rng, 2, 4);

  const lnPower = randInt(rng, 3, 9 + scale);

  const recBase = pick(rng, [2, 3, 4]);
  const recExp = randInt(rng, 2, 3);
  const recAns = recBase ** recExp;

  const logEqBase = pick(rng, [2, 3]);
  const logEqY = randInt(rng, 2, 4);
  const logEqShift = randInt(rng, 1, 5);
  const logEqX = logEqBase ** logEqY - logEqShift;

  const changeLogBase = pick(rng, [2, 3]);
  const changeK = randInt(rng, 2, 4);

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
    {
      id: `exp-d${day}-s5`,
      type: 'math_input',
      prompt: `Evaluate the cube-root fractional exponent: $$${cube}^{2/3}$$`,
      hint: `Take the cube root first ($\\sqrt[3]{${cube}} = ${cubeRoot}$), then square it.`,
      explanation: `$${cube}^{2/3} = (${cubeRoot})^2 = ${cubeAns}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(cubeAns) },
    },
    {
      id: `exp-d${day}-s6`,
      type: 'math_input',
      prompt: `Use the product rule of logarithms to evaluate: $$\\log_2(${2 ** logSumA}) + \\log_2(${2 ** logSumB})$$`,
      hint: `Combine into $\\log_2(${2 ** logSumA} \\cdot ${2 ** logSumB}) = \\log_2(2^{${logSumA + logSumB}})$.`,
      explanation: `$\\log_2(2^{${logSumA}}) + \\log_2(2^{${logSumB}}) = ${logSumA} + ${logSumB} = ${logSumA + logSumB}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(logSumA + logSumB) },
    },
    {
      id: `exp-d${day}-s7`,
      type: 'math_input',
      prompt: `Simplify using the inverse identity $\\ln(e^u) = u$: $$\\ln\\left(e^{${lnPower}}\\right)$$`,
      hint: `The natural logarithm $\\ln$ undoes the exponential base $e$.`,
      explanation: `Because $\\ln$ and $e^x$ are inverses, $\\ln(e^{${lnPower}}) = ${lnPower}$.`,
      config: { placeholder: 'Enter value', solutionLatex: String(lnPower) },
    },
    {
      id: `exp-d${day}-s8`,
      type: 'math_input',
      prompt: `Evaluate the negative exponent on a fraction: $$\\left(\\frac{1}{${recBase}}\\right)^{-${recExp}}$$`,
      hint: `A negative exponent flips the fraction: $\\left(\\frac{1}{a}\\right)^{-n} = a^n$.`,
      explanation: `$\\left(\\frac{1}{${recBase}}\\right)^{-${recExp}} = ${recBase}^{${recExp}} = ${recAns}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(recAns) },
    },
    {
      id: `exp-d${day}-s9`,
      type: 'math_input',
      prompt: `Solve the logarithmic equation for $x$: $$\\log_{${logEqBase}}(x + ${logEqShift}) = ${logEqY}$$`,
      hint: `Rewrite in exponential form: $x + ${logEqShift} = ${logEqBase}^{${logEqY}}$.`,
      explanation: `$x + ${logEqShift} = ${logEqBase ** logEqY}$, so $x = ${logEqBase ** logEqY} - ${logEqShift} = ${logEqX}$.`,
      config: { placeholder: 'Enter x', solutionLatex: String(logEqX) },
    },
    makeMcqStep(
      rng,
      `exp-d${day}-s10`,
      `Evaluate the logarithm of a reciprocal: $$\\log_{${changeLogBase}}\\left(\\frac{1}{${changeLogBase ** changeK}}\\right)$$`,
      `$-${changeK}$`,
      [`$${changeK}$`, `$\\frac{1}{${changeK}}$`, `$-\\frac{1}{${changeK}}$`],
      `Write $\\frac{1}{${changeLogBase ** changeK}} = ${changeLogBase}^{-${changeK}}$.`,
      `$\\log_{${changeLogBase}}(${changeLogBase}^{-${changeK}}) = -${changeK}$.`,
    ),
  ];
}

// ---------------------------------------------------------------------------
// 4. FUNCTIONS (10 problems per day, includes interactive parabola graphs)
// ---------------------------------------------------------------------------
export function generateFunctionsSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, 6);
    const xIn = randInt(rng, 2, 5);
    const h = randInt(rng, 1, 3);
    const k = randInt(rng, -2, 2);
    const kStr = k >= 0 ? `+ ${k}` : `- ${Math.abs(k)}`;

    const qIn = randInt(rng, 2, 5);
    const qShift = randInt(rng, 1, 7);
    const qOut = qIn * qIn + qShift;

    const zeroM = randInt(rng, 2, 5);
    const zeroRoot = randInt(rng, 2, 6);
    const zeroB = zeroM * zeroRoot;

    const yIntA = randInt(rng, 2, 5);
    const yIntC = randInt(rng, 3, 9);

    const domShift = randInt(rng, 2, 8);

    const rocA = randInt(rng, 1, 3);
    const rocVal = rocA * (9 - 1) / (3 - 1); // avg rate of change of rocA*x^2 on [1, 3] = 4*rocA

    const h2 = randInt(rng, 1, 3);
    const k2 = pick(rng, [-2, -1, 1, 2]);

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
      {
        id: `fn-d${day}-s5`,
        type: 'math_input',
        prompt: `Given $g(x) = x^2 + ${qShift}$, compute $$g(${qIn})$$`,
        hint: `Square $${qIn}$ first ($${qIn * qIn}$), then add $${qShift}$.`,
        explanation: `$g(${qIn}) = ${qIn}^2 + ${qShift} = ${qOut}$.`,
        config: { placeholder: 'Enter g(x)', solutionLatex: String(qOut) },
      },
      {
        id: `fn-d${day}-s6`,
        type: 'math_input',
        prompt: `Find the **zero** ($x$-intercept) of the function $$f(x) = ${zeroM}x - ${zeroB}$$`,
        hint: `Set $f(x) = 0$ and solve $${zeroM}x - ${zeroB} = 0$.`,
        explanation: `$${zeroM}x = ${zeroB} \\implies x = ${zeroRoot}$.`,
        config: { placeholder: 'Enter x-intercept', solutionLatex: String(zeroRoot) },
      },
      {
        id: `fn-d${day}-s7`,
        type: 'math_input',
        prompt: `Find the **$y$-intercept** $f(0)$ of $$f(x) = ${yIntA}x^2 - 4x + ${yIntC}$$`,
        hint: `Evaluate the function at $x = 0$: every term with $x$ becomes $0$.`,
        explanation: `$f(0) = ${yIntA}(0)^2 - 4(0) + ${yIntC} = ${yIntC}$.`,
        config: { placeholder: 'Enter f(0)', solutionLatex: String(yIntC) },
      },
      makeMcqStep(
        rng,
        `fn-d${day}-s8`,
        `What is the real **domain** of $f(x) = \\frac{1}{x - ${domShift}}$?`,
        `All real numbers except $x = ${domShift}$`,
        [
          `All real numbers except $x = -${domShift}$`,
          `Only $x \\ge ${domShift}$`,
          `All real numbers`,
        ],
        'Division by zero is undefined, so find the $x$ that makes the denominator $0$.',
        `Setting $x - ${domShift} = 0$ excludes $x = ${domShift}$ from the domain.`,
      ),
      {
        id: `fn-d${day}-s9`,
        type: 'math_input',
        prompt: `Find the **average rate of change** of $f(x) = ${rocA}x^2$ over the interval $[1, 3]$.`,
        hint: `Compute $\\frac{f(3) - f(1)}{3 - 1} = \\frac{${rocA * 9} - ${rocA}}{2}$.`,
        explanation: `$\\frac{${rocA * 9} - ${rocA}}{2} = \\frac{${rocA * 8}}{2} = ${rocVal}$.`,
        config: { placeholder: 'Enter rate of change', solutionLatex: String(rocVal) },
      },
      makeMcqStep(
        rng,
        `fn-d${day}-s10`,
        `What are the coordinates of the vertex of $$y = (x + ${h2})^2 ${formatSignedTerm(k2)}$$`,
        `$(-${h2}, ${k2})$`,
        [`$(${h2}, ${k2})$`, `$(-${h2}, ${-k2})$`, `$(${h2}, ${-k2})$`],
        `Rewrite $(x + ${h2})$ as $(x - (-${h2}))$ to read $h = -${h2}$ and $k = ${k2}$.`,
        `The vertex occurs where $x + ${h2} = 0$, giving $(-${h2}, ${k2})$.`,
      ),
    ];
  }

  // Tiers 2–5+: composition, vertex dragging, roots, inverses, symmetry, domain, rate of change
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

  const revComp = (m * xVal + c) + gAdd; // g(f(xVal))
  const vertA = randInt(rng, 2, 5 + Math.min(3, scale));
  const vertC = randInt(rng, 1, 7);
  // f(x) = x^2 - 2*vertA*x + vertC -> axis of symmetry x = vertA

  const domRad = randInt(rng, 2, 7 + scale);

  const pieceX = randInt(rng, 3, 6 + scale);
  const pieceAns = 2 * pieceX - 1;

  const avgA = randInt(rng, 1, 3 + Math.min(2, scale));
  const avgB = randInt(rng, 2, 5);
  // f(x) = avgA*x^2 + avgB*x on [0, 2] -> (f(2) - f(0))/2 = 2*avgA + avgB
  const avgAns = 2 * avgA + avgB;

  const graph2H = randInt(rng, -1, 2);
  const graph2K = pick(rng, [1, 2]);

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
    {
      id: `fn-d${day}-s5`,
      type: 'math_input',
      prompt: `Using the reverse order with $f(x) = ${m}x + ${c}$ and $g(x) = x + ${gAdd}$, compute $$g(f(${xVal}))$$`,
      hint: `Evaluate $f(${xVal}) = ${m * xVal + c}$ first, then add $${gAdd}$.`,
      explanation: `$f(${xVal}) = ${m * xVal + c}$, so $g(${m * xVal + c}) = ${revComp}$.`,
      config: { placeholder: 'Enter exact value', solutionLatex: String(revComp) },
    },
    {
      id: `fn-d${day}-s6`,
      type: 'math_input',
      prompt: `Find the $x$-coordinate of the vertex (axis of symmetry) for $$f(x) = x^2 - ${2 * vertA}x + ${vertC}$$`,
      hint: `Use $x = -\\frac{b}{2a}$ with $a = 1$ and $b = -${2 * vertA}$.`,
      explanation: `$x = \\frac{${2 * vertA}}{2} = ${vertA}$.`,
      config: { placeholder: 'Enter vertex x', solutionLatex: String(vertA) },
    },
    makeMcqStep(
      rng,
      `fn-d${day}-s7`,
      `What is the real domain of $f(x) = \\sqrt{x - ${domRad}}$?`,
      `$x \\ge ${domRad}$`,
      [`$x > ${domRad}$`, `$x \\ge -${domRad}$`, `$x \\le ${domRad}$`],
      'The expression inside a real square root must be non-negative: $x - a \\ge 0$.',
      `Solving $x - ${domRad} \\ge 0$ gives the domain $x \\ge ${domRad}$.`,
    ),
    {
      id: `fn-d${day}-s8`,
      type: 'math_input',
      prompt: `For the piecewise function $f(x) = \\begin{cases} x^2 & \\text{if } x < 2 \\\\ 2x - 1 & \\text{if } x \\ge 2 \\end{cases}$, compute $$f(${pieceX})$$`,
      hint: `Since $${pieceX} \\ge 2$, use the second branch $2x - 1$.`,
      explanation: `Plugging $x = ${pieceX}$ into $2x - 1$ gives $2(${pieceX}) - 1 = ${pieceAns}$.`,
      config: { placeholder: 'Enter f(x)', solutionLatex: String(pieceAns) },
    },
    {
      id: `fn-d${day}-s9`,
      type: 'math_input',
      prompt: `Compute the average rate of change of $f(x) = ${avgA}x^2 + ${avgB}x$ on $[0, 2]$.`,
      hint: `Evaluate $\\frac{f(2) - f(0)}{2 - 0}$ where $f(0) = 0$ and $f(2) = ${4 * avgA + 2 * avgB}$.`,
      explanation: `$\\frac{${4 * avgA + 2 * avgB} - 0}{2} = ${avgAns}$.`,
      config: { placeholder: 'Enter rate of change', solutionLatex: String(avgAns) },
    },
    makeMcqStep(
      rng,
      `fn-d${day}-s10`,
      `Which symmetry property holds for $f(x) = x^4 + ${Math.abs(graph2H) + 2}x^2 + ${graph2K}$?`,
      'Even function ($f(-x) = f(x)$)',
      [
        'Odd function ($f(-x) = -f(x)$)',
        'Neither even nor odd',
        'Strictly decreasing for all real $x$',
      ],
      'Substitute $-x$ in place of $x$: even powers absorb the negative sign.',
      'Since $(-x)^4 = x^4$ and $(-x)^2 = x^2$, $f(-x) = f(x)$, so $f$ is an even function.',
    ),
  ];
}
