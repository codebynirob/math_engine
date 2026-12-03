import assert from 'node:assert/strict';
import test from 'node:test';
import { MATH_TOPICS } from '../data/topics';
import { createInitialProgress, recordDayCompletion } from './gameProgress';
import {
  KNOWLEDGE_TREE_PREREQUISITES,
  buildKnowledgeTreeGraph,
  getFocusedTopicNeighborhood,
  getPrerequisiteSubgraph,
} from './knowledgeTree';

test('Knowledge Tree covers all 11 topics with acyclic valid prerequisite edges', () => {
  const graph = buildKnowledgeTreeGraph(createInitialProgress());
  assert.equal(graph.nodes.length, MATH_TOPICS.length);
  assert.equal(graph.nodes.length, 11);

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  for (const edge of graph.edges) {
    const src = nodeMap.get(edge.source);
    const dst = nodeMap.get(edge.target);
    assert.ok(src && dst, `Missing node for edge ${edge.id}`);
    assert.ok(
      src.tierColumn < dst.tierColumn,
      `Prerequisite ${edge.source} (col ${src.tierColumn}) must precede ${edge.target} (col ${dst.tierColumn})`,
    );
  }
});

test('Prerequisite subgraph traces paths to Calculus and Linear Algebra accurately', () => {
  const calcSub = getPrerequisiteSubgraph('calculus');
  assert.equal(calcSub.nodeIds.has('calculus'), true);
  assert.equal(calcSub.nodeIds.has('limits'), true);
  assert.equal(calcSub.nodeIds.has('functions'), true);
  assert.equal(calcSub.nodeIds.has('algebra-geometry'), true);
  assert.equal(calcSub.nodeIds.has('operations'), true);
  assert.equal(calcSub.nodeIds.has('probability-statistics'), false);

  const linSub = getPrerequisiteSubgraph('linear-algebra');
  assert.equal(linSub.nodeIds.has('linear-algebra'), true);
  assert.equal(linSub.nodeIds.has('algebra-geometry'), true);
  assert.equal(linSub.nodeIds.has('functions'), true);
  assert.equal(linSub.nodeIds.has('operations'), true);
  assert.equal(linSub.nodeIds.has('calculus'), false);
});

test('Knowledge Tree updates prerequisite readiness when learner completes Days', () => {
  let progress = createInitialProgress();
  let graph = buildKnowledgeTreeGraph(progress);
  const algBefore = graph.nodes.find((n) => n.id === 'algebra-geometry')!;
  assert.equal(algBefore.allPrerequisitesStarted, false);

  progress = recordDayCompletion(progress, 'operations', 1, 100, 115);
  graph = buildKnowledgeTreeGraph(progress);
  const opsAfter = graph.nodes.find((n) => n.id === 'operations')!;
  const algAfter = graph.nodes.find((n) => n.id === 'algebra-geometry')!;

  assert.equal(opsAfter.completedDaysCount, 1);
  assert.equal(algAfter.prerequisitesClearedCount, 1);
  assert.equal(algAfter.allPrerequisitesStarted, true);

  const neighborhood = getFocusedTopicNeighborhood('functions');
  assert.equal(neighborhood.nodeIds.has('calculus'), true);
  assert.equal(neighborhood.nodeIds.has('linear-algebra'), true);
  assert.equal(neighborhood.nodeIds.has('operations'), true);
  assert.equal(
    KNOWLEDGE_TREE_PREREQUISITES.calculus.includes('limits'),
    true,
  );
});
