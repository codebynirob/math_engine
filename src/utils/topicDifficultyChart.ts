import type { TopicId, TopicProgressRecord } from '../types/curriculum';
import { XP_PER_STEP } from './lessonState';
import {
  MIN_PROBLEMS_PER_DAY,
  getDifficultyForDay,
} from './generatorHelpers';
import type { CmsProblem } from './problemValidation';

export type ChartDayStatus = 'completed' | 'current' | 'locked';

export interface TopicDifficultyDatum {
  day: number;
  tier: number;
  tierLabel: string;
  /** Monotonic 0–100 difficulty score aligned with the day's tier & escalation */
  difficultyScore: number;
  /** Number of problems in that day's lesson (CMS + generated) */
  problemCount: number;
  /** Number of published CMS problems authored for this day */
  customProblemCount: number;
  /** Maximum XP achievable on this day */
  maxXp: number;
  /** Learner status on this day */
  status: ChartDayStatus;
  /** Learner's best accuracy (0–100) if completed, otherwise null */
  accuracy: number | null;
  /** XP earned by the learner if completed, otherwise 0 */
  xpEarned: number;
}

export interface TopicDifficultySummary {
  points: TopicDifficultyDatum[];
  completedDaysCount: number;
  averageAccuracy: number | null;
  currentUnlockedDay: number;
  currentDifficultyScore: number;
  horizonDays: number;
}

/**
 * Computes a monotonically increasing 0–100 difficulty curve score per day.
 * Day 1 starts gently at 15, ramps steeply through Fluency/Intermediate/Advanced,
 * and climbs steadily through Mastery tiers indefinitely.
 */
export function computeDifficultyScore(day: number): number {
  const safeDay = Math.max(1, Math.floor(day));
  const raw = 100 * (1 - 0.85 * Math.pow(0.86, safeDay - 1));
  return Math.min(100, Math.round(raw));
}

/**
 * Builds the chart dataset comparing the topic's escalating day-by-day difficulty
 * curve against the learner's recorded accuracy, completion status, and XP progress.
 */
export function buildTopicDifficultyChartData(
  topicId: TopicId,
  topicProgress: TopicProgressRecord,
  publishedProblems: CmsProblem[] = [],
  minHorizonDays = 8,
): TopicDifficultySummary {
  const customCountByDay: Record<number, number> = {};
  let maxCmsDay = 0;

  for (const problem of publishedProblems) {
    if (problem.status === 'published' && problem.topicId === topicId) {
      customCountByDay[problem.day] = (customCountByDay[problem.day] ?? 0) + 1;
      if (problem.day > maxCmsDay) {
        maxCmsDay = problem.day;
      }
    }
  }

  const currentUnlockedDay = Math.max(1, topicProgress.unlockedDay);
  const horizonDays = Math.max(
    minHorizonDays,
    currentUnlockedDay + 3,
    Math.min(15, maxCmsDay),
  );

  const points: TopicDifficultyDatum[] = [];
  let completedDaysCount = 0;
  let accuracySum = 0;

  for (let day = 1; day <= horizonDays; day++) {
    const tierInfo = getDifficultyForDay(day);
    const customProblemCount = customCountByDay[day] ?? 0;
    const problemCount = Math.max(MIN_PROBLEMS_PER_DAY, customProblemCount);
    const maxXp = problemCount * XP_PER_STEP + tierInfo.xpBonus;
    const completedRecord = topicProgress.completedDays[day];

    let status: ChartDayStatus = 'locked';
    if (completedRecord) {
      status = 'completed';
      completedDaysCount++;
      accuracySum += completedRecord.accuracy;
    } else if (day <= currentUnlockedDay) {
      status = 'current';
    }

    points.push({
      day,
      tier: tierInfo.tier,
      tierLabel: tierInfo.label,
      difficultyScore: computeDifficultyScore(day),
      problemCount,
      customProblemCount,
      maxXp,
      status,
      accuracy: completedRecord ? completedRecord.accuracy : null,
      xpEarned: completedRecord ? completedRecord.xpEarned : 0,
    });
  }

  return {
    points,
    completedDaysCount,
    averageAccuracy:
      completedDaysCount > 0 ? Math.round(accuracySum / completedDaysCount) : null,
    currentUnlockedDay,
    currentDifficultyScore: computeDifficultyScore(currentUnlockedDay),
    horizonDays,
  };
}
