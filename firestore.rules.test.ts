import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  isValidFirestoreId,
  sanitizeCmsProblemInput,
  validateCmsProblemInput,
  type CmsProblem,
  type CmsProblemInput,
} from './src/utils/problemValidation';
import {
  MIN_PROBLEMS_PER_DAY,
  generateLessonForTopicDay,
} from './src/utils/topicGenerator';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

function validSampleMcq(): CmsProblemInput {
  return {
    topicId: 'calculus',
    day: 2,
    type: 'mcq',
    status: 'published',
    prompt: 'What is the derivative of $f(x) = x^3$?',
    hint: 'Apply the power rule.',
    explanation: 'Multiply by $3$ and reduce the exponent to $2$: $3x^2$.',
    visualStyle: 'topic_diagram',
    config: {
      options: ['$3x^2$', '$x^2$', '$3x^3$', '$2x^3$'],
      correctIndex: 0,
    },
  };
}

test('Hardened firestore.rules contains all Eight Pillars invariants for Dirty Dozen payloads', () => {
  // Default-deny global catch-all
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
  // Verified email enforcement on admin & writes
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /nirobsaha\.web@gmail\.com/);
  // Strict key allowlist (Shadow Field Guard)
  assert.match(rulesContent, /data\.keys\(\)\.hasAll\(/);
  assert.match(rulesContent, /data\.keys\(\)\.hasOnly\(/);
  assert.match(rulesContent, /affectedKeys\(\)\.hasOnly\(/);
  // Path ID hardening & total array guarding across all 6 MCQ slots
  assert.match(rulesContent, /isValidId\(problemId\)/);
  assert.match(rulesContent, /isValidOptionText\(cfg\.options\[5\]\)/);
  // Server timestamp enforcement & author/createdAt immutability
  assert.match(rulesContent, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rulesContent, /incoming\(\)\.authorId == existing\(\)\.authorId/);
  // Secure list query (no blanket isSignedIn list, zero DB lookups in allow list)
  assert.match(rulesContent, /allow list: if existing\(\)\.status == 'published'/);
  assert.match(rulesContent, /match \/learnerProgress\/\{userId\}[\s\S]*allow list: if false;/);
});

test('Client blueprint validation rejects Dirty Dozen adversarial payloads', () => {
  // Valid baseline passes
  assert.equal(validateCmsProblemInput(validSampleMcq()).valid, true);

  // Oversized prompt (> 1000 chars) rejected
  const longPrompt = validSampleMcq();
  longPrompt.prompt = 'a'.repeat(1001);
  assert.equal(validateCmsProblemInput(longPrompt).valid, false);

  // Invalid topic rejected
  const badTopic = { ...validSampleMcq(), topicId: 'quantum-magic' as never };
  assert.equal(validateCmsProblemInput(badTopic).valid, false);

  // Day out of bounds (0 or 31) rejected
  assert.equal(validateCmsProblemInput({ ...validSampleMcq(), day: 0 }).valid, false);
  assert.equal(validateCmsProblemInput({ ...validSampleMcq(), day: 31 }).valid, false);

  // MCQ value poisoning (correctIndex out of bounds or empty option) rejected
  const badMcq = validSampleMcq();
  badMcq.config = { options: ['$1$', ''], correctIndex: 5 };
  assert.equal(validateCmsProblemInput(badMcq).valid, false);

  // Poisoned Firestore document ID rejected
  assert.equal(isValidFirestoreId('prob_1700000_ab12'), true);
  assert.equal(isValidFirestoreId('bad..id$with%spaces'), false);
  assert.equal(isValidFirestoreId('a'.repeat(129)), false);

  // Out-of-bounds graph coordinates rejected
  const badGraph: CmsProblemInput = {
    topicId: 'functions',
    day: 1,
    type: 'interactive_graph',
    status: 'published',
    prompt: 'Drag the vertex to target point.',
    hint: 'Check vertex form.',
    explanation: 'Vertex is at (2, -1).',
    visualStyle: 'none',
    config: {
      targetPoint: [999, -1],
      initialPoint: [0, 0],
      tolerance: 0.35,
      functionType: 'quadratic',
    },
  };
  assert.equal(validateCmsProblemInput(badGraph).valid, false);

  // Sanitization enforces volumetric boundaries cleanly
  const sanitized = sanitizeCmsProblemInput(longPrompt);
  assert.equal(sanitized.prompt.length, 1000);
});

test('Published Manager CMS problems merge cleanly into Learner daily lessons while drafts stay excluded', () => {
  const publishedProb: CmsProblem = {
    ...validSampleMcq(),
    id: 'prob_live_1',
    topicId: 'calculus',
    day: 1,
    status: 'published',
    authorId: 'mgr_1',
    authorName: 'Manager',
    createdAtMs: 1000,
    updatedAtMs: 1000,
  };
  const draftProb: CmsProblem = {
    ...validSampleMcq(),
    id: 'prob_draft_1',
    topicId: 'calculus',
    day: 1,
    status: 'draft',
    authorId: 'mgr_1',
    authorName: 'Manager',
    createdAtMs: 2000,
    updatedAtMs: 2000,
  };

  const lesson = generateLessonForTopicDay('calculus', 1, [publishedProb, draftProb]);
  assert.equal(lesson.steps.length, MIN_PROBLEMS_PER_DAY);
  assert.equal(lesson.steps[0].id, 'prob_live_1');
  assert.equal(lesson.steps[0].isCustomCms, true);
  assert.equal(lesson.steps[0].visualTopicId, 'calculus');
  // Draft must never appear in learner lesson
  assert.equal(lesson.steps.some((s) => s.id === 'prob_draft_1'), false);
});
