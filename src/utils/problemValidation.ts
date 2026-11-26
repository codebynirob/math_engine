import type { TopicId } from '../types/curriculum';
import type {
  InteractiveGraphConfig,
  LessonStep,
  MathInputConfig,
  McqConfig,
  StepType,
} from '../types/lesson';

export type ProblemStatus = 'draft' | 'published';
export type ProblemVisualStyle = 'topic_diagram' | 'none';

export interface CmsProblemInput {
  topicId: TopicId;
  day: number;
  type: StepType;
  status: ProblemStatus;
  prompt: string;
  hint: string;
  explanation: string;
  visualStyle: ProblemVisualStyle;
  config: McqConfig | MathInputConfig | InteractiveGraphConfig;
}

export interface CmsProblem extends CmsProblemInput {
  id: string;
  authorId: string;
  authorName: string;
  createdAtMs: number;
  updatedAtMs: number;
}

// Verbatim constants synchronized with firebase-blueprint.json & firestore.rules
export const VALID_TOPIC_IDS: readonly TopicId[] = [
  'operations',
  'algebra-geometry',
  'exponentials',
  'functions',
  'trigonometry',
  'sequences-series',
  'complex-numbers',
  'limits',
  'calculus',
  'linear-algebra',
  'probability-statistics',
] as const;

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const MAX_ID_LENGTH = 128;
export const MIN_PROMPT_LENGTH = 5;
export const MAX_PROMPT_LENGTH = 1000;
export const MIN_HINT_LENGTH = 3;
export const MAX_HINT_LENGTH = 600;
export const MIN_EXPLANATION_LENGTH = 3;
export const MAX_EXPLANATION_LENGTH = 1000;
export const MAX_OPTION_LENGTH = 250;
export const MAX_PLACEHOLDER_LENGTH = 120;
export const MAX_SOLUTION_LENGTH = 200;
export const MAX_AUTHOR_NAME_LENGTH = 100;
export const MIN_DAY = 1;
export const MAX_DAY = 30;
export const MIN_COORD = -20;
export const MAX_COORD = 20;

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= MAX_ID_LENGTH &&
    ID_PATTERN.test(id)
  );
}

export function generateSafeProblemId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `prob_${Date.now()}_${rand}`;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateCmsProblemInput(input: CmsProblemInput): ValidationResult {
  const errors: string[] = [];

  if (!VALID_TOPIC_IDS.includes(input.topicId)) {
    errors.push('Select a valid math topic.');
  }

  if (!Number.isInteger(input.day) || input.day < MIN_DAY || input.day > MAX_DAY) {
    errors.push(`Day must be a whole number between ${MIN_DAY} and ${MAX_DAY}.`);
  }

  if (!['mcq', 'math_input', 'interactive_graph'].includes(input.type)) {
    errors.push('Select a valid interactive widget type.');
  }

  if (!['draft', 'published'].includes(input.status)) {
    errors.push('Status must be either draft or published.');
  }

  if (!['topic_diagram', 'none'].includes(input.visualStyle)) {
    errors.push('Visual style must be topic_diagram or none.');
  }

  const prompt = input.prompt.trim();
  if (prompt.length < MIN_PROMPT_LENGTH || prompt.length > MAX_PROMPT_LENGTH) {
    errors.push(
      `Prompt must be between ${MIN_PROMPT_LENGTH} and ${MAX_PROMPT_LENGTH} characters.`,
    );
  }

  const hint = input.hint.trim();
  if (hint.length < MIN_HINT_LENGTH || hint.length > MAX_HINT_LENGTH) {
    errors.push(
      `Hint must be between ${MIN_HINT_LENGTH} and ${MAX_HINT_LENGTH} characters.`,
    );
  }

  const explanation = input.explanation.trim();
  if (
    explanation.length < MIN_EXPLANATION_LENGTH ||
    explanation.length > MAX_EXPLANATION_LENGTH
  ) {
    errors.push(
      `Explanation must be between ${MIN_EXPLANATION_LENGTH} and ${MAX_EXPLANATION_LENGTH} characters.`,
    );
  }

  if (input.type === 'mcq') {
    const cfg = input.config as McqConfig;
    if (!Array.isArray(cfg.options) || cfg.options.length < 2 || cfg.options.length > 6) {
      errors.push('Multiple choice problems require between 2 and 6 options.');
    } else {
      cfg.options.forEach((opt, idx) => {
        if (typeof opt !== 'string' || opt.trim().length < 1 || opt.trim().length > MAX_OPTION_LENGTH) {
          errors.push(`Option ${idx + 1} must be 1–${MAX_OPTION_LENGTH} characters.`);
        }
      });
      if (
        !Number.isInteger(cfg.correctIndex) ||
        cfg.correctIndex < 0 ||
        cfg.correctIndex >= cfg.options.length
      ) {
        errors.push('Select a valid correct option.');
      }
    }
  } else if (input.type === 'math_input') {
    const cfg = input.config as MathInputConfig;
    const sol = (cfg.solutionLatex ?? '').trim();
    const ph = (cfg.placeholder ?? '').trim();
    if (sol.length < 1 || sol.length > MAX_SOLUTION_LENGTH) {
      errors.push(`Solution LaTeX must be 1–${MAX_SOLUTION_LENGTH} characters.`);
    }
    if (ph.length > MAX_PLACEHOLDER_LENGTH) {
      errors.push(`Placeholder cannot exceed ${MAX_PLACEHOLDER_LENGTH} characters.`);
    }
  } else if (input.type === 'interactive_graph') {
    const cfg = input.config as InteractiveGraphConfig;
    const coords = [
      ...(cfg.targetPoint ?? []),
      ...(cfg.initialPoint ?? []),
    ];
    if (
      coords.length !== 4 ||
      coords.some((n) => typeof n !== 'number' || !Number.isFinite(n) || n < MIN_COORD || n > MAX_COORD)
    ) {
      errors.push(`Graph coordinates must be numbers between ${MIN_COORD} and ${MAX_COORD}.`);
    }
    if (typeof cfg.tolerance !== 'number' || !Number.isFinite(cfg.tolerance) || cfg.tolerance <= 0 || cfg.tolerance > 2) {
      errors.push('Tolerance must be greater than 0 and at most 2.');
    }
    if (cfg.functionType !== 'linear' && cfg.functionType !== 'quadratic') {
      errors.push('Graph function type must be linear or quadratic.');
    }
  }

  return { valid: errors.length === 0, errors };
}

export function sanitizeCmsProblemInput(input: CmsProblemInput): CmsProblemInput {
  const prompt = input.prompt.trim().slice(0, MAX_PROMPT_LENGTH);
  const hint = input.hint.trim().slice(0, MAX_HINT_LENGTH);
  const explanation = input.explanation.trim().slice(0, MAX_EXPLANATION_LENGTH);
  const day = Math.max(MIN_DAY, Math.min(MAX_DAY, Math.round(input.day)));

  if (input.type === 'mcq') {
    const cfg = input.config as McqConfig;
    const options = cfg.options
      .slice(0, 6)
      .map((o) => String(o).trim().slice(0, MAX_OPTION_LENGTH));
    const correctIndex = Math.max(0, Math.min(options.length - 1, Math.floor(cfg.correctIndex)));
    return {
      ...input,
      day,
      prompt,
      hint,
      explanation,
      config: { options, correctIndex },
    };
  }

  if (input.type === 'math_input') {
    const cfg = input.config as MathInputConfig;
    return {
      ...input,
      day,
      prompt,
      hint,
      explanation,
      config: {
        placeholder: String(cfg.placeholder ?? '').trim().slice(0, MAX_PLACEHOLDER_LENGTH),
        solutionLatex: String(cfg.solutionLatex ?? '').trim().slice(0, MAX_SOLUTION_LENGTH),
      },
    };
  }

  const cfg = input.config as InteractiveGraphConfig;
  const clampCoord = (v: number) => Math.max(MIN_COORD, Math.min(MAX_COORD, Number(v) || 0));
  return {
    ...input,
    day,
    prompt,
    hint,
    explanation,
    config: {
      targetPoint: [clampCoord(cfg.targetPoint[0]), clampCoord(cfg.targetPoint[1])],
      initialPoint: [clampCoord(cfg.initialPoint[0]), clampCoord(cfg.initialPoint[1])],
      tolerance: Math.max(0.05, Math.min(2, Number(cfg.tolerance) || 0.35)),
      functionType: cfg.functionType === 'linear' ? 'linear' : 'quadratic',
    },
  };
}

export function cmsProblemToLessonStep(problem: CmsProblem): LessonStep {
  const base = {
    id: problem.id,
    prompt: problem.prompt,
    hint: problem.hint,
    explanation: problem.explanation,
    visualTopicId: problem.visualStyle === 'topic_diagram' ? problem.topicId : undefined,
    isCustomCms: true,
  };

  if (problem.type === 'mcq') {
    return {
      ...base,
      type: 'mcq',
      config: problem.config as McqConfig,
    };
  }
  if (problem.type === 'math_input') {
    return {
      ...base,
      type: 'math_input',
      config: problem.config as MathInputConfig,
    };
  }
  return {
    ...base,
    type: 'interactive_graph',
    config: problem.config as InteractiveGraphConfig,
  };
}
