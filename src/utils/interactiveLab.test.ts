import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  computeComplexVector,
  computeGraphGuidance,
  computeOperationsLab,
  computeRightTriangle,
  computeSequenceTerms,
  computeStatsSummary,
  computeUnitCircleState,
  computeVector2D,
  evaluateScratchpadExpression,
  getLabMetadataForTopic,
  validateMathSyntax,
} from './interactiveLab.ts';
import { MATH_TOPICS } from '../data/topics.ts';

describe('interactiveLab utilities', () => {
  it('validates math syntax without crashing and flags unbalanced brackets', () => {
    assert.equal(validateMathSyntax('').status, 'empty');
    assert.equal(validateMathSyntax('2x + 3').status, 'valid');
    assert.equal(validateMathSyntax('\\frac{3}{4} + \\sqrt{9}').status, 'valid');
    assert.equal(validateMathSyntax('(2 + 3').status, 'syntax_error');
    assert.equal(validateMathSyntax('\\sqrt{9').status, 'syntax_error');
  });

  it('evaluates scratchpad arithmetic and LaTeX expressions safely', () => {
    const prod = evaluateScratchpadExpression('14 * 6');
    assert.equal(prod.ok, true);
    assert.equal(prod.numeric, 84);
    assert.equal(prod.formatted, '84');

    const root = evaluateScratchpadExpression('sqrt(144) + 3^2');
    assert.equal(root.ok, true);
    assert.equal(root.numeric, 21);

    const frac = evaluateScratchpadExpression('3/4 + 1/2');
    assert.equal(frac.ok, true);
    assert.equal(frac.numeric, 1.25);

    const empty = evaluateScratchpadExpression('   ');
    assert.equal(empty.ok, false);
  });

  it('provides interactive lab metadata for every curriculum topic', () => {
    for (const topic of MATH_TOPICS) {
      const meta = getLabMetadataForTopic(topic.id);
      assert.ok(meta.title.length > 5);
      assert.ok(meta.subtitle.length > 10);
    }
  });

  it('computes operations lab, right triangle, and unit circle accurately', () => {
    assert.equal(computeOperationsLab(6, 7, '*').result, 42);
    assert.equal(computeOperationsLab(5, 0, '/').result, null);
    assert.equal(computeOperationsLab(2, 5, '^').result, 32);

    const tri = computeRightTriangle(3, 4);
    assert.equal(tri.c, 5);
    assert.equal(tri.area, 6);
    assert.equal(tri.perimeter, 12);

    const uc90 = computeUnitCircleState(90);
    assert.equal(uc90.sinVal, 1);
    assert.equal(uc90.cosVal, 0);
    assert.equal(uc90.tanLabel, 'Undefined');
    assert.equal(uc90.radiansLabel, 'π/2');

    const uc45 = computeUnitCircleState(45);
    assert.equal(uc45.radiansLabel, 'π/4');
    assert.equal(uc45.tanLabel, '1');
  });

  it('computes sequences, complex rotation, 2D vectors, stats, and graph guidance', () => {
    const seq = computeSequenceTerms('arithmetic', 2, 3, 4);
    assert.deepEqual(seq.terms, [2, 5, 8, 11]);
    assert.equal(seq.partialSum, 26);

    const geo = computeSequenceTerms('geometric', 1, 2, 4);
    assert.deepEqual(geo.terms, [1, 2, 4, 8]);
    assert.equal(geo.partialSum, 15);

    const zRot = computeComplexVector(3, 4, 1);
    assert.equal(zRot.re, -4);
    assert.equal(zRot.im, 3);
    assert.equal(zRot.modulus, 5);

    const vec = computeVector2D([2, 0], [0, 3]);
    assert.equal(vec.dot, 0);
    assert.equal(vec.isOrthogonal, true);
    assert.equal(vec.area, 6);
    assert.equal(vec.angleDeg, 90);

    const stats = computeStatsSummary([2, 4, 6, 8, 10]);
    assert.equal(stats.mean, 6);
    assert.equal(stats.median, 6);
    assert.equal(stats.variance, 8);

    const guide = computeGraphGuidance([0, 0], [2, 3], 0.35);
    assert.equal(guide.isWithinTolerance, false);
    assert.match(guide.directionHint, /right and up/i);

    const onTarget = computeGraphGuidance([2, 3], [2, 3], 0.35);
    assert.equal(onTarget.isWithinTolerance, true);
  });
});
