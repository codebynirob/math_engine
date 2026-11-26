export type TopicId =
  | 'operations'
  | 'algebra-geometry'
  | 'exponentials'
  | 'functions'
  | 'trigonometry'
  | 'sequences-series'
  | 'complex-numbers'
  | 'limits'
  | 'calculus'
  | 'linear-algebra'
  | 'probability-statistics';

export type TopicCategory = 'foundations' | 'analysis' | 'discrete-linear';

export interface TopicRule {
  label: string;
  formula: string;
}

export interface TopicWorkedExample {
  problem: string;
  steps: string;
  answer: string;
}

export interface TopicBasics {
  summary: string;
  keyRules: TopicRule[];
  workedExample: TopicWorkedExample;
}

export interface TopicDefinition {
  id: TopicId;
  title: string;
  shortSubtitle: string;
  category: TopicCategory;
  basics: TopicBasics;
}

export interface DifficultyTier {
  tier: 1 | 2 | 3 | 4 | 5;
  label: string;
  description: string;
  xpBonus: number;
}

export interface CompletedDayRecord {
  accuracy: number;
  xpEarned: number;
  completedAt: string;
}

export interface TopicProgressRecord {
  unlockedDay: number;
  completedDays: Record<number, CompletedDayRecord>;
}

export interface GameProgressState {
  totalXp: number;
  streakDays: number;
  topics: Partial<Record<TopicId, TopicProgressRecord>>;
}
