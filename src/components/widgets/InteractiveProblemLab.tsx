import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  RotateCw,
  SlidersHorizontal,
} from 'lucide-react';
import type { TopicId } from '../../types/curriculum';
import {
  computeComplexVector,
  computeOperationsLab,
  computeRightTriangle,
  computeSequenceTerms,
  computeStatsSummary,
  computeUnitCircleState,
  computeVector2D,
  getLabMetadataForTopic,
} from '../../utils/interactiveLab';
import { parseProblemLabContext } from '../../utils/problemLabParser';
import { ProblemBoundLabs } from './ProblemBoundLabs';

interface InteractiveProblemLabProps {
  topicId: TopicId;
  stepId: string;
  prompt: string;
}

export function InteractiveProblemLab({
  topicId,
  stepId,
  prompt,
}: InteractiveProblemLabProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [showGeneralSandbox, setShowGeneralSandbox] = useState(false);
  const meta = getLabMetadataForTopic(topicId);

  const problemContext = useMemo(
    () => parseProblemLabContext(topicId, prompt),
    [topicId, prompt],
  );
  const hasProblemBound = problemContext.kind !== 'generic_topic_lab';

  return (
    <section
      key={stepId}
      data-testid="interactive-problem-lab"
      aria-label={hasProblemBound ? 'Interactive problem helper' : meta.title}
      className="mb-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <SlidersHorizontal
            className="h-3.5 w-3.5 shrink-0 text-blue-600"
            aria-hidden="true"
          />
          <h2 className="truncate text-xs font-semibold tracking-wide text-slate-800 uppercase">
            {hasProblemBound && !showGeneralSandbox
              ? 'Interactive Helper · This Problem'
              : meta.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {hasProblemBound && isOpen && (
            <button
              type="button"
              onClick={() => setShowGeneralSandbox((v) => !v)}
              className="inline-flex min-h-[32px] items-center rounded-lg px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 whitespace-nowrap"
            >
              {showGeneralSandbox ? 'This problem' : 'Free sandbox'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            aria-expanded={isOpen}
            className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
          >
            <span>{isOpen ? 'Hide' : 'Open'}</span>
            {isOpen ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="p-3 sm:px-3.5 sm:py-3">
          {hasProblemBound && !showGeneralSandbox ? (
            <ProblemBoundLabs key={stepId} context={problemContext} />
          ) : (
            <>
              {topicId === 'operations' && <OperationsLab />}
              {topicId === 'algebra-geometry' && <AlgebraGeometryLab />}
              {topicId === 'exponentials' && <ExponentialsLab />}
              {topicId === 'functions' && <FunctionsLab />}
              {topicId === 'trigonometry' && <TrigonometryLab />}
              {topicId === 'sequences-series' && <SequencesLab />}
              {topicId === 'complex-numbers' && <ComplexLab />}
              {topicId === 'limits' && <LimitsLab />}
              {topicId === 'calculus' && <CalculusLab />}
              {topicId === 'linear-algebra' && <LinearAlgebraLab />}
              {topicId === 'probability-statistics' && <ProbabilityStatsLab />}
            </>
          )}
        </div>
      )}
    </section>
  );
}

/* 1. OPERATIONS: Number Line & PEMDAS Precedence Interactive Lab */
function OperationsLab() {
  const [tab, setTab] = useState<'sandbox' | 'pemdas'>('sandbox');
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [op, setOp] = useState<'+' | '-' | '*' | '/' | '^'>('+');
  const [pemdasStep, setPemdasStep] = useState(0);

  const state = computeOperationsLab(a, b, op);

  const pemdasStages = [
    {
      rule: '1. Parentheses ()',
      expr: '2 + 3 × (4 + 2)² ÷ 6',
      highlight: '(4 + 2) = 6',
      next: '2 + 3 × 6² ÷ 6',
    },
    {
      rule: '2. Exponents ^',
      expr: '2 + 3 × 6² ÷ 6',
      highlight: '6² = 36',
      next: '2 + 3 × 36 ÷ 6',
    },
    {
      rule: '3. Multiply & Divide (L → R)',
      expr: '2 + 3 × 36 ÷ 6',
      highlight: '3 × 36 = 108, then 108 ÷ 6 = 18',
      next: '2 + 18',
    },
    {
      rule: '4. Add & Subtract (L → R)',
      expr: '2 + 18',
      highlight: '2 + 18 = 20',
      next: '20',
    },
  ];

  // Number line helper for + and -
  const minTick = -12;
  const maxTick = 16;
  const toX = (v: number) =>
    24 + ((Math.max(minTick, Math.min(maxTick, v)) - minTick) / (maxTick - minTick)) * 312;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setTab('sandbox')}
          className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
            tab === 'sandbox'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Number Line &amp; Sandbox
        </button>
        <button
          type="button"
          onClick={() => setTab('pemdas')}
          className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
            tab === 'pemdas'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          PEMDAS Stepper
        </button>
      </div>

      {tab === 'sandbox' ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <div className="flex items-center gap-1.5" role="group" aria-label="Choose operator">
              {(['+', '-', '*', '/', '^'] as const).map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => setOp(symbol)}
                  aria-pressed={op === symbol}
                  className={`min-h-[34px] min-w-[34px] rounded-lg font-mono text-sm font-semibold transition-colors ${
                    op === symbol
                      ? 'bg-blue-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {symbol === '*' ? '×' : symbol === '/' ? '÷' : symbol}
                </button>
              ))}
            </div>
            <div
              data-testid="ops-lab-readout"
              className="font-mono text-sm font-semibold tabular-nums text-slate-900"
            >
              {a} {op === '*' ? '×' : op === '/' ? '÷' : op} {b} ={' '}
              <span className="text-blue-700">{state.resultText}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              <span className="flex justify-between tabular-nums">
                <span>First value (a)</span>
                <span className="font-mono font-semibold text-slate-900">{a}</span>
              </span>
              <input
                type="range"
                min={-8}
                max={12}
                step={1}
                value={a}
                onChange={(e) => setA(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-blue-600"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              <span className="flex justify-between tabular-nums">
                <span>Second value (b)</span>
                <span className="font-mono font-semibold text-slate-900">{b}</span>
              </span>
              <input
                type="range"
                min={op === '^' ? 0 : -6}
                max={op === '^' ? 5 : 10}
                step={1}
                value={op === '^' ? Math.max(0, Math.min(5, b)) : b}
                onChange={(e) => setB(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-blue-600"
              />
            </label>
          </div>

          {/* Interactive SVG Number Line */}
          <svg
            viewBox="0 0 360 66"
            className="h-[68px] w-full rounded-lg border border-slate-200/80 bg-white"
            aria-label="Interactive number line visualization"
          >
            <line x1="20" y1="48" x2="340" y2="48" stroke="#CBD5E1" strokeWidth="2" />
            {[-12, -8, -4, 0, 4, 8, 12, 16].map((tick) => {
              const tx = toX(tick);
              return (
                <g key={tick}>
                  <line
                    x1={tx}
                    y1={tick === 0 ? 40 : 44}
                    x2={tx}
                    y2={tick === 0 ? 56 : 52}
                    stroke={tick === 0 ? '#64748B' : '#94A3B8'}
                    strokeWidth={tick === 0 ? 2 : 1}
                  />
                  <text
                    x={tx}
                    y="66"
                    textAnchor="middle"
                    className="fill-slate-500 text-[9px] font-mono"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}
            {/* Start point a */}
            <circle cx={toX(a)} cy="48" r="5" fill="#64748B" />
            {/* Jump arc to result */}
            {state.result !== null && (
              <>
                <path
                  d={`M ${toX(a)} 43 Q ${(toX(a) + toX(state.result)) / 2} 10 ${toX(state.result)} 43`}
                  fill="none"
                  stroke="#2563EB"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                <circle cx={toX(state.result)} cy="48" r="6" fill="#2563EB" />
                <text
                  x={toX(state.result)}
                  y="24"
                  textAnchor="middle"
                  className="fill-blue-700 text-[10px] font-mono font-semibold"
                >
                  {state.resultText}
                </text>
              </>
            )}
          </svg>
        </div>
      ) : (
        <div className="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex flex-wrap gap-1.5">
            {pemdasStages.map((st, i) => (
              <button
                key={st.rule}
                type="button"
                onClick={() => setPemdasStep(i)}
                className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                  pemdasStep === i
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {st.rule}
              </button>
            ))}
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-2.5 font-mono text-sm text-slate-900">
            <div className="text-xs text-slate-500">Current expression</div>
            <div className="mt-0.5 font-semibold">{pemdasStages[pemdasStep].expr}</div>
            <div className="mt-1.5 text-xs text-blue-700">
              Evaluate: {pemdasStages[pemdasStep].highlight} →{' '}
              <span className="font-semibold text-emerald-700">
                {pemdasStages[pemdasStep].next}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 2. ALGEBRA & GEOMETRY: Balance Scale + Right Triangle Explorer */
function AlgebraGeometryLab() {
  const [mode, setMode] = useState<'balance' | 'triangle'>('balance');
  const [xVal, setXVal] = useState(2);
  const [legA, setLegA] = useState(3);
  const [legB, setLegB] = useState(4);

  const lhs = 2 * xVal + 3;
  const rhs = 11;
  const diff = lhs - rhs;
  const tiltDeg = Math.max(-14, Math.min(14, diff * 1.8));
  const isBalanced = diff === 0;

  const tri = computeRightTriangle(legA, legB);
  const scale = 12;
  const baseW = Math.min(180, tri.b * scale);
  const heightH = Math.min(92, tri.a * scale);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setMode('balance')}
          className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
            mode === 'balance'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Equation Balance
        </button>
        <button
          type="button"
          onClick={() => setMode('triangle')}
          className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
            mode === 'triangle'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
          }`}
        >
          Right Triangle
        </button>
      </div>

      {mode === 'balance' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
            <span className="font-mono text-slate-800">
              Test <strong className="text-blue-700">x = {xVal}</strong> in 2x + 3 = 11
            </span>
            <span
              className={`font-mono font-semibold tabular-nums ${
                isBalanced ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              Left: {lhs} {isBalanced ? '= Right: 11 (Balanced!)' : `≠ Right: ${rhs}`}
            </span>
          </div>

          <svg
            viewBox="0 0 360 92"
            className="w-full rounded-lg border border-slate-200/80 bg-white"
            aria-label="Equation balance beam"
          >
            {/* Fulcrum */}
            <polygon points="180,58 166,84 194,84" fill="#CBD5E1" />
            <g transform={`rotate(${tiltDeg} 180 56)`}>
              <line
                x1="70"
                y1="56"
                x2="290"
                y2="56"
                stroke={isBalanced ? '#059669' : '#2563EB'}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <rect
                x="62"
                y="26"
                width="74"
                height="26"
                rx="6"
                fill={isBalanced ? '#ECFDF5' : '#EFF6FF'}
                stroke={isBalanced ? '#10B981' : '#3B82F6'}
              />
              <text
                x="99"
                y="43"
                textAnchor="middle"
                className="fill-slate-900 text-[11px] font-mono font-semibold"
              >
                2x+3 = {lhs}
              </text>
              <rect
                x="224"
                y="26"
                width="74"
                height="26"
                rx="6"
                fill="#F8FAFC"
                stroke="#94A3B8"
              />
              <text
                x="261"
                y="43"
                textAnchor="middle"
                className="fill-slate-900 text-[11px] font-mono font-semibold"
              >
                RHS = {rhs}
              </text>
            </g>
          </svg>

          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            <span className="flex justify-between tabular-nums">
              <span>Slide x to level the beam</span>
              <span className="font-mono font-semibold text-slate-900">x = {xVal}</span>
            </span>
            <input
              type="range"
              min={-2}
              max={10}
              step={1}
              value={xVal}
              onChange={(e) => setXVal(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-blue-600"
            />
          </label>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 items-center">
            <svg
              viewBox="0 0 220 120"
              className="w-full rounded-lg border border-slate-200/80 bg-white"
              aria-label="Interactive right triangle"
            >
              <polygon
                points={`24,104 ${24 + baseW},104 24,${104 - heightH}`}
                fill="#EFF6FF"
                stroke="#2563EB"
                strokeWidth="2.5"
              />
              <rect
                x="24"
                y="94"
                width="10"
                height="10"
                fill="none"
                stroke="#64748B"
                strokeWidth="1.5"
              />
              <text x="12" y={104 - heightH / 2} className="fill-slate-700 text-[10px] font-mono">
                a={tri.a}
              </text>
              <text
                x={24 + baseW / 2}
                y="116"
                textAnchor="middle"
                className="fill-slate-700 text-[10px] font-mono"
              >
                b={tri.b}
              </text>
              <text
                x={32 + baseW / 2}
                y={96 - heightH / 2}
                className="fill-blue-700 text-[10px] font-mono font-semibold"
              >
                c={tri.c}
              </text>
            </svg>
            <div className="space-y-2">
              <label className="flex flex-col gap-1 text-xs text-slate-600">
                <span className="flex justify-between font-mono">
                  <span>Leg a</span>
                  <strong>{legA}</strong>
                </span>
                <input
                  type="range"
                  min={1}
                  max={8}
                  value={legA}
                  onChange={(e) => setLegA(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-blue-600"
                />
              </label>
              <label className="flex flex-col gap-1 text-xs text-slate-600">
                <span className="flex justify-between font-mono">
                  <span>Leg b</span>
                  <strong>{legB}</strong>
                </span>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={legB}
                  onChange={(e) => setLegB(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer accent-blue-600"
                />
              </label>
              <div className="flex flex-wrap gap-3 pt-1 font-mono text-xs tabular-nums text-slate-700">
                <span>c = {tri.c}</span>
                <span>Area = {tri.area}</span>
                <span>∠A = {tri.angleADeg}°</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* 3. EXPONENTIALS: Base & Exponent Growth / Inverse Log Lab */
function ExponentialsLab() {
  const [base, setBase] = useState(2);
  const [exp, setExp] = useState(3);

  const val = Math.pow(base, exp);
  const valStr =
    exp < 0 ? `1/${Math.pow(base, -exp)} (${val.toFixed(3)})` : String(val);

  const barExps = [-1, 0, 1, 2, 3, 4];
  const maxVal = Math.pow(base, 4);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs sm:text-sm tabular-nums">
        <span className="font-semibold text-blue-700">
          {base}^{exp} = {valStr}
        </span>
        <span className="text-slate-600">
          log_{base}({exp < 0 ? `1/${Math.pow(base, -exp)}` : val}) ={' '}
          <strong className="text-emerald-700">{exp}</strong>
        </span>
      </div>

      <div className="flex h-24 items-end gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2">
        {barExps.map((k) => {
          const y = Math.pow(base, k);
          const pct = Math.max(8, Math.min(100, (y / maxVal) * 100));
          const active = k === exp;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setExp(k)}
              className="flex flex-1 flex-col items-center justify-end gap-1 h-full group"
              aria-label={`Set exponent to ${k}`}
            >
              <div
                className={`w-full rounded-t transition-all ${
                  active ? 'bg-blue-600' : 'bg-slate-200 group-hover:bg-slate-300'
                }`}
                style={{ height: `${pct}%` }}
              />
              <span className="font-mono text-[10px] text-slate-600">
                x={k}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Base b</span>
            <strong>{base}</strong>
          </span>
          <input
            type="range"
            min={2}
            max={5}
            step={1}
            value={base}
            onChange={(e) => setBase(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Exponent x</span>
            <strong>{exp}</strong>
          </span>
          <input
            type="range"
            min={-2}
            max={4}
            step={1}
            value={exp}
            onChange={(e) => setExp(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />
        </label>
      </div>
    </div>
  );
}

/* 4. FUNCTIONS: Live Input-Output Curve Machine */
function FunctionsLab() {
  const [x, setX] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(-1);

  const y = (x - h) * (x - h) + k;
  const toSvgX = (vx: number) => 180 + vx * 32;
  const toSvgY = (vy: number) => 92 - vy * 12;

  const curvePath = useMemo(() => {
    const pts: string[] = [];
    for (let sx = -4.5; sx <= 4.5; sx += 0.25) {
      const sy = (sx - h) * (sx - h) + k;
      if (sy >= -3 && sy <= 7.5) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toSvgX(sx).toFixed(1)} ${toSvgY(sy).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  }, [h, k]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span className="text-slate-700">
          f(x) = (x {h >= 0 ? `− ${h}` : `+ ${Math.abs(h)}`})²{' '}
          {k >= 0 ? `+ ${k}` : `− ${Math.abs(k)}`}
        </span>
        <span className="font-semibold text-blue-700">
          f({x}) = {Math.round(y * 100) / 100}
        </span>
      </div>

      <svg
        viewBox="0 0 360 116"
        className="w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="Interactive function curve"
      >
        <line x1="20" y1="92" x2="340" y2="92" stroke="#CBD5E1" strokeWidth="1.5" />
        <line x1="180" y1="8" x2="180" y2="110" stroke="#CBD5E1" strokeWidth="1.5" />
        <path d={curvePath} fill="none" stroke="#2563EB" strokeWidth="2.5" />
        {/* Vertex */}
        <circle cx={toSvgX(h)} cy={toSvgY(k)} r="4" fill="#64748B" />
        {/* Sampled (x, f(x)) */}
        {y >= -2.5 && y <= 7 && (
          <>
            <line
              x1={toSvgX(x)}
              y1="92"
              x2={toSvgX(x)}
              y2={toSvgY(y)}
              stroke="#10B981"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle cx={toSvgX(x)} cy={toSvgY(y)} r="5.5" fill="#059669" />
          </>
        )}
      </svg>

      <div className="grid grid-cols-3 gap-2">
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Input x</span>
            <strong>{x}</strong>
          </span>
          <input
            type="range"
            min={-3}
            max={3}
            step={0.5}
            value={x}
            onChange={(e) => setX(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-emerald-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Shift h</span>
            <strong>{h}</strong>
          </span>
          <input
            type="range"
            min={-2}
            max={2}
            step={1}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Shift k</span>
            <strong>{k}</strong>
          </span>
          <input
            type="range"
            min={-2}
            max={3}
            step={1}
            value={k}
            onChange={(e) => setK(Number(e.target.value))}
            className="h-2 w-full cursor-pointer accent-blue-600"
          />
        </label>
      </div>
    </div>
  );
}

/* 5. TRIGONOMETRY: Interactive Unit Circle Explorer */
function TrigonometryLab() {
  const [deg, setDeg] = useState(45);
  const uc = computeUnitCircleState(deg);
  const cx = 74;
  const cy = 62;
  const r = 46;
  const px = cx + r * uc.cosVal;
  const py = cy - r * uc.sinVal;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[148px_1fr] items-center">
      <svg
        viewBox="0 0 148 124"
        className="mx-auto h-[116px] w-[140px] sm:h-[120px] sm:w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="Interactive unit circle"
      >
        <line x1="16" y1={cy} x2="132" y2={cy} stroke="#E2E8F0" strokeWidth="1.5" />
        <line x1={cx} y1="8" x2={cx} y2="116" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#94A3B8" strokeWidth="1.5" />
        {/* cos (horizontal) */}
        <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#2563EB" strokeWidth="3" />
        {/* sin (vertical) */}
        <line x1={px} y1={cy} x2={px} y2={py} stroke="#059669" strokeWidth="3" />
        {/* radius */}
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#0F172A" strokeWidth="2" />
        <circle cx={px} cy={py} r="4.5" fill="#2563EB" />
      </svg>

      <div className="space-y-2.5">
        <div
          data-testid="trig-lab-readout"
          className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs tabular-nums"
        >
          <span>
            θ = <strong>{uc.degrees}°</strong> ({uc.radiansLabel})
          </span>
          <span className="text-slate-500">{uc.quadrant}</span>
          <span className="text-blue-700">cos θ = {uc.cosVal}</span>
          <span className="text-emerald-700">sin θ = {uc.sinVal}</span>
          <span className="col-span-2 text-slate-700">tan θ = {uc.tanLabel}</span>
        </div>

        <input
          type="range"
          aria-label="Unit circle angle in degrees"
          min={0}
          max={360}
          step={15}
          value={deg}
          onChange={(e) => setDeg(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-blue-600"
        />

        <div className="flex flex-wrap gap-1">
          {[0, 30, 45, 60, 90, 120, 180, 270].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setDeg(preset)}
              className={`min-h-[30px] rounded-md px-2 py-0.5 font-mono text-xs transition-colors ${
                deg === preset
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {preset}°
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* 6. SEQUENCES & SERIES: Term & Partial Sum Explorer */
function SequencesLab() {
  const [mode, setMode] = useState<'arithmetic' | 'geometric'>('arithmetic');
  const [a1, setA1] = useState(2);
  const [step, setStep] = useState(3);
  const [n, setN] = useState(5);

  const safeStep = mode === 'geometric' ? Math.max(1, Math.min(3, step)) : step;
  const seq = computeSequenceTerms(mode, a1, safeStep, n);
  const maxAbs = Math.max(1, ...seq.terms.map((t) => Math.abs(t)));

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {(['arithmetic', 'geometric'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setStep(m === 'geometric' ? 2 : 3);
              }}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium capitalize ${
                mode === m
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="font-mono text-xs tabular-nums text-slate-800">
          a_{n} = <strong className="text-blue-700">{seq.nthTerm}</strong> · S_{n} ={' '}
          <strong className="text-emerald-700">{seq.partialSum}</strong>
        </div>
      </div>

      <div className="flex h-20 items-end gap-1.5 rounded-lg border border-slate-200/80 bg-white px-3 py-2">
        {seq.terms.map((term, idx) => {
          const pct = Math.max(12, (Math.abs(term) / maxAbs) * 100);
          return (
            <div key={idx} className="flex flex-1 flex-col items-center justify-end gap-0.5 h-full">
              <span className="font-mono text-[10px] text-slate-700">{term}</span>
              <div
                className="w-full rounded-t bg-blue-500/80 transition-all"
                style={{ height: `${pct * 0.72}%` }}
              />
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs text-slate-600">
        <label className="flex flex-col gap-1">
          <span className="flex justify-between font-mono">
            <span>a₁</span>
            <strong>{a1}</strong>
          </span>
          <input
            type="range"
            min={1}
            max={6}
            value={a1}
            onChange={(e) => setA1(Number(e.target.value))}
            className="h-2 w-full accent-blue-600"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="flex justify-between font-mono">
            <span>{mode === 'arithmetic' ? 'd' : 'r'}</span>
            <strong>{safeStep}</strong>
          </span>
          <input
            type="range"
            min={mode === 'geometric' ? 1 : -3}
            max={mode === 'geometric' ? 3 : 6}
            value={safeStep}
            onChange={(e) => setStep(Number(e.target.value))}
            className="h-2 w-full accent-blue-600"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="flex justify-between font-mono">
            <span>Terms n</span>
            <strong>{n}</strong>
          </span>
          <input
            type="range"
            min={2}
            max={7}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="h-2 w-full accent-emerald-600"
          />
        </label>
      </div>
    </div>
  );
}

/* 7. COMPLEX NUMBERS: Argand Plane & ×i Rotator */
function ComplexLab() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [turns, setTurns] = useState(0);
  const [showConj, setShowConj] = useState(true);

  const z = computeComplexVector(a, b, turns);
  const cx = 74;
  const cy = 62;
  const scale = 11;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[148px_1fr] items-center">
      <svg
        viewBox="0 0 148 124"
        className="mx-auto h-[116px] w-[140px] sm:h-[120px] sm:w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="Argand complex plane"
      >
        <line x1="12" y1={cy} x2="136" y2={cy} stroke="#CBD5E1" strokeWidth="1.5" />
        <line x1={cx} y1="10" x2={cx} y2="114" stroke="#CBD5E1" strokeWidth="1.5" />
        {showConj && (
          <>
            <line
              x1={cx}
              y1={cy}
              x2={cx + z.conjugateRe * scale}
              y2={cy - z.conjugateIm * scale}
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle
              cx={cx + z.conjugateRe * scale}
              cy={cy - z.conjugateIm * scale}
              r="3.5"
              fill="#64748B"
            />
          </>
        )}
        <line
          x1={cx}
          y1={cy}
          x2={cx + z.re * scale}
          y2={cy - z.im * scale}
          stroke="#2563EB"
          strokeWidth="2.5"
        />
        <circle cx={cx + z.re * scale} cy={cy - z.im * scale} r="4.5" fill="#2563EB" />
      </svg>

      <div className="space-y-2.5">
        <div className="rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs tabular-nums">
          <div>
            z ={' '}
            <strong className="text-blue-700">
              {z.re} {z.im >= 0 ? `+ ${z.im}i` : `− ${Math.abs(z.im)}i`}
            </strong>{' '}
            · |z| = <strong>{z.modulus}</strong>
          </div>
          <div className="mt-0.5 text-slate-500">
            z̄ = {z.conjugateRe}{' '}
            {z.conjugateIm >= 0 ? `+ ${z.conjugateIm}i` : `− ${Math.abs(z.conjugateIm)}i`} ·
            arg = {z.angleDeg}°
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTurns((t) => (t + 1) % 4)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Multiply by i (+90°)</span>
          </button>
          <button
            type="button"
            onClick={() => setShowConj((v) => !v)}
            className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {showConj ? 'Hide z̄' : 'Show z̄'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
          <label className="flex flex-col gap-0.5">
            <span className="font-mono">Re(a): {a}</span>
            <input
              type="range"
              min={-4}
              max={4}
              value={a}
              onChange={(e) => {
                setA(Number(e.target.value));
                setTurns(0);
              }}
              className="h-2 accent-blue-600"
            />
          </label>
          <label className="flex flex-col gap-0.5">
            <span className="font-mono">Im(b): {b}</span>
            <input
              type="range"
              min={-4}
              max={4}
              value={b}
              onChange={(e) => {
                setB(Number(e.target.value));
                setTurns(0);
              }}
              className="h-2 accent-blue-600"
            />
          </label>
        </div>
      </div>
    </div>
  );
}

/* 8. LIMITS: Approach-the-Limit Explorer */
function LimitsLab() {
  const c = 2;
  const [delta, setDelta] = useState(-0.5);
  const x = Math.round((c + delta) * 1000) / 1000;
  // f(x) = (x^2 - 4)/(x - 2) = x + 2 for x != 2
  const fx = Math.round((x + 2) * 1000) / 1000;

  const toSvgX = (vx: number) => 40 + ((vx - 0.5) / 3) * 280;
  const toSvgY = (vy: number) => 96 - ((vy - 2.5) / 3) * 76;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          x = <strong className="text-blue-700">{x}</strong> (approaching c = 2)
        </span>
        <span>
          f(x) = <strong className="text-emerald-700">{fx}</strong> → L = 4
        </span>
      </div>

      <svg
        viewBox="0 0 360 106"
        className="w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="Limit approach graph"
      >
        <line x1="24" y1="92" x2="336" y2="92" stroke="#E2E8F0" strokeWidth="1.5" />
        <line
          x1={toSvgX(0.7)}
          y1={toSvgY(2.7)}
          x2={toSvgX(3.3)}
          y2={toSvgY(5.3)}
          stroke="#2563EB"
          strokeWidth="2.5"
        />
        {/* Removable discontinuity hole at (2, 4) */}
        <circle
          cx={toSvgX(2)}
          cy={toSvgY(4)}
          r="5"
          fill="#FFFFFF"
          stroke="#2563EB"
          strokeWidth="2"
        />
        {/* Current approaching dot */}
        <circle cx={toSvgX(x)} cy={toSvgY(fx)} r="5" fill="#059669" />
      </svg>

      <div className="flex flex-wrap gap-1.5">
        {[-0.5, -0.1, -0.01, 0.01, 0.1, 0.5].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDelta(d)}
            className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs ${
              delta === d
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            c {d < 0 ? `− ${Math.abs(d)}` : `+ ${d}`}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 9. CALCULUS: Tangent Slope & Area Explorer */
function CalculusLab() {
  const [mode, setMode] = useState<'tangent' | 'area'>('tangent');
  const [x, setX] = useState(1.5);
  const [boundB, setBoundB] = useState(3);

  const f = (v: number) => 0.25 * v * v + 0.5;
  const slope = Math.round(0.5 * x * 100) / 100;
  const area = Math.round(((Math.pow(boundB, 3) / 12) + 0.5 * boundB) * 100) / 100;

  const toX = (vx: number) => 36 + (vx / 4) * 288;
  const toY = (vy: number) => 96 - (vy / 5) * 82;

  const path = useMemo(() => {
    const pts: string[] = [];
    for (let sx = 0; sx <= 4; sx += 0.2) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${toX(sx).toFixed(1)} ${toY(f(sx)).toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode('tangent')}
            className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium ${
              mode === 'tangent'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            Derivative Slope
          </button>
          <button
            type="button"
            onClick={() => setMode('area')}
            className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium ${
              mode === 'area'
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            Integral Area
          </button>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-800">
          {mode === 'tangent' ? (
            <>
              f′({x}) = <strong className="text-blue-700">{slope}</strong>
            </>
          ) : (
            <>
              ∫₀^{boundB} f(x)dx = <strong className="text-emerald-700">{area}</strong>
            </>
          )}
        </span>
      </div>

      <svg
        viewBox="0 0 360 108"
        className="w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="Interactive calculus graph"
      >
        <line x1="32" y1="96" x2="332" y2="96" stroke="#CBD5E1" strokeWidth="1.5" />
        <line x1="36" y1="10" x2="36" y2="98" stroke="#CBD5E1" strokeWidth="1.5" />
        {mode === 'area' &&
          Array.from({ length: 8 }, (_, idx) => {
            const w = boundB / 8;
            const left = idx * w;
            const mid = left + w / 2;
            const yTop = toY(f(mid));
            return (
              <rect
                key={idx}
                x={toX(left)}
                y={yTop}
                width={Math.max(1, toX(left + w) - toX(left) - 1)}
                height={96 - yTop}
                fill="#10B981"
                fillOpacity="0.22"
                stroke="#059669"
                strokeWidth="0.8"
              />
            );
          })}
        <path d={path} fill="none" stroke="#2563EB" strokeWidth="2.5" />
        {mode === 'tangent' && (
          <>
            <line
              x1={toX(Math.max(0, x - 1.1))}
              y1={toY(f(x) - slope * Math.min(x, 1.1))}
              x2={toX(Math.min(4, x + 1.1))}
              y2={toY(f(x) + slope * Math.min(4 - x, 1.1))}
              stroke="#059669"
              strokeWidth="2"
            />
            <circle cx={toX(x)} cy={toY(f(x))} r="5" fill="#059669" />
          </>
        )}
      </svg>

      {mode === 'tangent' ? (
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Move tangent point x</span>
            <strong>x = {x}</strong>
          </span>
          <input
            type="range"
            min={0}
            max={4}
            step={0.25}
            value={x}
            onChange={(e) => setX(Number(e.target.value))}
            className="h-2 accent-emerald-600"
          />
        </label>
      ) : (
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Upper integration bound b</span>
            <strong>b = {boundB}</strong>
          </span>
          <input
            type="range"
            min={0.5}
            max={4}
            step={0.5}
            value={boundB}
            onChange={(e) => setBoundB(Number(e.target.value))}
            className="h-2 accent-emerald-600"
          />
        </label>
      )}
    </div>
  );
}

/* 10. LINEAR ALGEBRA: 2D Vector & Determinant Explorer */
function LinearAlgebraLab() {
  const [ux, setUx] = useState(3);
  const [uy, setUy] = useState(1);
  const [vx, setVx] = useState(1);
  const [vy, setVy] = useState(3);

  const vec = computeVector2D([ux, uy], [vx, vy]);
  const ox = 74;
  const oy = 62;
  const s = 12;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[148px_1fr] items-center">
      <svg
        viewBox="0 0 148 124"
        className="mx-auto h-[116px] w-[140px] sm:h-[120px] sm:w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="2D vector plane"
      >
        <line x1="10" y1={oy} x2="138" y2={oy} stroke="#E2E8F0" strokeWidth="1.5" />
        <line x1={ox} y1="10" x2={ox} y2="114" stroke="#E2E8F0" strokeWidth="1.5" />
        {/* Parallelogram area = |det| */}
        <polygon
          points={`${ox},${oy} ${ox + ux * s},${oy - uy * s} ${ox + (ux + vx) * s},${oy - (uy + vy) * s} ${ox + vx * s},${oy - vy * s}`}
          fill="#2563EB"
          fillOpacity="0.12"
        />
        <line x1={ox} y1={oy} x2={ox + ux * s} y2={oy - uy * s} stroke="#2563EB" strokeWidth="2.5" />
        <circle cx={ox + ux * s} cy={oy - uy * s} r="3.5" fill="#2563EB" />
        <line x1={ox} y1={oy} x2={ox + vx * s} y2={oy - vy * s} stroke="#059669" strokeWidth="2.5" />
        <circle cx={ox + vx * s} cy={oy - vy * s} r="3.5" fill="#059669" />
      </svg>

      <div className="space-y-2">
        <div className="rounded-lg border border-slate-200 bg-white p-2 font-mono text-xs tabular-nums">
          <div>
            <span className="text-blue-700">u=({ux},{uy})</span> ·{' '}
            <span className="text-emerald-700">v=({vx},{vy})</span>
          </div>
          <div className="mt-0.5 text-slate-700">
            u·v = <strong>{vec.dot}</strong>
            {vec.isOrthogonal ? ' (90° orthogonal!)' : ''} · |det| = <strong>{vec.area}</strong>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-600">
          <label className="flex flex-col">
            <span className="font-mono">uₓ: {ux}</span>
            <input type="range" min={-3} max={4} value={ux} onChange={(e) => setUx(Number(e.target.value))} className="h-1.5 accent-blue-600" />
          </label>
          <label className="flex flex-col">
            <span className="font-mono">uᵧ: {uy}</span>
            <input type="range" min={-3} max={4} value={uy} onChange={(e) => setUy(Number(e.target.value))} className="h-1.5 accent-blue-600" />
          </label>
          <label className="flex flex-col">
            <span className="font-mono">vₓ: {vx}</span>
            <input type="range" min={-3} max={4} value={vx} onChange={(e) => setVx(Number(e.target.value))} className="h-1.5 accent-emerald-600" />
          </label>
          <label className="flex flex-col">
            <span className="font-mono">vᵧ: {vy}</span>
            <input type="range" min={-3} max={4} value={vy} onChange={(e) => setVy(Number(e.target.value))} className="h-1.5 accent-emerald-600" />
          </label>
        </div>
      </div>
    </div>
  );
}

/* 11. PROBABILITY & STATISTICS: Trial Simulator + Data Stats */
function ProbabilityStatsLab() {
  const [mode, setMode] = useState<'trials' | 'stats'>('trials');
  const [prob, setProb] = useState(0.5);
  const [trials, setTrials] = useState(0);
  const [hits, setHits] = useState(0);
  const [data, setData] = useState([2, 5, 6, 8, 9]);

  const runTrials = (count: number) => {
    let addedHits = 0;
    for (let i = 0; i < count; i++) {
      if (Math.random() < prob) addedHits++;
    }
    setTrials((t) => t + count);
    setHits((h) => h + addedHits);
  };

  const empirical = trials > 0 ? Math.round((hits / trials) * 1000) / 1000 : 0;
  const stats = computeStatsSummary(data);

  return (
    <div className="space-y-2.5">
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={() => setMode('trials')}
          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium ${
            mode === 'trials'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Live Trial Simulator
        </button>
        <button
          type="button"
          onClick={() => setMode('stats')}
          className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-medium ${
            mode === 'stats'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-white text-slate-700'
          }`}
        >
          Dataset Mean &amp; Spread
        </button>
      </div>

      {mode === 'trials' ? (
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
            <span>Target p = {prob.toFixed(2)}</span>
            <span>
              Hits: <strong>{hits}/{trials}</strong> ({(empirical * 100).toFixed(1)}%)
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full bg-blue-600 transition-all duration-200"
              style={{ width: `${Math.min(100, empirical * 100)}%` }}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runTrials(10)}
              className="min-h-[34px] rounded-lg bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
            >
              Run 10 trials
            </button>
            <button
              type="button"
              onClick={() => runTrials(50)}
              className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Run 50
            </button>
            <button
              type="button"
              onClick={() => {
                setTrials(0);
                setHits(0);
              }}
              className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Reset
            </button>
            <label className="ml-auto flex items-center gap-2 text-xs font-mono text-slate-600">
              <span>p:</span>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.1}
                value={prob}
                onChange={(e) => setProb(Number(e.target.value))}
                className="w-20 accent-blue-600"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums text-slate-800">
            <span>Mean: <strong className="text-blue-700">{stats.mean}</strong></span>
            <span>Median: <strong className="text-emerald-700">{stats.median}</strong></span>
            <span>SD: <strong>{stats.stdDev}</strong></span>
          </div>
          <div className="grid grid-cols-5 gap-2">
            {data.map((v, i) => (
              <label key={i} className="flex flex-col items-center gap-1 text-xs font-mono text-slate-600">
                <span>x{i + 1}={v}</span>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={v}
                  onChange={(e) => {
                    const next = [...data];
                    next[i] = Number(e.target.value);
                    setData(next);
                  }}
                  className="w-full accent-blue-600"
                />
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
