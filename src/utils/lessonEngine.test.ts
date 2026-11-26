import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkMathEquivalence,
  checkPointWithinTolerance,
  evaluateGraphFunction,
  formatEquationLatex,
} from './mathEngine';
import { parseLatexSegments } from './latexParser';
import {
  calculateAccuracyPercentage,
  calculateTotalXp,
  insertMathToken,
} from './lessonState';
import { masteringParabolasLesson } from '../data/sampleLesson';

test('ComputeEngine symbolic equivalence accepts algebraically equal expressions', () => {
  assert.equal(checkMathEquivalence('2x+2', '2(x+1)'), true);
  assert.equal(checkMathEquivalence('2(x + 1)', '2x + 2'), true);
  assert.equal(checkMathEquivalence('3', '3'), true);
  assert.equal(checkMathEquivalence('2 + \\sqrt{1}', '3'), true);
  assert.equal(checkMathEquivalence('\\frac{6}{2}', '3'), true);
  assert.equal(checkMathEquivalence('6/2', '3'), true);
  assert.equal(checkMathEquivalence('(x-1)(x-3)', 'x^2 - 4x + 3'), true);
});

test('ComputeEngine rejects non-equivalent and empty inputs', () => {
  assert.equal(checkMathEquivalence('2x+3', '2(x+1)'), false);
  assert.equal(checkMathEquivalence('1', '3'), false);
  assert.equal(checkMathEquivalence('', '3'), false);
  assert.equal(checkMathEquivalence('   ', '3'), false);
});

test('Point tolerance check uses Euclidean distance accurately', () => {
  assert.equal(checkPointWithinTolerance([2, -1], [2, -1], 0.35), true);
  assert.equal(checkPointWithinTolerance([2.2, -1.2], [2, -1], 0.35), true);
  assert.equal(checkPointWithinTolerance([2.5, -1], [2, -1], 0.35), false);
  assert.equal(checkPointWithinTolerance([-1, 2], [2, -1], 0.35), false);
});

test('Graph curve evaluation and equation formatting for quadratic and linear types', () => {
  assert.equal(evaluateGraphFunction('quadratic', [2, -1], 2), -1);
  assert.equal(evaluateGraphFunction('quadratic', [2, -1], 3), 0);
  assert.equal(evaluateGraphFunction('quadratic', [2, -1], 1), 0);
  assert.equal(evaluateGraphFunction('linear', [2, 5], 4), 7);

  assert.equal(formatEquationLatex('quadratic', [2, -1]), 'y = (x - 2)^2 - 1');
  assert.equal(formatEquationLatex('quadratic', [2, -1.25]), 'y = (x - 2)^2 - 1.25');
  assert.equal(formatEquationLatex('quadratic', [-1, 2]), 'y = (x + 1)^2 + 2');
  assert.equal(formatEquationLatex('quadratic', [0, 0]), 'y = x^2');
  assert.equal(formatEquationLatex('linear', [1, 3]), 'y = x + 2');
});

test('LaTeX parser splits inline and block delimiters cleanly', () => {
  const segments = parseLatexSegments(
    'Given $y = x^2$, consider $$y = (x - 2)^2 - 1$$ for $x = 3$.',
  );
  assert.deepEqual(segments, [
    { type: 'text', content: 'Given ' },
    { type: 'inline', content: 'y = x^2' },
    { type: 'text', content: ', consider ' },
    { type: 'block', content: 'y = (x - 2)^2 - 1' },
    { type: 'text', content: ' for ' },
    { type: 'inline', content: 'x = 3' },
    { type: 'text', content: '.' },
  ]);
});

test('XP, accuracy, and quick-insert math token utilities', () => {
  assert.equal(calculateTotalXp(0), 0);
  assert.equal(calculateTotalXp(4), 40);
  assert.equal(calculateAccuracyPercentage(4, 4), 100);
  assert.equal(calculateAccuracyPercentage(4, 5), 80);
  assert.equal(calculateAccuracyPercentage(0, 0), 100);

  const sqrtInsert = insertMathToken('2 + ', 4, 4, '\\sqrt{}');
  assert.equal(sqrtInsert.value, '2 + \\sqrt{}');
  assert.equal(sqrtInsert.cursorPos, 10); // right inside braces

  const piInsert = insertMathToken('2*', 2, 2, '\\pi');
  assert.equal(piInsert.value, '2*\\pi');
  assert.equal(piInsert.cursorPos, 5);
});

test('Sample lesson schema has 4 valid steps covering all 3 widget types', () => {
  assert.equal(masteringParabolasLesson.title, 'Mastering Parabolas');
  assert.equal(masteringParabolasLesson.steps.length, 4);
  assert.deepEqual(
    masteringParabolasLesson.steps.map((s) => s.type),
    ['mcq', 'interactive_graph', 'math_input', 'mcq'],
  );
});
