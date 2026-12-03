import test from 'node:test';
import assert from 'node:assert/strict';
import { MATH_TOPICS } from '../data/topics';
import {
  generateLessonForTopicDay,
  getDifficultyForDay,
} from './topicGenerator';
import { checkMathEquivalence } from './mathEngine';
import {
  createInitialProgress,
  getPlayerRank,
  getTopicProgress,
  recordDayCompletion,
} from './gameProgress';

test('All 11 requested math topics exist with complete Basics Briefs', () => {
  assert.equal(MATH_TOPICS.length, 11);
  for (const topic of MATH_TOPICS) {
    assert.ok(topic.title.length > 0);
    assert.ok(topic.basics.summary.length > 20);
    assert.equal(topic.basics.keyRules.length, 3);
    assert.ok(topic.basics.workedExample.problem.length > 0);
    assert.ok(topic.basics.workedExample.steps.length > 0);
    assert.ok(topic.basics.workedExample.answer.length > 0);
  }
});

test('Difficulty tier escalates monotonically day by day', () => {
  const d1 = getDifficultyForDay(1);
  const d2 = getDifficultyForDay(2);
  const d3 = getDifficultyForDay(3);
  const d4 = getDifficultyForDay(4);
  const d5 = getDifficultyForDay(5);
  const d8 = getDifficultyForDay(8);

  assert.equal(d1.tier, 1);
  assert.equal(d2.tier, 2);
  assert.equal(d3.tier, 3);
  assert.equal(d4.tier, 4);
  assert.equal(d5.tier, 5);
  assert.ok(d1.xpBonus < d2.xpBonus);
  assert.ok(d2.xpBonus < d3.xpBonus);
  assert.ok(d3.xpBonus < d4.xpBonus);
  assert.ok(d4.xpBonus < d5.xpBonus);
  assert.ok(d5.xpBonus < d8.xpBonus);
});

test('Procedural generator produces at least 10 valid, unique, solvable problems across all 11 topics and Days 1 to 10', () => {
  for (const topic of MATH_TOPICS) {
    for (let day = 1; day <= 10; day++) {
      const lesson = generateLessonForTopicDay(topic.id, day);
      assert.ok(
        lesson.steps.length >= 10,
        `${topic.id} day ${day} must have at least 10 problems (got ${lesson.steps.length})`,
      );

      const seenIds = new Set<string>();
      const seenPrompts = new Set<string>();

      for (const step of lesson.steps) {
        assert.ok(!seenIds.has(step.id), `duplicate step id ${step.id}`);
        seenIds.add(step.id);

        assert.ok(step.prompt.length > 0, `empty prompt in ${step.id}`);
        assert.ok(
          !seenPrompts.has(step.prompt),
          `duplicate prompt in ${topic.id} day ${day}: ${step.id}`,
        );
        seenPrompts.add(step.prompt);

        assert.ok(step.hint.length > 0, `empty hint in ${step.id}`);
        assert.ok(step.explanation.length > 0, `empty explanation in ${step.id}`);

        if (step.type === 'mcq') {
          assert.equal(
            step.config.options.length,
            4,
            `MCQ ${step.id} should have 4 options`,
          );
          assert.ok(
            step.config.correctIndex >= 0 &&
              step.config.correctIndex < step.config.options.length,
            `MCQ ${step.id} correctIndex out of range`,
          );
          const unique = new Set(step.config.options);
          assert.equal(unique.size, 4, `MCQ ${step.id} has duplicate options`);
        } else if (step.type === 'math_input') {
          assert.ok(
            step.config.solutionLatex.trim().length > 0,
            `math_input ${step.id} missing solution`,
          );
          assert.equal(
            checkMathEquivalence(
              step.config.solutionLatex,
              step.config.solutionLatex,
            ),
            true,
            `math_input ${step.id} solution "${step.config.solutionLatex}" failed ComputeEngine self-check`,
          );
        } else if (step.type === 'interactive_graph') {
          const dist = Math.hypot(
            step.config.initialPoint[0] - step.config.targetPoint[0],
            step.config.initialPoint[1] - step.config.targetPoint[1],
          );
          assert.ok(
            dist > step.config.tolerance,
            `interactive_graph ${step.id} starts already inside tolerance`,
          );
        }
      }
    }
  }
});

test('CMS merge fills to at least 10 problems per day and preserves >10 custom problems', () => {
  const makeCms = (idx: number) => ({
    id: `cms_${idx}`,
    topicId: 'operations' as const,
    day: 1,
    type: 'math_input' as const,
    status: 'published' as const,
    prompt: `Custom operation problem #${idx}: compute $${idx} + 1$`,
    hint: 'Add 1.',
    explanation: `Result is ${idx + 1}.`,
    visualStyle: 'none' as const,
    config: { placeholder: 'Enter value', solutionLatex: String(idx + 1) },
    authorId: 'mgr1',
    authorName: 'Manager',
    createdAtMs: 1000 + idx,
    updatedAtMs: 1000 + idx,
  });

  const threeCustom = [1, 2, 3].map(makeCms);
  const mergedTen = generateLessonForTopicDay('operations', 1, threeCustom);
  assert.equal(mergedTen.steps.length, 10);
  assert.equal(mergedTen.steps[0].id, 'cms_1');
  assert.equal(mergedTen.steps[2].id, 'cms_3');
  assert.equal(mergedTen.steps[3].id, 'ops-d1-s1');

  const twelveCustom = Array.from({ length: 12 }, (_, i) => makeCms(i + 1));
  const mergedTwelve = generateLessonForTopicDay('operations', 1, twelveCustom);
  assert.equal(mergedTwelve.steps.length, 12);
});

test('Game progress unlocks next day, tracks streak, XP, and player rank', () => {
  let state = createInitialProgress();
  assert.equal(getTopicProgress(state, 'calculus').unlockedDay, 1);
  assert.equal(getPlayerRank(state.totalXp).title, 'Novice');

  state = recordDayCompletion(state, 'calculus', 1, 100, 55);
  assert.equal(getTopicProgress(state, 'calculus').unlockedDay, 2);
  assert.equal(state.streakDays, 1);
  assert.equal(state.totalXp, 55);

  state = recordDayCompletion(state, 'calculus', 2, 80, 65);
  assert.equal(getTopicProgress(state, 'calculus').unlockedDay, 3);
  assert.equal(state.streakDays, 2);
  assert.equal(state.totalXp, 120);
  assert.equal(getPlayerRank(state.totalXp).title, 'Explorer');

  // Replaying Day 1 keeps highest accuracy and does not double-count streak
  state = recordDayCompletion(state, 'calculus', 1, 75, 55);
  assert.equal(getTopicProgress(state, 'calculus').completedDays[1].accuracy, 100);
  assert.equal(state.streakDays, 2);
});
