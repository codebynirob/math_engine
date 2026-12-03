import type { LessonStep } from '../../types/lesson';
import {
  formatFractionLatex,
  getDifficultyForDay,
  makeMcqStep,
  pick,
  randInt,
} from '../generatorHelpers';

// ---------------------------------------------------------------------------
// 7. COMPLEX NUMBERS (10 problems per day)
// ---------------------------------------------------------------------------
export function generateComplexNumbersSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 1, 5);
    const c = randInt(rng, 1, 5);
    const d = randInt(rng, 2, 6);

    const pwr = pick(rng, [2, 3, 4]);
    const pwrAns = pwr === 2 ? '-1' : pwr === 3 ? '-i' : '1';

    const subA = randInt(rng, 5, 11);
    const subB = randInt(rng, 4, 9);
    const subC = randInt(rng, 1, 4);
    const subD = randInt(rng, 1, 3);

    const scK = randInt(rng, 2, 5);
    const scRe = randInt(rng, 2, 5);
    const scIm = randInt(rng, 1, 4);

    const reNum = randInt(rng, -6, 9);
    const imNum = randInt(rng, 2, 9);

    const sqNeg = pick(rng, [4, 9, 16, 25, 36]);
    const sqRoot = Math.sqrt(sqNeg);

    const modTriple = pick(rng, [
      { re: 6, im: 8, m: 10 },
      { re: 5, im: 12, m: 13 },
    ]);

    const conjProdA = randInt(rng, 2, 5);
    const conjProdB = randInt(rng, 1, 4);
    const conjNorm = conjProdA * conjProdA + conjProdB * conjProdB;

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
      makeMcqStep(
        rng,
        `cmp-d${day}-s5`,
        `Subtract the complex numbers: $$(${subA} + ${subB}i) - (${subC} + ${subD}i)$$`,
        `$${subA - subC} + ${subB - subD}i$`,
        [
          `$${subA + subC} + ${subB + subD}i$`,
          `$${subA - subC} + ${subB + subD}i$`,
          `$${subA + subC} + ${subB - subD}i$`,
        ],
        'Subtract the real parts and subtract the imaginary parts separately.',
        `$(${subA} - ${subC}) + (${subB} - ${subD})i = ${subA - subC} + ${subB - subD}i$.`,
      ),
      makeMcqStep(
        rng,
        `cmp-d${day}-s6`,
        `Multiply the complex number by the real scalar $${scK}$: $$${scK}(${scRe} + ${scIm}i)$$`,
        `$${scK * scRe} + ${scK * scIm}i$`,
        [
          `$${scK * scRe} + ${scIm}i$`,
          `$${scRe} + ${scK * scIm}i$`,
          `$${scK + scRe} + ${scK + scIm}i$`,
        ],
        `Distribute $${scK}$ to both the real and imaginary parts.`,
        `$${scK}(${scRe}) + ${scK}(${scIm})i = ${scK * scRe} + ${scK * scIm}i$.`,
      ),
      {
        id: `cmp-d${day}-s7`,
        type: 'math_input',
        prompt: `For $z = ${reNum} + ${imNum}i$, enter the **imaginary part** $\\operatorname{Im}(z)$ (the real coefficient of $i$):`,
        hint: 'For $z = a + bi$, $\\operatorname{Im}(z) = b$ (without the $i$).',
        explanation: `The coefficient multiplying $i$ is $${imNum}$, so $\\operatorname{Im}(z) = ${imNum}$.`,
        config: { placeholder: 'Enter real number', solutionLatex: String(imNum) },
      },
      makeMcqStep(
        rng,
        `cmp-d${day}-s8`,
        `Express the square root of a negative number in terms of $i$: $$\\sqrt{-${sqNeg}}$$`,
        `$${sqRoot}i$`,
        [`$-${sqRoot}$`, `$${sqNeg}i$`, `$-${sqRoot}i$`],
        `Factor out $\\sqrt{-1} = i$: $\\sqrt{-${sqNeg}} = \\sqrt{${sqNeg}} \\cdot \\sqrt{-1}$.`,
        `$\\sqrt{-${sqNeg}} = ${sqRoot}i$.`,
      ),
      {
        id: `cmp-d${day}-s9`,
        type: 'math_input',
        prompt: `Find the modulus $|z|$ of $z = ${modTriple.re} + ${modTriple.im}i$:`,
        hint: `Compute $\\sqrt{${modTriple.re}^2 + ${modTriple.im}^2}$.`,
        explanation: `$\\sqrt{${modTriple.re ** 2} + ${modTriple.im ** 2}} = ${modTriple.m}$.`,
        config: { placeholder: 'Enter modulus', solutionLatex: String(modTriple.m) },
      },
      {
        id: `cmp-d${day}-s10`,
        type: 'math_input',
        prompt: `Compute the real product $z \\cdot \\overline{z}$ for $z = ${conjProdA} + ${conjProdB}i$:`,
        hint: `Use $(a + bi)(a - bi) = a^2 + b^2 = ${conjProdA}^2 + ${conjProdB}^2$.`,
        explanation: `$${conjProdA}^2 + ${conjProdB}^2 = ${conjNorm}$.`,
        config: { placeholder: 'Enter integer', solutionLatex: String(conjNorm) },
      },
    ];
  }

  // Tiers 2–5+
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

  const sqRe = randInt(rng, 2, 5);
  const sqIm = randInt(rng, 1, 4);
  const sqRealPart = sqRe * sqRe - sqIm * sqIm;
  const sqImagPart = 2 * sqRe * sqIm;

  const zSumA = randInt(rng, 3, 8 + scale);
  const zSumB = randInt(rng, 2, 7);
  // z + conj(z) = 2 * Re(z)
  const zPlusConj = 2 * zSumA;

  const prodMod1 = 5; // |3 + 4i|
  const prodMod2 = pick(rng, [5, 10, 13]);
  const mod2Re = prodMod2 === 5 ? 4 : prodMod2 === 10 ? 6 : 5;
  const mod2Im = prodMod2 === 5 ? 3 : prodMod2 === 10 ? 8 : 12;

  const divNum = randInt(rng, 2, 6) * 2; // divNum / (1 + i) = (divNum/2)*(1 - i) -> real part = divNum/2
  const divReal = divNum / 2;

  const distX1 = randInt(rng, 1, 4);
  const distY1 = randInt(rng, 1, 4);
  const distX2 = distX1 + 3;
  const distY2 = distY1 + 4;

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
    {
      id: `cmp-d${day}-s5`,
      type: 'math_input',
      prompt: `For the product $(${a} + ${b}i)(${c} + ${d}i)$, enter **only the imaginary part** (coefficient of $i$):`,
      hint: `The imaginary part is $ad + bc = (${a})(${d}) + (${b})(${c})$.`,
      explanation: `$ad + bc = ${a * d} + ${b * c} = ${imagProd}$.`,
      config: { placeholder: 'Enter imaginary part', solutionLatex: String(imagProd) },
    },
    {
      id: `cmp-d${day}-s6`,
      type: 'math_input',
      prompt: `Square the complex number $(${sqRe} + ${sqIm}i)^2$ and enter **only its real part**:`,
      hint: `$(a + bi)^2 = (a^2 - b^2) + (2ab)i$. Compute $${sqRe}^2 - ${sqIm}^2$.`,
      explanation: `$(${sqRe} + ${sqIm}i)^2 = ${sqRealPart} + ${sqImagPart}i$, so the real part is $${sqRealPart}$.`,
      config: { placeholder: 'Enter real part', solutionLatex: String(sqRealPart) },
    },
    {
      id: `cmp-d${day}-s7`,
      type: 'math_input',
      prompt: `For $z = ${zSumA} + ${zSumB}i$, evaluate $$z + \\overline{z}$$`,
      hint: `Adding a complex number and its conjugate cancels the imaginary parts: $(a + bi) + (a - bi) = 2a$.`,
      explanation: `$z + \\overline{z} = 2(${zSumA}) = ${zPlusConj}$.`,
      config: { placeholder: 'Enter real sum', solutionLatex: String(zPlusConj) },
    },
    {
      id: `cmp-d${day}-s8`,
      type: 'math_input',
      prompt: `Use the multiplicative property $|z_1 z_2| = |z_1||z_2|$ to find $$|(3 + 4i)(${mod2Re} + ${mod2Im}i)|$$`,
      hint: `Find $|3 + 4i| = 5$ and $|${mod2Re} + ${mod2Im}i| = ${prodMod2}$, then multiply them.`,
      explanation: `$|3 + 4i| \\cdot |${mod2Re} + ${mod2Im}i| = 5 \\times ${prodMod2} = ${prodMod1 * prodMod2}$.`,
      config: { placeholder: 'Enter modulus', solutionLatex: String(prodMod1 * prodMod2) },
    },
    {
      id: `cmp-d${day}-s9`,
      type: 'math_input',
      prompt: `Divide $\\frac{${divNum}}{1 + i}$ by multiplying top and bottom by $(1 - i)$, and enter **only the real part**:`,
      hint: `$\\frac{${divNum}(1 - i)}{(1 + i)(1 - i)} = \\frac{${divNum}(1 - i)}{2}$.`,
      explanation: `$\\frac{${divNum}}{1 + i} = ${divReal} - ${divReal}i$, whose real part is $${divReal}$.`,
      config: { placeholder: 'Enter real part', solutionLatex: String(divReal) },
    },
    {
      id: `cmp-d${day}-s10`,
      type: 'math_input',
      prompt: `Find the distance $|z_2 - z_1|$ in the Argand plane between $z_1 = ${distX1} + ${distY1}i$ and $z_2 = ${distX2} + ${distY2}i$:`,
      hint: `Compute $z_2 - z_1 = 3 + 4i$ and take its modulus.`,
      explanation: `$|z_2 - z_1| = |3 + 4i| = \\sqrt{3^2 + 4^2} = 5$.`,
      config: { placeholder: 'Enter distance', solutionLatex: '5' },
    },
  ];
}

// ---------------------------------------------------------------------------
// 10. LINEAR ALGEBRA (10 problems per day)
// ---------------------------------------------------------------------------
export function generateLinearAlgebraSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
  const tier = getDifficultyForDay(day).tier;
  const scale = Math.max(0, day - 5);

  if (tier === 1) {
    const u1 = randInt(rng, 1, 5);
    const u2 = randInt(rng, 2, 6);
    const v1 = randInt(rng, 2, 5);
    const v2 = randInt(rng, 1, 4);
    const dot = u1 * v1 + u2 * v2;
    const c = randInt(rng, 2, 4);

    const subU1 = randInt(rng, 5, 9);
    const subU2 = randInt(rng, 4, 8);
    const subV1 = randInt(rng, 1, 4);
    const subV2 = randInt(rng, 1, 3);

    const normTriple = pick(rng, [
      { x: 3, y: 4, len: 5 },
      { x: 6, y: 8, len: 10 },
    ]);

    const trA = randInt(rng, 2, 8);
    const trB = randInt(rng, 1, 6);
    const trC = randInt(rng, 1, 6);
    const trD = randInt(rng, 2, 8);

    const detA = randInt(rng, 3, 6);
    const detB = randInt(rng, 1, 3);
    const detC = randInt(rng, 1, 3);
    const detD = randInt(rng, 2, 5);
    const detVal = detA * detD - detB * detC;

    const idV1 = randInt(rng, 2, 9);
    const idV2 = randInt(rng, -5, 7);

    const combK = randInt(rng, 2, 4);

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
      makeMcqStep(
        rng,
        `lin-d${day}-s5`,
        `Subtract the vectors component-wise: $$\\begin{pmatrix} ${subU1} \\\\ ${subU2} \\end{pmatrix} - \\begin{pmatrix} ${subV1} \\\\ ${subV2} \\end{pmatrix}$$`,
        `$\\begin{pmatrix} ${subU1 - subV1} \\\\ ${subU2 - subV2} \\end{pmatrix}$`,
        [
          `$\\begin{pmatrix} ${subU1 + subV1} \\\\ ${subU2 + subV2} \\end{pmatrix}$`,
          `$\\begin{pmatrix} ${subV1 - subU1} \\\\ ${subV2 - subU2} \\end{pmatrix}$`,
          `$\\begin{pmatrix} ${subU1 - subV1} \\\\ ${subU2 + subV2} \\end{pmatrix}$`,
        ],
        'Subtract top from top and bottom from bottom.',
        `$(${subU1} - ${subV1}, ${subU2} - ${subV2}) = (${subU1 - subV1}, ${subU2 - subV2})$.`,
      ),
      {
        id: `lin-d${day}-s6`,
        type: 'math_input',
        prompt: `Find the Euclidean length (magnitude) $\\|\\vec{v}\\|$ of $\\vec{v} = \\langle ${normTriple.x}, ${normTriple.y} \\rangle$:`,
        hint: `Compute $\\sqrt{${normTriple.x}^2 + ${normTriple.y}^2}$.`,
        explanation: `$\\|\\vec{v}\\| = \\sqrt{${normTriple.x ** 2} + ${normTriple.y ** 2}} = ${normTriple.len}$.`,
        config: { placeholder: 'Enter magnitude', solutionLatex: String(normTriple.len) },
      },
      {
        id: `lin-d${day}-s7`,
        type: 'math_input',
        prompt: `Find the **trace** (sum of main diagonal entries) of $$A = \\begin{pmatrix} ${trA} & ${trB} \\\\ ${trC} & ${trD} \\end{pmatrix}$$`,
        hint: `Add the top-left and bottom-right entries: $${trA} + ${trD}$.`,
        explanation: `$\\operatorname{tr}(A) = ${trA} + ${trD} = ${trA + trD}$.`,
        config: { placeholder: 'Enter trace', solutionLatex: String(trA + trD) },
      },
      {
        id: `lin-d${day}-s8`,
        type: 'math_input',
        prompt: `Compute the $2\\times 2$ determinant: $$\\det\\begin{pmatrix} ${detA} & ${detB} \\\\ ${detC} & ${detD} \\end{pmatrix}$$`,
        hint: `Use $ad - bc = (${detA})(${detD}) - (${detB})(${detC})$.`,
        explanation: `$${detA * detD} - ${detB * detC} = ${detVal}$.`,
        config: { placeholder: 'Enter determinant', solutionLatex: String(detVal) },
      },
      {
        id: `lin-d${day}-s9`,
        type: 'math_input',
        prompt: `Enter the **top component** of the identity matrix product: $$\\begin{pmatrix} 1 & 0 \\\\ 0 & 1 \\end{pmatrix} \\begin{pmatrix} ${idV1} \\\\ ${idV2} \\end{pmatrix}$$`,
        hint: 'Multiplying any vector by the identity matrix $I$ leaves the vector completely unchanged.',
        explanation: `$I\\vec{v} = \\vec{v}$, so the top component remains $${idV1}$.`,
        config: { placeholder: 'Enter top entry', solutionLatex: String(idV1) },
      },
      {
        id: `lin-d${day}-s10`,
        type: 'math_input',
        prompt: `Compute the 3D dot product: $$\\langle 1, ${combK}, 2 \\rangle \\cdot \\langle 3, 2, ${combK} \\rangle$$`,
        hint: `Multiply pairs and add: $1(3) + ${combK}(2) + 2(${combK})$.`,
        explanation: `$3 + ${2 * combK} + ${2 * combK} = ${3 + 4 * combK}$.`,
        config: { placeholder: 'Enter dot product', solutionLatex: String(3 + 4 * combK) },
      },
    ];
  }

  // Tiers 2–5+
  const a = randInt(rng, 2, 6 + scale);
  const b = randInt(rng, 1, 4 + scale);
  const c = randInt(rng, 1, 4);
  const d = randInt(rng, 2, 6 + scale);
  const det = a * d - b * c;

  const kOrth = randInt(rng, 2, 5 + scale);
  const xOrth = randInt(rng, 1, 4);
  const evenK = kOrth * 2;
  const orthSol = -(evenK * xOrth) / 2;

  const eig1 = randInt(rng, 2, 6 + scale);
  const eig2 = randInt(rng, eig1 + 1, eig1 + 5);
  const upperOff = randInt(rng, 2, 7);

  const v1 = randInt(rng, 1, 4);
  const v2 = randInt(rng, 1, 4);
  const mvTop = a * v1 + b * v2;
  const mvBot = c * v1 + d * v2;

  const sqNormX = randInt(rng, 2, 5 + scale);
  const sqNormY = randInt(rng, 1, 4 + scale);
  const sqNormZ = randInt(rng, 1, 4);
  const sqNormVal = sqNormX ** 2 + sqNormY ** 2 + sqNormZ ** 2;

  const diag1 = randInt(rng, 2, 5);
  const diag2 = randInt(rng, 2, 5);
  const diag3 = randInt(rng, 2, 4);
  const det3 = diag1 * diag2 * diag3;

  const scaleDet = pick(rng, [2, 3]);
  const baseDet = randInt(rng, 3, 7);
  // det(scaleDet * A) for 2x2 matrix A is scaleDet^2 * det(A)
  const scaledDetAns = scaleDet * scaleDet * baseDet;

  const singA = randInt(rng, 2, 5);
  const singK = randInt(rng, 2, 4);
  // [singA, singA*singK; 2, t] singular -> t = 2*singK
  const singT = 2 * singK;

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
    {
      id: `lin-d${day}-s5`,
      type: 'math_input',
      prompt: `Now compute the **second (bottom) component** of the same product: $$\\begin{pmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{pmatrix} \\begin{pmatrix} ${v1} \\\\ ${v2} \\end{pmatrix}$$`,
      hint: `Take the dot product of the bottom row $\\langle ${c}, ${d} \\rangle$ with $\\langle ${v1}, ${v2} \\rangle$.`,
      explanation: `Bottom entry $= ${c}(${v1}) + ${d}(${v2}) = ${c * v1} + ${d * v2} = ${mvBot}$.`,
      config: { placeholder: 'Enter bottom entry', solutionLatex: String(mvBot) },
    },
    {
      id: `lin-d${day}-s6`,
      type: 'math_input',
      prompt: `Compute the **squared Euclidean norm** $\\|\\vec{w}\\|^2 = \\vec{w} \\cdot \\vec{w}$ of $\\vec{w} = \\langle ${sqNormX}, ${sqNormY}, ${sqNormZ} \\rangle$:`,
      hint: `Sum the squares of all three entries: $${sqNormX}^2 + ${sqNormY}^2 + ${sqNormZ}^2$.`,
      explanation: `$${sqNormX ** 2} + ${sqNormY ** 2} + ${sqNormZ ** 2} = ${sqNormVal}$.`,
      config: { placeholder: 'Enter squared norm', solutionLatex: String(sqNormVal) },
    },
    {
      id: `lin-d${day}-s7`,
      type: 'math_input',
      prompt: `Compute the $3\\times 3$ diagonal determinant: $$\\det\\begin{pmatrix} ${diag1} & 0 & 0 \\\\ 0 & ${diag2} & 0 \\\\ 0 & 0 & ${diag3} \\end{pmatrix}$$`,
      hint: 'The determinant of a diagonal matrix is the product of its diagonal entries.',
      explanation: `$${diag1} \\times ${diag2} \\times ${diag3} = ${det3}$.`,
      config: { placeholder: 'Enter determinant', solutionLatex: String(det3) },
    },
    {
      id: `lin-d${day}-s8`,
      type: 'math_input',
      prompt: `If $A$ is a $2\\times 2$ matrix with $\\det(A) = ${baseDet}$, compute $$\\det(${scaleDet}A)$$`,
      hint: `For an $n \\times n$ matrix, $\\det(kA) = k^n \\det(A)$. Here $n = 2$, so multiply by $${scaleDet}^2$.`,
      explanation: `$\\det(${scaleDet}A) = ${scaleDet}^2 \\cdot ${baseDet} = ${scaleDet * scaleDet} \\cdot ${baseDet} = ${scaledDetAns}$.`,
      config: { placeholder: 'Enter determinant', solutionLatex: String(scaledDetAns) },
    },
    {
      id: `lin-d${day}-s9`,
      type: 'math_input',
      prompt: `Find the value of $t$ that makes the matrix **singular** ($\\det = 0$): $$\\begin{pmatrix} ${singA} & ${singA * singK} \\\\ 2 & t \\end{pmatrix}$$`,
      hint: `Set $\\det = ${singA}t - 2(${singA * singK}) = 0$ and solve for $t$.`,
      explanation: `$${singA}t = ${2 * singA * singK} \\implies t = ${singT}$.`,
      config: { placeholder: 'Enter t', solutionLatex: String(singT) },
    },
    {
      id: `lin-d${day}-s10`,
      type: 'math_input',
      prompt: `For $A = \\begin{pmatrix} ${eig1} & ${upperOff} \\\\ 0 & ${eig2} \\end{pmatrix}$, what is the **sum of its eigenvalues** $\\lambda_1 + \\lambda_2$?`,
      hint: 'The sum of eigenvalues always equals the trace $\\operatorname{tr}(A)$ (the sum of diagonal entries).',
      explanation: `$\\lambda_1 + \\lambda_2 = \\operatorname{tr}(A) = ${eig1} + ${eig2} = ${eig1 + eig2}$.`,
      config: { placeholder: 'Enter sum', solutionLatex: String(eig1 + eig2) },
    },
  ];
}

// ---------------------------------------------------------------------------
// 11. PROBABILITY & STATISTICS (10 problems per day)
// ---------------------------------------------------------------------------
export function generateProbabilityStatsSteps(
  day: number,
  rng: () => number,
): LessonStep[] {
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

    const medMid = randInt(rng, 6, 14);
    const medData = [medMid - 5, medMid - 2, medMid, medMid + 3, medMid + 7];

    const rangeMin = randInt(rng, 3, 9);
    const rangeSpan = randInt(rng, 8, 19);
    const rangeData = [rangeMin, rangeMin + 3, rangeMin + 5, rangeMin + rangeSpan];

    const modeVal = randInt(rng, 4, 12);
    const modeData = [modeVal - 2, modeVal, modeVal, modeVal + 3, modeVal + 5];

    const green = randInt(rng, 2, 4);
    const yellow = randInt(rng, 3, 6);
    const gTotal = green + yellow;
    const notGreenAns = formatFractionLatex(yellow, gTotal);

    const shirts = randInt(rng, 3, 6);
    const pants = randInt(rng, 2, 5);

    const dieThresh = pick(rng, [
      { label: 'greater than $4$', fav: 2, ans: '1/3' },
      { label: 'less than or equal to $2$', fav: 2, ans: '1/3' },
      { label: 'greater than $2$', fav: 4, ans: '2/3' },
    ]);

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
      {
        id: `prob-d${day}-s5`,
        type: 'math_input',
        prompt: `Find the **median** (middle value) of the sorted dataset: $$\\{${medData.join(',\\; ')}\\}$$`,
        hint: 'With $5$ sorted values, the median is the $3$rd value.',
        explanation: `The middle entry of $\\{${medData.join(', ')}\\}$ is $${medMid}$.`,
        config: { placeholder: 'Enter median', solutionLatex: String(medMid) },
      },
      {
        id: `prob-d${day}-s6`,
        type: 'math_input',
        prompt: `Find the **range** ($\\max - \\min$) of the dataset: $$\\{${rangeData.join(',\\; ')}\\}$$`,
        hint: `Subtract the smallest value ($${rangeMin}$) from the largest value ($${rangeMin + rangeSpan}$).`,
        explanation: `$\\text{Range} = ${rangeMin + rangeSpan} - ${rangeMin} = ${rangeSpan}$.`,
        config: { placeholder: 'Enter range', solutionLatex: String(rangeSpan) },
      },
      {
        id: `prob-d${day}-s7`,
        type: 'math_input',
        prompt: `Find the **mode** (most frequent value) of the dataset: $$\\{${modeData.join(',\\; ')}\\}$$`,
        hint: 'Look for the number that appears more times than any other.',
        explanation: `$${modeVal}$ appears twice while all other values appear once, so the mode is $${modeVal}$.`,
        config: { placeholder: 'Enter mode', solutionLatex: String(modeVal) },
      },
      {
        id: `prob-d${day}-s8`,
        type: 'math_input',
        prompt: `A box holds $${green}$ green tokens and $${yellow}$ yellow tokens. What is the probability of drawing a token that is **not green**?`,
        hint: `There are $${yellow}$ non-green tokens out of $${gTotal}$ total.`,
        explanation: `$P(\\text{not green}) = \\frac{${yellow}}{${gTotal}} = ${notGreenAns}$.`,
        config: { placeholder: 'e.g. 3/5', solutionLatex: notGreenAns },
      },
      {
        id: `prob-d${day}-s9`,
        type: 'math_input',
        prompt: `By the fundamental counting principle, how many outfits can you make from $${shirts}$ shirts and $${pants}$ pairs of pants?`,
        hint: `Multiply the number of choices at each stage: $${shirts} \\times ${pants}$.`,
        explanation: `$${shirts} \\times ${pants} = ${shirts * pants}$ distinct outfits.`,
        config: { placeholder: 'Enter count', solutionLatex: String(shirts * pants) },
      },
      {
        id: `prob-d${day}-s10`,
        type: 'math_input',
        prompt: `A fair 6-sided die is rolled once. What is the probability of rolling a number ${dieThresh.label}?`,
        hint: `Count the favorable faces ($${dieThresh.fav}$) and divide by $6$, then simplify.`,
        explanation: `$\\frac{${dieThresh.fav}}{6} = ${dieThresh.ans}$.`,
        config: { placeholder: 'e.g. 1/3', solutionLatex: dieThresh.ans },
      },
    ];
  }

  // Tiers 2–5+
  const nComb = randInt(rng, 5, 7 + Math.min(2, scale));
  const kComb = pick(rng, [2, 3]);
  const combVal =
    kComb === 2
      ? (nComb * (nComb - 1)) / 2
      : (nComb * (nComb - 1) * (nComb - 2)) / 6;

  const winPrize = randInt(rng, 8, 16 + scale * 4);
  const evenPrize = winPrize % 2 === 0 ? winPrize : winPrize + 1;
  const expVal = evenPrize / 2 + 1;

  const mean = randInt(rng, 4, 10 + scale);
  const dev = randInt(rng, 2, 4);
  const varData = [mean - dev, mean - dev, mean + dev, mean + dev];
  const variance = dev * dev;

  const diceSides = 6;
  const indAns = formatFractionLatex(1, diceSides * 2);

  const permN = randInt(rng, 4, 6);
  const permVal = permN * (permN - 1); // P(n, 2)

  const coinsN = randInt(rng, 3, 5);
  const atLeastOneHead = formatFractionLatex(2 ** coinsN - 1, 2 ** coinsN);

  const pA = pick(rng, [2, 3, 4]); // out of 10
  const pB = pick(rng, [3, 4, 5]); // out of 10
  const pBoth = 1; // out of 10
  const unionAns = formatFractionLatex(pA + pB - pBoth, 10);

  const condBoth = randInt(rng, 2, 4); // out of 20
  const condB = condBoth + randInt(rng, 2, 6); // out of 20
  const condAns = formatFractionLatex(condBoth, condB);

  const stdDev = dev; // sqrt(variance) of varData

  const evenMedA = randInt(rng, 4, 12);
  const evenMedB = evenMedA + 2;
  const evenMedData = [evenMedA - 3, evenMedA, evenMedB, evenMedB + 4];
  const evenMedAns = (evenMedA + evenMedB) / 2;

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
    {
      id: `prob-d${day}-s5`,
      type: 'math_input',
      prompt: `How many ordered **permutations** of $2$ runners (1st and 2nd place) can be chosen from $${permN}$ runners? Compute $P(${permN}, 2)$.`,
      hint: `There are $${permN}$ choices for 1st place and $${permN - 1}$ remaining choices for 2nd place.`,
      explanation: `$P(${permN}, 2) = ${permN} \\times ${permN - 1} = ${permVal}$.`,
      config: { placeholder: 'Enter integer', solutionLatex: String(permVal) },
    },
    {
      id: `prob-d${day}-s6`,
      type: 'math_input',
      prompt: `You flip $${coinsN}$ fair coins. What is the probability of getting **at least one Head**?`,
      hint: `Use the complement: the probability of all Tails is $\\frac{1}{2^{${coinsN}}} = \\frac{1}{${2 ** coinsN}}$.`,
      explanation: `$1 - \\frac{1}{${2 ** coinsN}} = ${atLeastOneHead}$.`,
      config: { placeholder: 'e.g. 7/8', solutionLatex: atLeastOneHead },
    },
    {
      id: `prob-d${day}-s7`,
      type: 'math_input',
      prompt: `Given $P(A) = \\frac{${pA}}{10}$, $P(B) = \\frac{${pB}}{10}$, and $P(A \\cap B) = \\frac{${pBoth}}{10}$, compute $$P(A \\cup B)$$`,
      hint: `Apply inclusion-exclusion: $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$.`,
      explanation: `$\\frac{${pA} + ${pB} - ${pBoth}}{10} = \\frac{${pA + pB - pBoth}}{10} = ${unionAns}$.`,
      config: { placeholder: 'e.g. 3/5', solutionLatex: unionAns },
    },
    {
      id: `prob-d${day}-s8`,
      type: 'math_input',
      prompt: `If $P(A \\cap B) = \\frac{${condBoth}}{20}$ and $P(B) = \\frac{${condB}}{20}$, compute the conditional probability $$P(A \\mid B)$$`,
      hint: `Use $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$.`,
      explanation: `$P(A \\mid B) = \\frac{${condBoth}/20}{${condB}/20} = \\frac{${condBoth}}{${condB}} = ${condAns}$.`,
      config: { placeholder: 'e.g. 1/2', solutionLatex: condAns },
    },
    {
      id: `prob-d${day}-s9`,
      type: 'math_input',
      prompt: `Find the **population standard deviation** $\\sigma = \\sqrt{\\sigma^2}$ of the dataset $$\\{${varData.join(',\\; ')}\\}$$`,
      hint: `Take the square root of the population variance $\\sigma^2 = ${variance}$.`,
      explanation: `$\\sigma = \\sqrt{${variance}} = ${stdDev}$.`,
      config: { placeholder: 'Enter standard deviation', solutionLatex: String(stdDev) },
    },
    {
      id: `prob-d${day}-s10`,
      type: 'math_input',
      prompt: `Find the **median** of the even-sized dataset: $$\\{${evenMedData.join(',\\; ')}\\}$$`,
      hint: `For an even number of sorted values, average the two middle numbers: $\\frac{${evenMedA} + ${evenMedB}}{2}$.`,
      explanation: `Averaging $${evenMedA}$ and $${evenMedB}$ gives $${evenMedAns}$.`,
      config: { placeholder: 'Enter median', solutionLatex: String(evenMedAns) },
    },
  ];
}
