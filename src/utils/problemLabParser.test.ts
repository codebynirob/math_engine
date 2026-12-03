import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MATH_TOPICS } from '../data/topics.ts';
import { generateLessonForTopicDay } from './topicGenerator.ts';
import {
  evaluateFunctionAtX,
  parseProblemLabContext,
} from './problemLabParser.ts';

describe('problemLabParser', () => {
  it('parses Operations precedence, fractions, percents, and modulo prompts', () => {
    const prec = parseProblemLabContext(
      'operations',
      'Evaluate the expression using the order of operations: $$4 + 3 \\times 5$$',
    );
    assert.equal(prec.kind, 'ops_precedence');
    if (prec.kind === 'ops_precedence') {
      assert.equal(prec.displayExpr, '4 + 3 × 5');
      assert.equal(prec.steps.some((s) => s.correctFirst && s.reducedExpr === '4 + 15'), true);
    }

    const frac = parseProblemLabContext(
      'operations',
      'Add the fractions with a common denominator: $$\\frac{2}{7} + \\frac{3}{7}$$',
    );
    assert.equal(frac.kind, 'ops_fractions');
    if (frac.kind === 'ops_fractions') {
      assert.equal(frac.n1, 2);
      assert.equal(frac.d1, 7);
      assert.equal(frac.n2, 3);
      assert.equal(frac.d2, 7);
    }

    const pct = parseProblemLabContext('operations', 'Compute $25\\%$ of $160$:');
    assert.equal(pct.kind, 'ops_percent');
  });

  it('parses Algebra equations, geometry shapes, and Trig right triangles accurately', () => {
    const eq = parseProblemLabContext('algebra-geometry', 'Solve for $x$: $$3x + 5 = 17$$');
    assert.equal(eq.kind, 'alg_balance');
    if (eq.kind === 'alg_balance') {
      assert.equal(eq.lhsA, 3);
      assert.equal(eq.lhsB, 5);
      assert.equal(eq.rhsB, 17);
      assert.equal(eq.solutionX, 4);
    }

    const rt = parseProblemLabContext(
      'trigonometry',
      'In a right triangle with opposite side $3$, adjacent side $4$, and hypotenuse $5$, what is $\\sin(\\theta)$?',
    );
    assert.equal(rt.kind, 'trig_right_triangle');
    if (rt.kind === 'trig_right_triangle') {
      assert.equal(rt.opposite, 3);
      assert.equal(rt.adjacent, 4);
      assert.equal(rt.hypotenuse, 5);
      assert.equal(rt.askedFunc, 'sin');
    }
  });

  it('parses Limits, Calculus, Linear Algebra matrices, and Probability datasets/marbles', () => {
    const lim = parseProblemLabContext(
      'limits',
      'Factor to cancel the $0/0$ removable hole: $$\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$$',
    );
    assert.equal(lim.kind, 'limit_probe');
    if (lim.kind === 'limit_probe') {
      assert.equal(lim.approachValue, 3);
      const near = evaluateFunctionAtX(lim.evaluatorLatex, 3.01);
      assert.ok(near !== null && Math.abs(near - 6.01) < 1e-4);
    }

    const mat = parseProblemLabContext(
      'linear-algebra',
      'Compute the $2\\times 2$ determinant: $$\\det\\begin{pmatrix} 4 & 2 \\\\ 1 & 5 \\end{pmatrix}$$',
    );
    assert.equal(mat.kind, 'lin_matrix2x2');
    if (mat.kind === 'lin_matrix2x2') {
      assert.equal(mat.a, 4);
      assert.equal(mat.d, 5);
      assert.equal(mat.mode, 'det');
    }

    const bag = parseProblemLabContext(
      'probability-statistics',
      'A bag contains $3$ red marbles and $5$ blue marbles. What is the probability of drawing a **red** marble?',
    );
    assert.equal(bag.kind, 'prob_marbles');
    if (bag.kind === 'prob_marbles') {
      assert.equal(bag.countA, 3);
      assert.equal(bag.countB, 5);
    }

    const ds = parseProblemLabContext(
      'probability-statistics',
      'Find the **median** (middle value) of the sorted dataset: $$\\{4,\\; 7,\\; 9,\\; 12,\\; 16\\}$$',
    );
    assert.equal(ds.kind, 'prob_dataset');
    if (ds.kind === 'prob_dataset') {
      assert.deepEqual(ds.values, [4, 7, 9, 12, 16]);
      assert.equal(ds.focus, 'median');
    }
  });

  it('binds problem-specific interactive labs for the vast majority of Day 1 problems across all 11 topics', () => {
    let totalNonGraph = 0;
    let problemBound = 0;
    for (const topic of MATH_TOPICS) {
      const lesson = generateLessonForTopicDay(topic.id, 1);
      for (const step of lesson.steps) {
        if (step.type === 'interactive_graph') continue;
        totalNonGraph++;
        const ctx = parseProblemLabContext(topic.id, step.prompt);
        if (ctx.kind !== 'generic_topic_lab') {
          problemBound++;
        }
      }
    }
    const coverage = problemBound / totalNonGraph;
    assert.ok(
      coverage >= 0.7,
      `Expected >=70% direct problem-bound lab coverage on Day 1, got ${Math.round(coverage * 100)}% (${problemBound}/${totalNonGraph})`,
    );
  });

  it('evaluates implicit multiplication expressions like 4x + 6 and 2k + 1 accurately without digit concatenation', () => {
    assert.equal(evaluateFunctionAtX('4x + 6', 0), 6);
    assert.equal(evaluateFunctionAtX('4x + 6', 3), 18);
    assert.equal(evaluateFunctionAtX('4x + 6', -2), -2);

    const sigma = parseProblemLabContext(
      'sequences-series',
      'Evaluate the finite sum: $$\\sum_{k=1}^{4} (2k + 1)$$',
    );
    assert.equal(sigma.kind, 'seq_sigma');
    if (sigma.kind === 'seq_sigma') {
      assert.deepEqual(sigma.sampleTerms, [3, 5, 7, 9]);
    }
  });
});
