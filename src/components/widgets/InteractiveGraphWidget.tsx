import { useEffect, useMemo, useRef, useState } from 'react';
import { Coordinates, Mafs, Plot, Point, useMovablePoint } from 'mafs';
import katex from 'katex';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  RotateCcw,
} from 'lucide-react';
import type { InteractiveGraphConfig } from '../../types/lesson';
import {
  evaluateGraphFunction,
  formatEquationLatex,
} from '../../utils/mathEngine';
import { computeGraphGuidance } from '../../utils/interactiveLab';

interface InteractiveGraphWidgetProps {
  config: InteractiveGraphConfig;
  currentPoint: [number, number];
  onPointChange: (point: [number, number], userMoved: boolean) => void;
  isSolved: boolean;
  isWrongAttempt?: boolean;
}

function clampAndSnap(
  [x, y]: [number, number],
  step: number,
): [number, number] {
  const inv = 1 / step;
  const clampedX = Math.max(-4, Math.min(6, Math.round(x * inv) / inv));
  const clampedY = Math.max(-4, Math.min(5, Math.round(y * inv) / inv));
  return [clampedX, clampedY];
}

function formatCoord(val: number): string {
  const rounded = Math.round(val * 100) / 100;
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

export function InteractiveGraphWidget({
  config,
  currentPoint,
  onPointChange,
  isSolved,
  isWrongAttempt = false,
}: InteractiveGraphWidgetProps) {
  const hasReportedMoveRef = useRef(false);
  const [snapStep, setSnapStep] = useState<0.5 | 0.25>(0.5);
  const snapStepRef = useRef(snapStep);
  snapStepRef.current = snapStep;

  const movablePoint = useMovablePoint(config.initialPoint, {
    color: '#2563EB',
    constrain: (pt) => clampAndSnap(pt, snapStepRef.current),
  });

  // Sync Mafs movable point updates up to LessonPlayer
  const [mx, my] = movablePoint.point;
  useEffect(() => {
    const movedFromInitial =
      Math.abs(mx - config.initialPoint[0]) > 0.001 ||
      Math.abs(my - config.initialPoint[1]) > 0.001;

    if (movedFromInitial) {
      hasReportedMoveRef.current = true;
    }

    if (
      Math.abs(mx - currentPoint[0]) > 0.001 ||
      Math.abs(my - currentPoint[1]) > 0.001
    ) {
      onPointChange([mx, my], hasReportedMoveRef.current);
    }
  }, [mx, my, config.initialPoint, currentPoint, onPointChange]);

  const activePoint: [number, number] = isSolved ? currentPoint : [mx, my];

  const equationHtml = useMemo(() => {
    const latex = formatEquationLatex(config.functionType, activePoint);
    return katex.renderToString(latex, {
      displayMode: false,
      throwOnError: false,
      strict: 'ignore',
    });
  }, [config.functionType, activePoint]);

  const guidance = useMemo(
    () =>
      isWrongAttempt && !isSolved
        ? computeGraphGuidance(activePoint, config.targetPoint, config.tolerance)
        : null,
    [isWrongAttempt, isSolved, activePoint, config.targetPoint, config.tolerance],
  );

  const isAtInitial =
    Math.abs(activePoint[0] - config.initialPoint[0]) < 0.001 &&
    Math.abs(activePoint[1] - config.initialPoint[1]) < 0.001;

  const handleResetPoint = () => {
    if (isSolved) return;
    movablePoint.setPoint(config.initialPoint);
    onPointChange(config.initialPoint, true);
  };

  const handleNudge = (dx: number, dy: number) => {
    if (isSolved) return;
    const nextPt = clampAndSnap(
      [activePoint[0] + dx, activePoint[1] + dy],
      snapStep,
    );
    hasReportedMoveRef.current = true;
    movablePoint.setPoint(nextPt);
    onPointChange(nextPt, true);
  };

  const curveColor = isSolved ? '#059669' : '#2563EB';
  const pointLabel = config.functionType === 'quadratic' ? 'Vertex' : 'Point';

  return (
    <div
      className="space-y-3"
      data-testid="interactive-graph-stage"
      data-vertex={`${formatCoord(activePoint[0])},${formatCoord(activePoint[1])}`}
    >
      {/* Live equation and coordinate readout bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="text-xs font-medium text-slate-500">Equation</span>
            <span
              className="text-base text-slate-900"
              dangerouslySetInnerHTML={{ __html: equationHtml }}
            />
          </div>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <div className="font-mono text-xs sm:text-sm tabular-nums text-slate-700">
            <span className="text-slate-500 mr-1.5 font-sans text-xs font-medium">
              {pointLabel}
            </span>
            ({formatCoord(activePoint[0])}, {formatCoord(activePoint[1])})
          </div>
        </div>

        {!isSolved && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSnapStep((s) => (s === 0.5 ? 0.25 : 0.5))}
              className="inline-flex min-h-[34px] items-center rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap shrink-0"
              title="Toggle coordinate snapping granularity"
            >
              Step {snapStep}
            </button>
            <button
              type="button"
              onClick={handleResetPoint}
              disabled={isAtInitial}
              aria-label="Reset graph point to starting position"
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>

      {/* Mafs 2D Coordinate Graph */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <Mafs
          height={270}
          viewBox={{ x: [-3, 5], y: [-3, 4], padding: 0.45 }}
          preserveAspectRatio={false}
          pan={false}
          zoom={false}
        >
          <Coordinates.Cartesian
            subdivisions={2}
            xAxis={{
              labels: (n) =>
                Number.isInteger(n) && n >= -3 && n <= 5 ? String(n) : '',
            }}
            yAxis={{
              labels: (n) =>
                Number.isInteger(n) && n >= -3 && n <= 4 ? String(n) : '',
            }}
          />

          {/* Live curve controlled by the movable point */}
          <Plot.OfX
            y={(x) => evaluateGraphFunction(config.functionType, activePoint, x)}
            color={curveColor}
            weight={3}
          />

          {/* Movable vertex/control point (locked to static emerald point once solved) */}
          {isSolved ? (
            <Point x={activePoint[0]} y={activePoint[1]} color="#059669" />
          ) : (
            movablePoint.element
          )}
        </Mafs>
      </div>

      {/* Directional Nudge Controls + Live Guidance */}
      {!isSolved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5" role="group" aria-label="Nudge graph point">
            <span className="mr-1 text-xs font-medium text-slate-500">Nudge</span>
            <button
              type="button"
              onClick={() => handleNudge(-snapStep, 0)}
              aria-label="Move point left"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNudge(0, snapStep)}
              aria-label="Move point up"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNudge(0, -snapStep)}
              aria-label="Move point down"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNudge(snapStep, 0)}
              aria-label="Move point right"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {guidance ? (
            <div
              data-testid="graph-proximity-guidance"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800"
            >
              <Compass className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
              <span>{guidance.directionHint}</span>
            </div>
          ) : (
            <p className="text-xs text-slate-500">
              Drag the blue point on the grid or nudge by {snapStep}.
            </p>
          )}
        </div>
      )}

      {isSolved && (
        <p className="text-xs font-medium text-emerald-700">
          Graph locked at the correct position.
        </p>
      )}
    </div>
  );
}

