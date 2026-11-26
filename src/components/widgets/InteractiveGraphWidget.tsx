import { useEffect, useMemo, useRef } from 'react';
import { Coordinates, Mafs, Plot, Point, useMovablePoint } from 'mafs';
import katex from 'katex';
import { RotateCcw } from 'lucide-react';
import type { InteractiveGraphConfig } from '../../types/lesson';
import {
  evaluateGraphFunction,
  formatEquationLatex,
} from '../../utils/mathEngine';

interface InteractiveGraphWidgetProps {
  config: InteractiveGraphConfig;
  currentPoint: [number, number];
  onPointChange: (point: [number, number], userMoved: boolean) => void;
  isSolved: boolean;
}

function clampAndSnap([x, y]: [number, number]): [number, number] {
  const clampedX = Math.max(-4, Math.min(6, Math.round(x * 4) / 4));
  const clampedY = Math.max(-4, Math.min(5, Math.round(y * 4) / 4));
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
}: InteractiveGraphWidgetProps) {
  const hasReportedMoveRef = useRef(false);

  const movablePoint = useMovablePoint(config.initialPoint, {
    color: '#2563EB',
    constrain: (pt) => clampAndSnap(pt),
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

  const isAtInitial =
    Math.abs(activePoint[0] - config.initialPoint[0]) < 0.001 &&
    Math.abs(activePoint[1] - config.initialPoint[1]) < 0.001;

  const handleResetPoint = () => {
    if (isSolved) return;
    movablePoint.setPoint(config.initialPoint);
    onPointChange(config.initialPoint, true);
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
        <div className="flex items-center gap-4">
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
          <button
            type="button"
            onClick={handleResetPoint}
            disabled={isAtInitial}
            aria-label="Reset graph point to starting position"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset</span>
          </button>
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

      <p className="text-xs text-slate-500">
        {isSolved
          ? 'Graph locked at the correct position.'
          : 'Drag the blue point on the grid — or click it and use arrow keys for fine control.'}
      </p>
    </div>
  );
}
