import type { TopicId } from './curriculum';

export type StepType = 'mcq' | 'math_input' | 'interactive_graph';

export interface McqConfig {
  options: string[];
  correctIndex: number;
}

export interface MathInputConfig {
  placeholder: string;
  solutionLatex: string;
}

export interface InteractiveGraphConfig {
  targetPoint: [number, number];
  initialPoint: [number, number];
  tolerance: number;
  functionType: 'linear' | 'quadratic';
}

export interface BaseLessonStep {
  id: string;
  prompt: string;
  hint: string;
  explanation: string;
  visualTopicId?: TopicId;
  isCustomCms?: boolean;
}

export interface McqStep extends BaseLessonStep {
  type: 'mcq';
  config: McqConfig;
}

export interface MathInputStep extends BaseLessonStep {
  type: 'math_input';
  config: MathInputConfig;
}

export interface InteractiveGraphStep extends BaseLessonStep {
  type: 'interactive_graph';
  config: InteractiveGraphConfig;
}

export type LessonStep = McqStep | MathInputStep | InteractiveGraphStep;

export interface LessonData {
  id: string;
  title: string;
  steps: LessonStep[];
}
