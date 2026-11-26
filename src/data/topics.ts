import type { TopicDefinition } from '../types/curriculum';

export const MATH_TOPICS: TopicDefinition[] = [
  {
    id: 'operations',
    title: 'Operations',
    shortSubtitle: 'Order of operations, fractions, negative numbers, and modular arithmetic.',
    category: 'foundations',
    basics: {
      summary:
        'Arithmetic operations follow a universal precedence hierarchy so every expression has exactly one value. Start inside parentheses, evaluate exponents, then multiply/divide left to right, and finally add/subtract.',
      keyRules: [
        { label: 'Precedence', formula: '$(\\;) \\to a^b \\to \\times,\\div \\to +,-$' },
        { label: 'Fraction sum', formula: '$\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}$' },
        { label: 'Distributive law', formula: '$a(b + c) = ab + ac$' },
      ],
      workedExample: {
        problem: 'Evaluate $4 + 3 \\times (6 - 2)^2$.',
        steps: 'Parentheses first: $6 - 2 = 4$. Exponent next: $4^2 = 16$. Multiply: $3 \\times 16 = 48$. Add: $4 + 48$.',
        answer: '$52$',
      },
    },
  },
  {
    id: 'algebra-geometry',
    title: 'Algebra & Basic Geometry',
    shortSubtitle: 'Solving equations, factoring, lines, angles, area, and the Pythagorean theorem.',
    category: 'foundations',
    basics: {
      summary:
        'Algebra isolates unknown values by applying identical inverse operations to both sides of an equation. Basic geometry connects those algebraic tools to lengths, angles, and shapes in the plane.',
      keyRules: [
        { label: 'Linear equation', formula: '$ax + b = c \\implies x = \\frac{c - b}{a}$' },
        { label: 'Triangle angles', formula: '$\\alpha + \\beta + \\gamma = 180^\\circ$' },
        { label: 'Pythagorean theorem', formula: '$a^2 + b^2 = c^2$' },
      ],
      workedExample: {
        problem: 'A right triangle has legs $6$ and $8$. Find its hypotenuse $c$.',
        steps: 'Substitute into $a^2 + b^2 = c^2$: $6^2 + 8^2 = 36 + 64 = 100$. Take the positive square root.',
        answer: '$c = 10$',
      },
    },
  },
  {
    id: 'exponentials',
    title: 'Exponentials',
    shortSubtitle: 'Exponent laws, fractional powers, exponential growth, and logarithms.',
    category: 'foundations',
    basics: {
      summary:
        'Exponents encode repeated multiplication and power rapid growth or decay processes. Logarithms are their exact inverses, answering the question: to what power must we raise the base?',
      keyRules: [
        { label: 'Product & quotient', formula: '$a^m \\cdot a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}$' },
        { label: 'Power & negative', formula: '$(a^m)^n = a^{mn}, \\quad a^{-n} = \\frac{1}{a^n}$' },
        { label: 'Logarithm inverse', formula: '$b^y = x \\iff \\log_b(x) = y$' },
      ],
      workedExample: {
        problem: 'Solve $2^{x + 1} = 16$.',
        steps: 'Rewrite $16$ with base $2$: $16 = 2^4$. Since bases match, equate exponents: $x + 1 = 4$.',
        answer: '$x = 3$',
      },
    },
  },
  {
    id: 'functions',
    title: 'Functions',
    shortSubtitle: 'Domain, parabolas, vertex shifts, compositions, and inverse mappings.',
    category: 'foundations',
    basics: {
      summary:
        'A function maps every valid input $x$ in its domain to exactly one output $f(x)$. Shifting inputs and outputs transforms graphs predictably—especially parabolas in vertex form.',
      keyRules: [
        { label: 'Vertex form', formula: '$y = (x - h)^2 + k \\text{ has vertex } (h, k)$' },
        { label: 'Composition', formula: '$(f \\circ g)(x) = f(g(x))$' },
        { label: 'Inverse relation', formula: '$f(f^{-1}(x)) = x$' },
      ],
      workedExample: {
        problem: 'Find the vertex and roots of $y = (x - 2)^2 - 1$.',
        steps: 'Match to $(x - h)^2 + k$ to get vertex $(2, -1)$. Set $(x - 2)^2 = 1 \\implies x - 2 = \\pm 1$.',
        answer: 'Vertex $(2, -1)$, roots $x = 1, 3$',
      },
    },
  },
  {
    id: 'trigonometry',
    title: 'Trigonometry',
    shortSubtitle: 'Right-triangle ratios, radians, the unit circle, identities, and wave periods.',
    category: 'analysis',
    basics: {
      summary:
        'Trigonometry links angles to ratios of sides in right triangles and coordinates $(\\cos\\theta, \\sin\\theta)$ on the unit circle. Measuring angles in radians connects rotation directly to arc length.',
      keyRules: [
        { label: 'Right triangle', formula: '$\\sin\\theta = \\frac{\\text{opp}}{\\text{hyp}}, \\; \\cos\\theta = \\frac{\\text{adj}}{\\text{hyp}}, \\; \\tan\\theta = \\frac{\\text{opp}}{\\text{adj}}$' },
        { label: 'Radians', formula: '$180^\\circ = \\pi\\text{ rad}$' },
        { label: 'Pythagorean identity', formula: '$\\sin^2\\theta + \\cos^2\\theta = 1$' },
      ],
      workedExample: {
        problem: 'Convert $60^\\circ$ to radians and evaluate $\\cos(60^\\circ)$.',
        steps: 'Multiply by $\\frac{\\pi}{180^\\circ}$ to get $\\frac{\\pi}{3}$. On the unit circle, the $x$-coordinate at $\\frac{\\pi}{3}$ is $\\frac{1}{2}$.',
        answer: '$\\frac{\\pi}{3}$ and $\\frac{1}{2}$',
      },
    },
  },
  {
    id: 'sequences-series',
    title: 'Sequences & Series',
    shortSubtitle: 'Arithmetic & geometric progressions, sigma notation, partial sums, and convergence.',
    category: 'analysis',
    basics: {
      summary:
        'A sequence is an ordered list of numbers governed by a pattern; a series is the sum of its terms. Arithmetic progressions add a constant step $d$, while geometric progressions multiply by a constant ratio $r$.',
      keyRules: [
        { label: 'Arithmetic term', formula: '$a_n = a_1 + (n - 1)d$' },
        { label: 'Geometric term', formula: '$a_n = a_1 \\cdot r^{n - 1}$' },
        { label: 'Infinite geometric sum', formula: '$S_\\infty = \\frac{a_1}{1 - r} \\text{ for } |r| < 1$' },
      ],
      workedExample: {
        problem: 'Find the sum of the infinite series $4 + 2 + 1 + \\frac{1}{2} + \\cdots$',
        steps: 'First term $a_1 = 4$ and common ratio $r = \\frac{1}{2}$. Since $|r| < 1$, compute $S_\\infty = \\frac{4}{1 - 1/2}$.',
        answer: '$8$',
      },
    },
  },
  {
    id: 'complex-numbers',
    title: 'Complex Numbers',
    shortSubtitle: 'Imaginary unit i, complex arithmetic, conjugates, modulus, and the Argand plane.',
    category: 'discrete-linear',
    basics: {
      summary:
        'Complex numbers extend the real number line into a 2D plane by introducing $i = \\sqrt{-1}$ with $i^2 = -1$. Every complex number $z = a + bi$ has a real part $a$, imaginary part $b$, and distance $|z|$ from the origin.',
      keyRules: [
        { label: 'Imaginary unit', formula: '$i^2 = -1, \\quad i^4 = 1$' },
        { label: 'Conjugate product', formula: '$(a + bi)(a - bi) = a^2 + b^2$' },
        { label: 'Modulus', formula: '$|a + bi| = \\sqrt{a^2 + b^2}$' },
      ],
      workedExample: {
        problem: 'Compute the modulus of $z = 3 + 4i$.',
        steps: 'Use $|a + bi| = \\sqrt{a^2 + b^2}$ with $a = 3, b = 4$: $\\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = \\sqrt{25}$.',
        answer: '$5$',
      },
    },
  },
  {
    id: 'limits',
    title: 'Limits',
    shortSubtitle: 'Direct substitution, indeterminate 0/0 factoring, trig limits, and infinity behavior.',
    category: 'analysis',
    basics: {
      summary:
        'A limit describes the value a function approaches as its input gets arbitrarily close to a target point $c$—even if the function has a hole right at $c$. Algebraically canceling common factors resolves $0/0$ forms.',
      keyRules: [
        { label: 'Direct substitution', formula: '$\\lim_{x \\to c} p(x) = p(c) \\text{ (polynomials)}$' },
        { label: 'Removable hole', formula: '$\\lim_{x \\to a} \\frac{x^2 - a^2}{x - a} = 2a$' },
        { label: 'Key trig limit', formula: '$\\lim_{x \\to 0} \\frac{\\sin(kx)}{x} = k$' },
      ],
      workedExample: {
        problem: 'Evaluate $\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$.',
        steps: 'Factor the numerator: $\\frac{(x - 3)(x + 3)}{x - 3} = x + 3$ for $x \\ne 3$. Now substitute $x = 3$.',
        answer: '$6$',
      },
    },
  },
  {
    id: 'calculus',
    title: 'Calculus',
    shortSubtitle: 'Derivatives, tangent slopes, chain rule, critical points, and definite integrals.',
    category: 'analysis',
    basics: {
      summary:
        'Calculus studies continuous change through two inverse tools: the derivative measures instantaneous rate of change (slope of the tangent line), while the integral accumulates area under a curve.',
      keyRules: [
        { label: 'Power rule', formula: '$\\frac{d}{dx}(x^n) = n x^{n - 1}$' },
        { label: 'Chain rule', formula: '$\\frac{d}{dx} f(g(x)) = f\'(g(x)) \\cdot g\'(x)$' },
        { label: 'Fundamental theorem', formula: '$\\int_a^b f\'(x)\\,dx = f(b) - f(a)$' },
      ],
      workedExample: {
        problem: 'Find the derivative of $f(x) = x^3 - 4x$ at $x = 2$.',
        steps: 'Differentiate term by term: $f\'(x) = 3x^2 - 4$. Plug in $x = 2$: $3(2)^2 - 4 = 12 - 4$.',
        answer: '$8$',
      },
    },
  },
  {
    id: 'linear-algebra',
    title: 'Linear Algebra',
    shortSubtitle: 'Vectors, dot products, matrix multiplication, 2×2 determinants, and eigenvalues.',
    category: 'discrete-linear',
    basics: {
      summary:
        'Linear algebra models space and transformations using vectors and matrices. Dot products measure alignment and perpendicularity, while determinants quantify how a matrix scales area.',
      keyRules: [
        { label: 'Dot product', formula: '$\\langle u_1, u_2 \\rangle \\cdot \\langle v_1, v_2 \\rangle = u_1 v_1 + u_2 v_2$' },
        { label: '2×2 determinant', formula: '$\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc$' },
        { label: 'Eigenvalue equation', formula: '$A\\vec{v} = \\lambda\\vec{v}$' },
      ],
      workedExample: {
        problem: 'Find the determinant of $A = \\begin{pmatrix} 3 & 2 \\\\ 1 & 4 \\end{pmatrix}$.',
        steps: 'Compute the main diagonal minus the off-diagonal: $3(4) - 2(1) = 12 - 2$.',
        answer: '$10$',
      },
    },
  },
  {
    id: 'probability-statistics',
    title: 'Probability & Statistics',
    shortSubtitle: 'Likelihood, combinatorics, conditional probability, mean, variance, and expected value.',
    category: 'discrete-linear',
    basics: {
      summary:
        'Probability quantifies uncertainty over equally likely or weighted outcomes, while statistics summarizes real datasets through center (mean, median) and spread (variance).',
      keyRules: [
        { label: 'Complement & independence', formula: '$P(A^c) = 1 - P(A), \\quad P(A \\cap B) = P(A)P(B)$' },
        { label: 'Combinations', formula: '$\\binom{n}{k} = \\frac{n!}{k!(n - k)!}$' },
        { label: 'Expected value', formula: '$E[X] = \\sum x_i P(x_i)$' },
      ],
      workedExample: {
        problem: 'Two fair coins are flipped. What is the probability of getting at least one Head?',
        steps: 'Use the complement: only $TT$ has zero heads, with probability $\\frac{1}{4}$. Subtract from $1$: $1 - \\frac{1}{4}$.',
        answer: '$\\frac{3}{4}$',
      },
    },
  },
];

export function getTopicById(id: string): TopicDefinition | undefined {
  return MATH_TOPICS.find((t) => t.id === id);
}
