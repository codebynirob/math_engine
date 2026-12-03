import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildTopicDifficultyChartData,
  computeDifficultyScore,
} from './topicDifficultyChart';
import type { CmsProblem } from './problemValidation';

test('computeDifficultyScore increases monotonically from Day 1 upward', () => {
  let prev = 0;
  for (let day = 1; day <= 20; day++) {
    const score = computeDifficultyScore(day);
    assert.ok(score > prev && score <= 100, `Day ${day} score ${score} should exceed ${prev}`);
    prev = score;
  }
  assert.equal(computeDifficultyScore(1), 15);
});

test('buildTopicDifficultyChartData maps completed accuracy, current frontier, and locked days', () => {
  const summary = buildTopicDifficultyChartData(
    'calculus',
    {
      unlockedDay: 3,
      completedDays: {
        1: { accuracy: 90, xpEarned: 115, completedAt: '2026-11-25T10:00:00Z' },
        2: { accuracy: 80, xpEarned: 125, completedAt: '2026-11-26T10:00:00Z' },
      },
    },
    [],
  );

  assert.equal(summary.completedDaysCount, 2);
  assert.equal(summary.averageAccuracy, 85);
  assert.equal(summary.currentUnlockedDay, 3);
  assert.ok(summary.horizonDays >= 8);

  const day1 = summary.points[0];
  const day2 = summary.points[1];
  const day3 = summary.points[2];
  const day4 = summary.points[3];

  assert.equal(day1.status, 'completed');
  assert.equal(day1.accuracy, 90);
  assert.equal(day2.status, 'completed');
  assert.equal(day2.accuracy, 80);
  assert.equal(day3.status, 'current');
  assert.equal(day3.accuracy, null);
  assert.equal(day4.status, 'locked');
  assert.equal(day4.accuracy, null);
});

test('buildTopicDifficultyChartData counts published CMS problems and ignores drafts', () => {
  const cmsProblems: CmsProblem[] = [
    {
      id: 'pub_1',
      topicId: 'functions',
      day: 2,
      type: 'mcq',
      status: 'published',
      prompt: 'Test prompt',
      hint: 'Hint',
      explanation: 'Explanation',
      visualStyle: 'none',
      config: { options: ['$1$', '$2$'], correctIndex: 0 },
      authorId: 'mgr',
      authorName: 'Manager',
      createdAtMs: 1,
      updatedAtMs: 1,
    },
    {
      id: 'draft_1',
      topicId: 'functions',
      day: 2,
      type: 'mcq',
      status: 'draft',
      prompt: 'Draft prompt',
      hint: 'Hint',
      explanation: 'Explanation',
      visualStyle: 'none',
      config: { options: ['$1$', '$2$'], correctIndex: 0 },
      authorId: 'mgr',
      authorName: 'Manager',
      createdAtMs: 2,
      updatedAtMs: 2,
    },
  ];

  const summary = buildTopicDifficultyChartData(
    'functions',
    { unlockedDay: 1, completedDays: {} },
    cmsProblems,
  );

  assert.equal(summary.points[1].customProblemCount, 1);
  assert.equal(summary.points[0].customProblemCount, 0);
});
