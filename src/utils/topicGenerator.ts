import type { TopicId } from '../types/curriculum';
import type { LessonData, LessonStep } from '../types/lesson';
import { getTopicById } from '../data/topics';
import { cmsProblemToLessonStep, type CmsProblem } from './problemValidation';
import {
  MIN_PROBLEMS_PER_DAY,
  createSeededRng,
  getDifficultyForDay,
} from './generatorHelpers';
import {
  generateAlgebraGeometrySteps,
  generateExponentialsSteps,
  generateFunctionsSteps,
  generateOperationsSteps,
} from './generators/foundationsGenerators';
import {
  generateCalculusSteps,
  generateLimitsSteps,
  generateSequencesSeriesSteps,
  generateTrigonometrySteps,
} from './generators/analysisGenerators';
import {
  generateComplexNumbersSteps,
  generateLinearAlgebraSteps,
  generateProbabilityStatsSteps,
} from './generators/discreteLinearGenerators';

export { MIN_PROBLEMS_PER_DAY, getDifficultyForDay };

/**
 * Procedural Day-by-Day Lesson Generator Algorithm + Live CMS Merge:
 * Takes any of the 11 topics, a 1-indexed Day number, and optional published
 * Manager-authored problems from Firestore. Manager problems for that topic & day
 * are prioritized first, and procedural steps fill out the lesson to at least
 * MIN_PROBLEMS_PER_DAY (10) problems per day.
 */
export function generateLessonForTopicDay(
  topicId: TopicId,
  day: number,
  publishedCmsProblems: CmsProblem[] = [],
): LessonData {
  const safeDay = Math.max(1, Math.floor(day));
  const topic = getTopicById(topicId);
  const tier = getDifficultyForDay(safeDay);
  const rng = createSeededRng(`${topicId}::day-${safeDay}`);

  let generatedSteps: LessonStep[];
  switch (topicId) {
    case 'operations':
      generatedSteps = generateOperationsSteps(safeDay, rng);
      break;
    case 'algebra-geometry':
      generatedSteps = generateAlgebraGeometrySteps(safeDay, rng);
      break;
    case 'exponentials':
      generatedSteps = generateExponentialsSteps(safeDay, rng);
      break;
    case 'functions':
      generatedSteps = generateFunctionsSteps(safeDay, rng);
      break;
    case 'trigonometry':
      generatedSteps = generateTrigonometrySteps(safeDay, rng);
      break;
    case 'sequences-series':
      generatedSteps = generateSequencesSeriesSteps(safeDay, rng);
      break;
    case 'complex-numbers':
      generatedSteps = generateComplexNumbersSteps(safeDay, rng);
      break;
    case 'limits':
      generatedSteps = generateLimitsSteps(safeDay, rng);
      break;
    case 'calculus':
      generatedSteps = generateCalculusSteps(safeDay, rng);
      break;
    case 'linear-algebra':
      generatedSteps = generateLinearAlgebraSteps(safeDay, rng);
      break;
    case 'probability-statistics':
      generatedSteps = generateProbabilityStatsSteps(safeDay, rng);
      break;
  }

  const customSteps = publishedCmsProblems
    .filter(
      (p) =>
        p.status === 'published' && p.topicId === topicId && p.day === safeDay,
    )
    .map(cmsProblemToLessonStep);

  const steps: LessonStep[] =
    customSteps.length >= MIN_PROBLEMS_PER_DAY
      ? customSteps
      : [
          ...customSteps,
          ...generatedSteps.slice(
            0,
            Math.max(0, MIN_PROBLEMS_PER_DAY - customSteps.length),
          ),
        ];

  return {
    id: `${topicId}-day-${safeDay}`,
    title: `${topic?.title ?? topicId} · Day ${safeDay}: ${tier.label}`,
    steps,
  };
}
