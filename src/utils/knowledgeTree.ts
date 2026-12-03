import type { GameProgressState, TopicId } from '../types/curriculum';
import { MATH_TOPICS } from '../data/topics';
import { getTopicProgress } from './gameProgress';

export interface KnowledgeTreeEdge {
  id: string;
  source: TopicId;
  target: TopicId;
}

export interface KnowledgeTreeNode {
  id: TopicId;
  title: string;
  tierColumn: number; // 0..4 left-to-right progression column
  x: number; // SVG canvas coordinate center-x
  y: number; // SVG canvas coordinate center-y
  prerequisites: TopicId[];
  dependents: TopicId[];
  completedDaysCount: number;
  unlockedDay: number;
  prerequisitesClearedCount: number;
  allPrerequisitesStarted: boolean;
}

export interface KnowledgeTreeGraph {
  width: number;
  height: number;
  nodeWidth: number;
  nodeHeight: number;
  nodes: KnowledgeTreeNode[];
  edges: KnowledgeTreeEdge[];
}

export const KNOWLEDGE_TREE_PREREQUISITES: Record<TopicId, TopicId[]> = {
  operations: [],
  'algebra-geometry': ['operations'],
  'probability-statistics': ['operations'],
  functions: ['algebra-geometry'],
  exponentials: ['operations', 'algebra-geometry'],
  trigonometry: ['algebra-geometry'],
  'sequences-series': ['operations', 'algebra-geometry'],
  'linear-algebra': ['algebra-geometry', 'functions'],
  limits: ['functions', 'exponentials', 'sequences-series'],
  'complex-numbers': ['algebra-geometry', 'trigonometry'],
  calculus: ['limits', 'functions', 'trigonometry', 'exponentials'],
};

const NODE_LAYOUT: Record<
  TopicId,
  { tierColumn: number; x: number; y: number }
> = {
  operations: { tierColumn: 0, x: 104, y: 220 },
  'algebra-geometry': { tierColumn: 1, x: 322, y: 150 },
  'probability-statistics': { tierColumn: 1, x: 322, y: 330 },
  functions: { tierColumn: 2, x: 540, y: 82 },
  exponentials: { tierColumn: 2, x: 540, y: 184 },
  trigonometry: { tierColumn: 2, x: 540, y: 286 },
  'sequences-series': { tierColumn: 2, x: 540, y: 382 },
  'linear-algebra': { tierColumn: 3, x: 758, y: 82 },
  limits: { tierColumn: 3, x: 758, y: 220 },
  'complex-numbers': { tierColumn: 3, x: 758, y: 344 },
  calculus: { tierColumn: 4, x: 976, y: 204 },
};

/**
 * Returns the full transitive set of prerequisite topic IDs (plus the target itself)
 * needed to reach a target topic like 'calculus' or 'linear-algebra'.
 */
export function getPrerequisiteSubgraph(targetId: TopicId): {
  nodeIds: Set<TopicId>;
  edgeIds: Set<string>;
} {
  const nodeIds = new Set<TopicId>([targetId]);
  const edgeIds = new Set<string>();
  const queue: TopicId[] = [targetId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const prereqs = KNOWLEDGE_TREE_PREREQUISITES[current] ?? [];
    for (const prereq of prereqs) {
      edgeIds.add(`${prereq}->${current}`);
      if (!nodeIds.has(prereq)) {
        nodeIds.add(prereq);
        queue.push(prereq);
      }
    }
  }

  return { nodeIds, edgeIds };
}

/**
 * Returns the immediate prerequisite + immediate dependent highlight subgraph for an inspected topic.
 */
export function getFocusedTopicNeighborhood(topicId: TopicId): {
  nodeIds: Set<TopicId>;
  edgeIds: Set<string>;
} {
  const { nodeIds, edgeIds } = getPrerequisiteSubgraph(topicId);

  for (const [candidate, prereqs] of Object.entries(KNOWLEDGE_TREE_PREREQUISITES)) {
    const target = candidate as TopicId;
    if (prereqs.includes(topicId)) {
      nodeIds.add(target);
      edgeIds.add(`${topicId}->${target}`);
    }
  }

  return { nodeIds, edgeIds };
}

export function buildKnowledgeTreeGraph(
  progress: GameProgressState,
): KnowledgeTreeGraph {
  const dependentsMap: Record<TopicId, TopicId[]> = {
    operations: [],
    'algebra-geometry': [],
    exponentials: [],
    functions: [],
    trigonometry: [],
    'sequences-series': [],
    'complex-numbers': [],
    limits: [],
    calculus: [],
    'linear-algebra': [],
    'probability-statistics': [],
  };

  const edges: KnowledgeTreeEdge[] = [];

  for (const topic of MATH_TOPICS) {
    const prereqs = KNOWLEDGE_TREE_PREREQUISITES[topic.id];
    for (const prereqId of prereqs) {
      dependentsMap[prereqId].push(topic.id);
      edges.push({
        id: `${prereqId}->${topic.id}`,
        source: prereqId,
        target: topic.id,
      });
    }
  }

  const nodes: KnowledgeTreeNode[] = MATH_TOPICS.map((topic) => {
    const layout = NODE_LAYOUT[topic.id];
    const rec = getTopicProgress(progress, topic.id);
    const completedDaysCount = Object.keys(rec.completedDays).length;
    const prereqs = KNOWLEDGE_TREE_PREREQUISITES[topic.id];
    const prerequisitesClearedCount = prereqs.filter(
      (p) => Object.keys(getTopicProgress(progress, p).completedDays).length > 0,
    ).length;

    return {
      id: topic.id,
      title: topic.title,
      tierColumn: layout.tierColumn,
      x: layout.x,
      y: layout.y,
      prerequisites: prereqs,
      dependents: dependentsMap[topic.id],
      completedDaysCount,
      unlockedDay: rec.unlockedDay,
      prerequisitesClearedCount,
      allPrerequisitesStarted:
        prereqs.length === 0 || prerequisitesClearedCount === prereqs.length,
    };
  });

  return {
    width: 1080,
    height: 440,
    nodeWidth: 178,
    nodeHeight: 56,
    nodes,
    edges,
  };
}
