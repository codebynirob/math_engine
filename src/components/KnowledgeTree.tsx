import { useMemo, useState } from 'react';
import * as d3 from 'd3';
import { ArrowRight, CheckCircle2, GitBranch } from 'lucide-react';
import type { GameProgressState, TopicId } from '../types/curriculum';
import {
  buildKnowledgeTreeGraph,
  getFocusedTopicNeighborhood,
  getPrerequisiteSubgraph,
  type KnowledgeTreeNode,
} from '../utils/knowledgeTree';

interface KnowledgeTreeProps {
  progress: GameProgressState;
  onSelectTopic: (topicId: TopicId) => void;
}

type TreePreset = 'all' | 'calculus' | 'linear-algebra' | 'custom';

const COLUMN_HEADERS = [
  { x: 104, label: '01. Foundations' },
  { x: 322, label: '02. Core Structure' },
  { x: 540, label: '03. Functions & Waves' },
  { x: 758, label: '04. Advanced Tools' },
  { x: 976, label: '05. Capstone' },
];

export function KnowledgeTree({
  progress,
  onSelectTopic,
}: KnowledgeTreeProps) {
  const graph = useMemo(() => buildKnowledgeTreeGraph(progress), [progress]);
  const [preset, setPreset] = useState<TreePreset>('all');
  const [selectedTopicId, setSelectedTopicId] = useState<TopicId>('calculus');

  const nodeMap = useMemo(() => {
    const map = new Map<TopicId, KnowledgeTreeNode>();
    for (const node of graph.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [graph.nodes]);

  const highlight = useMemo(() => {
    if (preset === 'calculus') {
      return getPrerequisiteSubgraph('calculus');
    }
    if (preset === 'linear-algebra') {
      return getPrerequisiteSubgraph('linear-algebra');
    }
    if (preset === 'custom') {
      return getFocusedTopicNeighborhood(selectedTopicId);
    }
    return null;
  }, [preset, selectedTopicId]);

  const linkGenerator = useMemo(
    () =>
      d3
        .linkHorizontal<{ source: [number, number]; target: [number, number] }, [number, number]>()
        .x((d) => d[0])
        .y((d) => d[1]),
    [],
  );

  const selectedNode = nodeMap.get(selectedTopicId) ?? graph.nodes[0];

  const handleSelectNode = (topicId: TopicId) => {
    setSelectedTopicId(topicId);
    setPreset('custom');
  };

  return (
    <section
      aria-labelledby="knowledge-tree-heading"
      data-testid="knowledge-tree"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6"
    >
      {/* Header + Path Presets */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <GitBranch className="h-4 w-4" aria-hidden="true" />
            <span>Curriculum Prerequisite Map</span>
          </div>
          <h2
            id="knowledge-tree-heading"
            className="mt-1 text-lg font-semibold tracking-tight text-slate-900"
          >
            Knowledge Tree
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Select any topic node to trace its prerequisite chain, or highlight paths to Calculus and Linear Algebra.
          </p>
        </div>

        <div
          className="flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1 self-start lg:self-auto"
          role="tablist"
          aria-label="Highlight prerequisite paths"
        >
          {(
            [
              { id: 'all', label: 'All Paths' },
              { id: 'calculus', label: 'Path to Calculus' },
              { id: 'linear-algebra', label: 'Path to Linear Algebra' },
            ] as const
          ).map((tab) => {
            const active = preset === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setPreset(tab.id);
                  if (tab.id === 'calculus') setSelectedTopicId('calculus');
                  if (tab.id === 'linear-algebra') {
                    setSelectedTopicId('linear-algebra');
                  }
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable SVG Knowledge Tree Canvas */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-2 sm:p-3">
        <svg
          viewBox={`0 0 ${graph.width} ${graph.height}`}
          role="img"
          aria-label="Interactive math knowledge tree connecting Operations through Calculus and Linear Algebra"
          className="block h-auto w-full min-w-[760px] select-none"
        >
          <defs>
            <marker
              id="kt-arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#94A3B8" />
            </marker>
            <marker
              id="kt-arrow-blue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563EB" />
            </marker>
            <marker
              id="kt-arrow-green"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#059669" />
            </marker>
          </defs>

          {/* Column Stage Headers */}
          {COLUMN_HEADERS.map((col) => (
            <text
              key={col.label}
              x={col.x}
              y={22}
              textAnchor="middle"
              fill="#64748B"
              fontSize="10.5"
              fontWeight="600"
              letterSpacing="0.04em"
            >
              {col.label.toUpperCase()}
            </text>
          ))}

          {/* D3 Smooth Cubic Bezier Dependency Edges */}
          <g>
            {graph.edges.map((edge) => {
              const src = nodeMap.get(edge.source);
              const dst = nodeMap.get(edge.target);
              if (!src || !dst) return null;

              const start: [number, number] = [
                src.x + graph.nodeWidth / 2,
                src.y,
              ];
              const end: [number, number] = [
                dst.x - graph.nodeWidth / 2 - 4,
                dst.y,
              ];
              const d = linkGenerator({ source: start, target: end }) ?? '';

              const isHighlighted = highlight
                ? highlight.edgeIds.has(edge.id)
                : true;
              const isCleared = src.completedDaysCount > 0;

              let stroke = '#CBD5E1';
              let marker = 'url(#kt-arrow-muted)';
              let strokeWidth = 1.6;
              let opacity = 0.9;

              if (highlight && !isHighlighted) {
                stroke = '#CBD5E1';
                opacity = 0.28;
                strokeWidth = 1.25;
              } else if (isCleared) {
                stroke = '#059669';
                marker = 'url(#kt-arrow-green)';
                strokeWidth = isHighlighted ? 2.2 : 1.75;
              } else if (highlight && isHighlighted) {
                stroke = '#2563EB';
                marker = 'url(#kt-arrow-blue)';
                strokeWidth = 2.2;
              }

              return (
                <path
                  key={edge.id}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeOpacity={opacity}
                  markerEnd={marker}
                />
              );
            })}
          </g>

          {/* Topic Nodes */}
          <g>
            {graph.nodes.map((node) => {
              const isSelected = node.id === selectedTopicId && preset !== 'all';
              const isInHighlight = highlight
                ? highlight.nodeIds.has(node.id)
                : true;
              const isCleared = node.completedDaysCount > 0;
              const isReady = node.allPrerequisitesStarted;

              const left = node.x - graph.nodeWidth / 2;
              const top = node.y - graph.nodeHeight / 2;

              let borderColor = '#CBD5E1';
              let bgFill = '#FFFFFF';
              let subColor = '#64748B';
              let statusLabel = `Day ${node.unlockedDay}`;

              if (isCleared) {
                borderColor = '#059669';
                bgFill = '#F0FDF4';
                subColor = '#047857';
                statusLabel = `${node.completedDaysCount}d cleared`;
              } else if (isReady) {
                borderColor = '#2563EB';
                bgFill = '#FFFFFF';
                subColor = '#1D4ED8';
                statusLabel = 'Ready';
              } else {
                statusLabel = `${node.prerequisitesClearedCount}/${node.prerequisites.length} prereqs`;
              }

              if (isSelected) {
                borderColor = '#0F172A';
              }

              return (
                <g
                  key={node.id}
                  transform={`translate(${left}, ${top})`}
                  opacity={isInHighlight ? 1 : 0.34}
                  style={{ cursor: 'pointer' }}
                  role="button"
                  tabIndex={0}
                  className="outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                  aria-label={`${node.title} (${statusLabel}). Click to inspect prerequisites or double-click to open.`}
                  onClick={() => handleSelectNode(node.id)}
                  onDoubleClick={() => onSelectTopic(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectNode(node.id);
                    }
                  }}
                >
                  {isSelected && (
                    <rect
                      x={-3}
                      y={-3}
                      width={graph.nodeWidth + 6}
                      height={graph.nodeHeight + 6}
                      rx={14}
                      fill="none"
                      stroke="#2563EB"
                      strokeWidth={2}
                      strokeOpacity={0.35}
                    />
                  )}
                  <rect
                    width={graph.nodeWidth}
                    height={graph.nodeHeight}
                    rx={12}
                    fill={bgFill}
                    stroke={borderColor}
                    strokeWidth={isSelected ? 2.2 : 1.5}
                  />

                  {/* Status accent bar inside top-left or check indicator */}
                  {isCleared && (
                    <circle
                      cx={graph.nodeWidth - 14}
                      cy={14}
                      r={5}
                      fill="#059669"
                    />
                  )}

                  <text
                    x={12}
                    y={23}
                    fill="#0F172A"
                    fontSize="11.5"
                    fontWeight="700"
                  >
                    {node.title}
                  </text>

                  <text
                    x={12}
                    y={41}
                    fill={subColor}
                    fontSize="10.5"
                    fontWeight="600"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {statusLabel}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Selected Topic Prerequisite Inspector Strip */}
      <div
        data-testid="knowledge-tree-inspector"
        className="mt-4 flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
            <span>{selectedNode.title}</span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span className="font-mono text-xs font-medium text-blue-700 tabular-nums">
              Day {selectedNode.unlockedDay}
            </span>
            {selectedNode.completedDaysCount > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{selectedNode.completedDaysCount} days cleared</span>
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Prerequisites:</span>
            {selectedNode.prerequisites.length === 0 ? (
              <span className="font-medium text-emerald-700">
                Root foundation (start anytime)
              </span>
            ) : (
              selectedNode.prerequisites.map((prereqId, idx) => {
                const prereqNode = nodeMap.get(prereqId);
                if (!prereqNode) return null;
                const cleared = prereqNode.completedDaysCount > 0;
                return (
                  <span key={prereqId} className="inline-flex items-center gap-1.5">
                    {idx > 0 && (
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleSelectNode(prereqId)}
                      className={`font-medium underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                        cleared ? 'text-emerald-700' : 'text-blue-700'
                      }`}
                    >
                      {prereqNode.title}
                      {cleared ? ' ✓' : ''}
                    </button>
                  </span>
                );
              })
            )}

            {selectedNode.dependents.length > 0 && (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  |
                </span>
                <span className="font-medium text-slate-500">Unlocks path to:</span>
                {selectedNode.dependents.map((depId, idx) => {
                  const depNode = nodeMap.get(depId);
                  if (!depNode) return null;
                  return (
                    <span key={depId} className="inline-flex items-center gap-1.5">
                      {idx > 0 && (
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSelectNode(depId)}
                        className="font-medium text-slate-700 underline-offset-2 hover:text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                      >
                        {depNode.title}
                      </button>
                    </span>
                  );
                })}
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectTopic(selectedNode.id)}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <span>Open {selectedNode.title}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
