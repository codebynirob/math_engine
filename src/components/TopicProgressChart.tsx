import { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Lock, Play, RotateCcw, TrendingUp } from 'lucide-react';
import type { TopicId, TopicProgressRecord } from '../types/curriculum';
import type { CmsProblem } from '../utils/problemValidation';
import {
  buildTopicDifficultyChartData,
  type TopicDifficultyDatum,
} from '../utils/topicDifficultyChart';

interface TopicProgressChartProps {
  topicId: TopicId;
  topicTitle: string;
  topicProgress: TopicProgressRecord;
  publishedProblems: CmsProblem[];
  onStartDay: (day: number) => void;
}

const CHART_HEIGHT = 244;

export function TopicProgressChart({
  topicId,
  topicTitle,
  topicProgress,
  publishedProblems,
  onStartDay,
}: TopicProgressChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [containerWidth, setContainerWidth] = useState(860);

  const summary = useMemo(
    () =>
      buildTopicDifficultyChartData(topicId, topicProgress, publishedProblems),
    [topicId, topicProgress, publishedProblems],
  );

  const [selectedDay, setSelectedDay] = useState<number>(
    summary.currentUnlockedDay,
  );

  useEffect(() => {
    setSelectedDay(summary.currentUnlockedDay);
  }, [topicId, summary.currentUnlockedDay]);

  // Keep SVG responsive across desktop (1440px) and mobile (390px)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      const next = Math.max(300, Math.floor(el.clientWidth));
      setContainerWidth(next);
    };
    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => updateWidth());
      observer.observe(el);
      return () => observer.disconnect();
    }
    return undefined;
  }, []);

  const activeDatum: TopicDifficultyDatum =
    summary.points.find((p) => p.day === selectedDay) ??
    summary.points[0];

  // Render D3 scales, axes, curves, progress bars/line, and interactive hit zones
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = containerWidth;
    const height = CHART_HEIGHT;
    const isCompact = width < 520;
    const margin = {
      top: 20,
      right: isCompact ? 14 : 24,
      bottom: 34,
      left: isCompact ? 36 : 44,
    };
    const innerWidth = Math.max(120, width - margin.left - margin.right);
    const innerHeight = Math.max(80, height - margin.top - margin.bottom);

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const defs = svg.append('defs');
    const areaGrad = defs
      .append('linearGradient')
      .attr('id', `diff-grad-${topicId}`)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');
    areaGrad
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#2563EB')
      .attr('stop-opacity', 0.14);
    areaGrad
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#2563EB')
      .attr('stop-opacity', 0.01);

    const root = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3
      .scalePoint<number>()
      .domain(summary.points.map((p) => p.day))
      .range([0, innerWidth])
      .padding(0.45);

    const yScale = d3.scaleLinear().domain([0, 100]).range([innerHeight, 0]);

    // Horizontal reference gridlines
    const ticks = [0, 25, 50, 75, 100];
    root
      .append('g')
      .attr('aria-hidden', 'true')
      .selectAll('line')
      .data(ticks)
      .join('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', (d) => yScale(d))
      .attr('y2', (d) => yScale(d))
      .attr('stroke', (d) => (d === 0 ? '#CBD5E1' : '#E2E8F0'))
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', (d) => (d === 0 ? 'none' : '3 3'));

    // Y-axis (%)
    const yAxis = d3
      .axisLeft(yScale)
      .tickValues(ticks)
      .tickFormat((d) => `${d}%`)
      .tickSize(0)
      .tickPadding(8);

    const yAxisG = root.append('g').call(yAxis);
    yAxisG.select('.domain').remove();
    yAxisG
      .selectAll('text')
      .attr('fill', '#64748B')
      .attr('font-size', '11px')
      .attr('font-family', 'IBM Plex Mono, monospace');

    // X-axis (D1, D2, ...)
    const xAxis = d3
      .axisBottom(xScale)
      .tickFormat((d) => `D${d}`)
      .tickSize(0)
      .tickPadding(10);

    const xAxisG = root
      .append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);
    xAxisG.select('.domain').remove();
    xAxisG
      .selectAll('text')
      .attr('fill', (d) =>
        d === summary.currentUnlockedDay ? '#1D4ED8' : '#64748B',
      )
      .attr('font-weight', (d) =>
        d === summary.currentUnlockedDay ? '600' : '500',
      )
      .attr('font-size', '11px')
      .attr('font-family', 'IBM Plex Mono, monospace');

    // Completed accuracy translucent bars (subtle background progress pillars)
    const stepSpacing =
      summary.points.length > 1
        ? (xScale(summary.points[1].day) ?? 0) -
          (xScale(summary.points[0].day) ?? 0)
        : innerWidth;
    const barWidth = Math.max(12, Math.min(28, stepSpacing * 0.42));

    root
      .append('g')
      .selectAll('rect')
      .data(summary.points.filter((p) => p.accuracy !== null))
      .join('rect')
      .attr('x', (d) => (xScale(d.day) ?? 0) - barWidth / 2)
      .attr('y', (d) => yScale(d.accuracy ?? 0))
      .attr('width', barWidth)
      .attr('height', (d) => Math.max(2, innerHeight - yScale(d.accuracy ?? 0)))
      .attr('rx', 4)
      .attr('fill', '#10B981')
      .attr('fill-opacity', 0.14)
      .attr('stroke', '#059669')
      .attr('stroke-opacity', 0.35)
      .attr('stroke-width', 1);

    // Current frontier vertical dashed guide
    const frontierX = xScale(summary.currentUnlockedDay);
    if (frontierX !== undefined) {
      root
        .append('line')
        .attr('x1', frontierX)
        .attr('x2', frontierX)
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke', '#2563EB')
        .attr('stroke-width', 1.25)
        .attr('stroke-dasharray', '4 3')
        .attr('stroke-opacity', 0.55);

      root
        .append('text')
        .attr('x', frontierX)
        .attr('y', -6)
        .attr('text-anchor', 'middle')
        .attr('fill', '#1D4ED8')
        .attr('font-size', '10px')
        .attr('font-weight', '600')
        .text(`Day ${summary.currentUnlockedDay} Ready`);
    }

    // Active hovered/selected day guide line
    const activeX = xScale(activeDatum.day);
    if (activeX !== undefined) {
      root
        .append('line')
        .attr('x1', activeX)
        .attr('x2', activeX)
        .attr('y1', 0)
        .attr('y2', innerHeight)
        .attr('stroke', '#0F172A')
        .attr('stroke-width', 1)
        .attr('stroke-opacity', 0.22);
    }

    // Difficulty curve area + line
    const difficultyArea = d3
      .area<TopicDifficultyDatum>()
      .x((d) => xScale(d.day) ?? 0)
      .y0(innerHeight)
      .y1((d) => yScale(d.difficultyScore))
      .curve(d3.curveMonotoneX);

    root
      .append('path')
      .datum(summary.points)
      .attr('fill', `url(#diff-grad-${topicId})`)
      .attr('d', difficultyArea);

    const difficultyLine = d3
      .line<TopicDifficultyDatum>()
      .x((d) => xScale(d.day) ?? 0)
      .y((d) => yScale(d.difficultyScore))
      .curve(d3.curveMonotoneX);

    root
      .append('path')
      .datum(summary.points)
      .attr('fill', 'none')
      .attr('stroke', '#2563EB')
      .attr('stroke-width', 2.5)
      .attr('stroke-linecap', 'round')
      .attr('d', difficultyLine);

    // Learner accuracy line across completed days
    const completedPoints = summary.points.filter((p) => p.accuracy !== null);
    if (completedPoints.length >= 2) {
      const progressLine = d3
        .line<TopicDifficultyDatum>()
        .x((d) => xScale(d.day) ?? 0)
        .y((d) => yScale(d.accuracy ?? 0))
        .curve(d3.curveMonotoneX);

      root
        .append('path')
        .datum(completedPoints)
        .attr('fill', 'none')
        .attr('stroke', '#059669')
        .attr('stroke-width', 2.25)
        .attr('stroke-linecap', 'round')
        .attr('d', progressLine);
    }

    // Difficulty curve nodes
    root
      .append('g')
      .selectAll('circle')
      .data(summary.points)
      .join('circle')
      .attr('cx', (d) => xScale(d.day) ?? 0)
      .attr('cy', (d) => yScale(d.difficultyScore))
      .attr('r', (d) =>
        d.day === activeDatum.day
          ? 5.5
          : d.status === 'current'
            ? 4.5
            : 3.5,
      )
      .attr('fill', (d) =>
        d.status === 'current' || d.day === activeDatum.day
          ? '#2563EB'
          : '#FFFFFF',
      )
      .attr('stroke', '#2563EB')
      .attr('stroke-width', 2);

    // Learner accuracy nodes on completed days
    root
      .append('g')
      .selectAll('circle')
      .data(completedPoints)
      .join('circle')
      .attr('cx', (d) => xScale(d.day) ?? 0)
      .attr('cy', (d) => yScale(d.accuracy ?? 0))
      .attr('r', (d) => (d.day === activeDatum.day ? 6 : 4.5))
      .attr('fill', '#059669')
      .attr('stroke', '#FFFFFF')
      .attr('stroke-width', 1.75);

    // Subtle CMS diamond marker on baseline when custom manager problems exist
    const cmsDays = summary.points.filter((p) => p.customProblemCount > 0);
    root
      .append('g')
      .selectAll('polygon')
      .data(cmsDays)
      .join('polygon')
      .attr('points', (d) => {
        const cx = xScale(d.day) ?? 0;
        const cy = innerHeight - 5;
        return `${cx},${cy - 4} ${cx + 4},${cy} ${cx},${cy + 4} ${cx - 4},${cy}`;
      })
      .attr('fill', '#059669');

    // Interactive column hit targets
    const hitWidth = Math.max(24, stepSpacing);
    root
      .append('g')
      .selectAll('rect')
      .data(summary.points)
      .join('rect')
      .attr('x', (d) => (xScale(d.day) ?? 0) - hitWidth / 2)
      .attr('y', 0)
      .attr('width', hitWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'pointer')
      .on('mouseenter', (_event, d) => setSelectedDay(d.day))
      .on('click', (_event, d) => setSelectedDay(d.day));
  }, [activeDatum.day, containerWidth, summary, topicId]);

  const activeIsCompleted = activeDatum.status === 'completed';
  const activeIsCurrent = activeDatum.status === 'current';

  return (
    <section
      aria-labelledby="topic-progress-chart-heading"
      data-testid="topic-progress-chart"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6"
    >
      {/* Chart Header + Clean Unboxed Legend */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            <span>Progress vs. Difficulty Curve</span>
          </div>
          <h2
            id="topic-progress-chart-heading"
            className="mt-1 text-base sm:text-lg font-semibold tracking-tight text-slate-900"
          >
            {topicTitle} mastery trajectory
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-medium text-slate-600">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block h-0.5 w-4 rounded-full bg-blue-600"
            />
            <span>Difficulty curve</span>
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600"
            />
            <span>Your accuracy</span>
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block h-3.5 w-0 border-l-2 border-dashed border-blue-600"
            />
            <span>Unlocked frontier</span>
          </span>
        </div>
      </div>

      {/* Responsive D3 Chart Canvas */}
      <div ref={containerRef} className="mt-4 w-full overflow-hidden">
        <svg
          ref={svgRef}
          width={containerWidth}
          height={CHART_HEIGHT}
          role="img"
          aria-label={`Difficulty curve and learner progress chart for ${topicTitle}. ${summary.completedDaysCount} days completed, Day ${summary.currentUnlockedDay} ready.`}
          className="block w-full select-none"
        />
      </div>

      {/* Accessible Day Selector Buttons (compact strip for keyboard + touch parity) */}
      <div
        className="mt-1 flex items-center gap-1 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Inspect day metrics on chart"
      >
        {summary.points.map((pt) => {
          const isSelected = pt.day === activeDatum.day;
          return (
            <button
              key={pt.day}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setSelectedDay(pt.day)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                isSelected
                  ? 'bg-slate-900 text-white'
                  : pt.status === 'completed'
                    ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                    : pt.status === 'current'
                      ? 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
              }`}
            >
              Day {pt.day}
            </button>
          );
        })}
      </div>

      {/* Selected Day Inspection Strip (unboxed, hairline top divider) */}
      <div
        data-testid="chart-day-inspector"
        className="mt-3 flex flex-col justify-between gap-3 border-t border-slate-200/80 pt-3.5 sm:flex-row sm:items-center"
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600">
          <span className="font-semibold text-slate-900 tabular-nums">
            Day {activeDatum.day} · {activeDatum.tierLabel}
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="font-mono tabular-nums text-blue-700">
            Difficulty {activeDatum.difficultyScore}%
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          {activeIsCompleted && activeDatum.accuracy !== null ? (
            <span className="font-mono font-semibold tabular-nums text-emerald-700">
              Cleared at {activeDatum.accuracy}% (+{activeDatum.xpEarned} XP)
            </span>
          ) : activeIsCurrent ? (
            <span className="font-medium text-slate-700 tabular-nums">
              Unlocked · {activeDatum.problemCount} problems (+{activeDatum.maxXp} XP max)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Locked · {activeDatum.problemCount} problems (+{activeDatum.maxXp} XP max)
              </span>
            </span>
          )}
          {activeDatum.customProblemCount > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="font-medium text-emerald-700 tabular-nums">
                {activeDatum.customProblemCount} CMS curated
              </span>
            </>
          )}
        </div>

        {(activeIsCompleted || activeIsCurrent) && (
          <button
            type="button"
            onClick={() => onStartDay(activeDatum.day)}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              activeIsCompleted
                ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {activeIsCompleted ? (
              <>
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replay Day {activeDatum.day}</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Play Day {activeDatum.day}</span>
              </>
            )}
          </button>
        )}
      </div>
    </section>
  );
}
