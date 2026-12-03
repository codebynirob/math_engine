import { useMemo, useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCw } from 'lucide-react';
import {
  evaluateFunctionAtX,
  type ProblemLabContext,
} from '../../utils/problemLabParser';
import { gcd, lcm } from '../../utils/generatorHelpers';
import { computeStatsSummary } from '../../utils/interactiveLab';

interface ProblemBoundLabsProps {
  context: Exclude<ProblemLabContext, { kind: 'generic_topic_lab' }>;
}

export function ProblemBoundLabs({ context }: ProblemBoundLabsProps) {
  switch (context.kind) {
    case 'ops_precedence':
      return <OpsPrecedenceLab context={context} />;
    case 'ops_fractions':
      return <OpsFractionsLab context={context} />;
    case 'ops_arithmetic_pair':
      return <OpsArithmeticPairLab context={context} />;
    case 'ops_percent':
      return <OpsPercentLab context={context} />;
    case 'ops_modulo':
      return <OpsModuloLab context={context} />;
    case 'alg_balance':
      return <AlgBalanceLab context={context} />;
    case 'alg_angles':
      return <AlgAnglesLab context={context} />;
    case 'alg_geometry_shape':
      return <AlgGeometryShapeLab context={context} />;
    case 'alg_two_points':
      return <AlgTwoPointsLab context={context} />;
    case 'exp_power_match':
      return <ExpPowerMatchLab context={context} />;
    case 'exp_rule_factors':
      return <ExpRuleFactorsLab context={context} />;
    case 'func_machine':
      return <FuncMachineLab context={context} />;
    case 'trig_right_triangle':
      return <TrigRightTriangleLab context={context} />;
    case 'trig_unit_circle':
      return <TrigUnitCircleGuidedLab context={context} />;
    case 'trig_wave':
      return <TrigWaveLab context={context} />;
    case 'seq_terms':
      return <SeqTermsLab context={context} />;
    case 'seq_sigma':
      return <SeqSigmaLab context={context} />;
    case 'complex_argand':
      return <ComplexArgandLab context={context} />;
    case 'complex_i_power':
      return <ComplexIPowerLab context={context} />;
    case 'limit_probe':
      return <LimitProbeLab context={context} />;
    case 'calc_curve':
      return <CalcCurveLab context={context} />;
    case 'lin_vectors':
      return <LinVectorsLab context={context} />;
    case 'lin_matrix2x2':
      return <LinMatrix2x2Lab context={context} />;
    case 'prob_marbles':
      return <ProbMarblesLab context={context} />;
    case 'prob_dataset':
      return <ProbDatasetLab context={context} />;
    case 'prob_die':
      return <ProbDieLab context={context} />;
  }
}

/* 1A. Operations: Interactive First-Step Precedence Guide */
function OpsPrecedenceLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'ops_precedence' }>;
}) {
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const picked = pickedIndex !== null ? context.steps[pickedIndex] : null;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
        <span className="text-xs text-slate-500">Which part should you evaluate first?</span>
        <span className="font-mono text-sm font-semibold text-slate-900">
          {picked?.correctFirst && picked.reducedExpr
            ? `${context.displayExpr}  →  ${picked.reducedExpr}`
            : context.displayExpr}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {context.steps.map((step, i) => {
          const isPicked = pickedIndex === i;
          return (
            <button
              key={step.label}
              type="button"
              onClick={() => setPickedIndex(i)}
              className={`min-h-[38px] flex-1 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                isPicked
                  ? step.correctFirst
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-900'
                    : 'border-amber-500 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/40'
              }`}
            >
              {step.label}
            </button>
          );
        })}
      </div>

      {picked && (
        <div
          data-testid="ops-prec-feedback"
          className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${
            picked.correctFirst
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
              : 'border-amber-200 bg-amber-50/70 text-amber-900'
          }`}
        >
          {picked.correctFirst ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          ) : (
            <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          )}
          <span>{picked.feedback}</span>
        </div>
      )}
    </div>
  );
}

/* 1B. Operations: Visual Fraction Strip Explorer */
function OpsFractionsLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'ops_fractions' }>;
}) {
  const [matchDenom, setMatchDenom] = useState(false);
  const commonD = lcm(Math.max(1, Math.abs(context.d1)), Math.max(1, Math.abs(context.d2)));
  const needsMatch = context.d1 !== context.d2 && (context.op === '+' || context.op === '-');

  const d1Display = matchDenom && needsMatch ? commonD : context.d1;
  const n1Display = matchDenom && needsMatch ? context.n1 * (commonD / context.d1) : context.n1;
  const d2Display = matchDenom && needsMatch ? commonD : context.d2;
  const n2Display = matchDenom && needsMatch ? context.n2 * (commonD / context.d2) : context.n2;

  const opSym = context.op === '*' ? '×' : context.op === '/' ? '÷' : context.op;

  const renderStrip = (num: number, den: number, colorClass: string, label: string) => {
    const safeDen = Math.min(18, Math.max(1, den));
    const safeNum = Math.min(safeDen, Math.max(0, num));
    return (
      <div className="space-y-1">
        <div className="flex justify-between font-mono text-xs text-slate-700">
          <span>{label}</span>
          <strong>
            {num}/{den}
          </strong>
        </div>
        <div className="flex h-6 w-full overflow-hidden rounded-md border border-slate-300 bg-white">
          {Array.from({ length: safeDen }, (_, idx) => (
            <div
              key={idx}
              className={`flex-1 border-r last:border-r-0 border-slate-200 transition-colors ${
                idx < safeNum ? colorClass : 'bg-white'
              }`}
            />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>
          Visual strips for{' '}
          <strong className="font-mono text-slate-900">
            {context.n1}/{context.d1} {opSym} {context.n2}/{context.d2}
          </strong>
        </span>
        {needsMatch && (
          <button
            type="button"
            onClick={() => setMatchDenom((v) => !v)}
            className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
              matchDenom
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {matchDenom ? `Aligned to /${commonD}` : `Align to common /${commonD}`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {renderStrip(n1Display, d1Display, 'bg-blue-500/80', 'First fraction')}
        {renderStrip(n2Display, d2Display, 'bg-emerald-500/80', 'Second fraction')}
      </div>

      {context.op === '/' && (
        <p className="text-xs text-slate-600">
          Tip: Dividing by <strong className="font-mono">{context.n2}/{context.d2}</strong> is the
          same as multiplying by its reciprocal{' '}
          <strong className="font-mono text-blue-700">
            {context.d2}/{context.n2}
          </strong>
          .
        </p>
      )}
    </div>
  );
}

/* 1C. Operations: Place-Value / Equal-Groups Breakdown */
function OpsArithmeticPairLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'ops_arithmetic_pair' }>;
}) {
  const [showSplit, setShowSplit] = useState(false);
  const [groups, setGroups] = useState(2);

  if (context.op === '/') {
    const product = groups * context.b;
    const isMatch = product === context.a;
    return (
      <div className="space-y-2.5" data-testid="problem-bound-lab">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
          <span>
            Test how many groups of <strong>{context.b}</strong> make <strong>{context.a}</strong>:
          </span>
          <span className={isMatch ? 'font-semibold text-emerald-700' : 'text-blue-700 font-semibold'}>
            {groups} × {context.b} = {product} {isMatch ? '✓ Exact match!' : `(target ${context.a})`}
          </span>
        </div>
        <label className="flex flex-col gap-1 text-xs text-slate-600">
          <span className="flex justify-between font-mono">
            <span>Slide number of groups</span>
            <strong>{groups} groups</strong>
          </span>
          <input
            type="range"
            min={1}
            max={Math.max(12, Math.ceil(Math.abs(context.a) / Math.max(1, Math.abs(context.b))) + 3)}
            value={groups}
            onChange={(e) => setGroups(Number(e.target.value))}
            className="h-2 w-full accent-blue-600"
          />
        </label>
      </div>
    );
  }

  const aTens = Math.trunc(context.a / 10) * 10;
  const aOnes = context.a - aTens;
  const bTens = Math.trunc(context.b / 10) * 10;
  const bOnes = context.b - bTens;
  const opSym = context.op === '*' ? '×' : context.op;

  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
        <span className="font-mono font-semibold text-slate-900">
          {context.a} {opSym} {context.b}
        </span>
        <button
          type="button"
          onClick={() => setShowSplit((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          {showSplit ? 'Hide place-value split' : 'Split into tens & ones'}
        </button>
      </div>
      {showSplit && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 font-mono text-xs">
          <div className="rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-slate-800">
            Tens: <strong>{aTens}</strong> {opSym} <strong>{bTens}</strong>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2 text-slate-800">
            Ones: <strong>{aOnes}</strong> {opSym} <strong>{bOnes}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

/* 1D. Operations: Interactive Percent Scale */
function OpsPercentLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'ops_percent' }>;
}) {
  const [sliderPct, setSliderPct] = useState(10);
  const currentVal = Math.round(((sliderPct * context.base) / 100) * 100) / 100;
  const isTarget = sliderPct === context.percent;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>Base = {context.base} (10% = {context.base / 10})</span>
        <span className={isTarget ? 'font-semibold text-emerald-700' : 'font-semibold text-blue-700'}>
          {sliderPct}% of {context.base} = {currentVal}
        </span>
      </div>
      <div className="h-4 w-full overflow-hidden rounded-md border border-slate-200 bg-white">
        <div
          className={`h-full transition-all ${isTarget ? 'bg-emerald-500' : 'bg-blue-500'}`}
          style={{ width: `${sliderPct}%` }}
        />
      </div>
      <label className="flex flex-col gap-1 text-xs text-slate-600">
        <span className="flex justify-between font-mono">
          <span>Slide percentage to {context.percent}%</span>
          <strong>{sliderPct}%</strong>
        </span>
        <input
          type="range"
          min={5}
          max={100}
          step={5}
          value={sliderPct}
          onChange={(e) => setSliderPct(Number(e.target.value))}
          className="h-2 w-full accent-blue-600"
        />
      </label>
    </div>
  );
}

/* 1E. Operations: Modulo Multiple Hopper */
function OpsModuloLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'ops_modulo' }>;
}) {
  const [mult, setMult] = useState(1);
  const product = mult * context.modulus;
  const leftover = context.dividend - product;
  const isValidRem = leftover >= 0 && leftover < context.modulus;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          {context.modulus} × {mult} = <strong>{product}</strong>
        </span>
        <span className={isValidRem ? 'font-semibold text-emerald-700' : 'text-slate-700'}>
          {context.dividend} − {product} = <strong>{leftover}</strong>
          {isValidRem ? ' (valid remainder!)' : ''}
        </span>
      </div>
      <label className="flex flex-col gap-1 text-xs text-slate-600">
        <span className="flex justify-between font-mono">
          <span>Hop by multiples of {context.modulus} up to {context.dividend}</span>
          <strong>×{mult}</strong>
        </span>
        <input
          type="range"
          min={1}
          max={Math.ceil(context.dividend / context.modulus) + 1}
          value={mult}
          onChange={(e) => setMult(Number(e.target.value))}
          className="h-2 w-full accent-blue-600"
        />
      </label>
    </div>
  );
}

/* 2A. Algebra: Problem-Bound Equation Balance Scale */
function AlgBalanceLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'alg_balance' }>;
}) {
  const startX =
    context.solutionX !== null && Math.abs(context.solutionX - 1) > 0.5 ? 1 : 0;
  const [xVal, setXVal] = useState(startX);

  const lhs = context.lhsA * xVal + context.lhsB;
  const rhs = context.rhsA * xVal + context.rhsB;
  const diff = lhs - rhs;
  const isBalanced = Math.abs(diff) < 1e-6;
  const tiltDeg = Math.max(-13, Math.min(13, diff * 1.4));

  const minX = Math.min(-4, Math.floor((context.solutionX ?? 0) - 5));
  const maxX = Math.max(10, Math.ceil((context.solutionX ?? 5) + 4));

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs">
        <span className="font-mono text-slate-800">
          Testing <strong className="text-blue-700">x = {xVal}</strong> in{' '}
          <strong className="text-slate-900">{context.equationLabel}</strong>
        </span>
        <span
          data-testid="alg-balance-readout"
          className={`font-mono font-semibold tabular-nums ${
            isBalanced ? 'text-emerald-700' : 'text-amber-700'
          }`}
        >
          Left = {lhs} {isBalanced ? `= Right (${rhs}) ✓ Balanced!` : `≠ Right (${rhs})`}
        </span>
      </div>

      <svg
        viewBox="0 0 360 80"
        className="h-[80px] w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label="Interactive equation balance beam"
      >
        <polygon points="180,52 167,74 193,74" fill="#CBD5E1" />
        <g transform={`rotate(${tiltDeg} 180 50)`}>
          <line
            x1="64"
            y1="50"
            x2="296"
            y2="50"
            stroke={isBalanced ? '#059669' : '#2563EB'}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <rect
            x="56"
            y="20"
            width="86"
            height="26"
            rx="6"
            fill={isBalanced ? '#ECFDF5' : '#EFF6FF'}
            stroke={isBalanced ? '#10B981' : '#3B82F6'}
          />
          <text
            x="99"
            y="37"
            textAnchor="middle"
            className="fill-slate-900 text-[11px] font-mono font-semibold"
          >
            LHS = {lhs}
          </text>
          <rect
            x="218"
            y="20"
            width="86"
            height="26"
            rx="6"
            fill="#F8FAFC"
            stroke="#94A3B8"
          />
          <text
            x="261"
            y="37"
            textAnchor="middle"
            className="fill-slate-900 text-[11px] font-mono font-semibold"
          >
            RHS = {rhs}
          </text>
        </g>
      </svg>

      <label className="flex flex-col gap-1 text-xs text-slate-600">
        <span className="flex justify-between font-mono">
          <span>Slide x until both sides balance</span>
          <strong>x = {xVal}</strong>
        </span>
        <input
          type="range"
          min={minX}
          max={maxX}
          step={1}
          value={xVal}
          onChange={(e) => setXVal(Number(e.target.value))}
          className="h-2 w-full cursor-pointer accent-blue-600"
        />
      </label>
    </div>
  );
}

/* 2B. Algebra/Geometry: Angle Sum Explorer */
function AlgAnglesLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'alg_angles' }>;
}) {
  const knownSum = context.knownAngles.reduce((a, b) => a + b, 0);
  const [guess, setGuess] = useState(30);
  const total = knownSum + guess;
  const isExact = total === context.targetSum;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          {context.knownAngles.map((a) => `${a}°`).join(' + ')} +{' '}
          <strong className="text-blue-700">{guess}°</strong> ={' '}
          <strong className={isExact ? 'text-emerald-700' : 'text-amber-700'}>
            {total}°
          </strong>
        </span>
        <span className="text-slate-500">Target: {context.targetSum}°</span>
      </div>

      <div className="flex h-4 w-full overflow-hidden rounded-md border border-slate-200 bg-white">
        {context.knownAngles.map((a, idx) => (
          <div
            key={idx}
            className={idx === 0 ? 'bg-slate-600' : 'bg-slate-400'}
            style={{ width: `${(a / context.targetSum) * 100}%` }}
            title={`${a}°`}
          />
        ))}
        <div
          className={isExact ? 'bg-emerald-500 transition-all' : 'bg-blue-500 transition-all'}
          style={{ width: `${Math.min(100, (guess / context.targetSum) * 100)}%` }}
        />
      </div>

      <label className="flex flex-col gap-1 text-xs text-slate-600">
        <span className="flex justify-between font-mono">
          <span>Adjust unknown angle to reach {context.targetSum}°</span>
          <strong>{guess}°</strong>
        </span>
        <input
          type="range"
          min={5}
          max={165}
          step={1}
          value={guess}
          onChange={(e) => setGuess(Number(e.target.value))}
          className="h-2 w-full accent-blue-600"
        />
      </label>
    </div>
  );
}

/* 2C. Algebra/Geometry: Exact Shape Visualizer with Formula Toggles */
function AlgGeometryShapeLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'alg_geometry_shape' }>;
}) {
  const [showOverlay, setShowOverlay] = useState(false);

  if (context.shape === 'rectangle') {
    const { width, height } = context.dims;
    return (
      <div className="space-y-2.5" data-testid="problem-bound-lab">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-slate-700">
            Rectangle: width = <strong>{width}</strong>, height = <strong>{height}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {showOverlay
              ? 'Hide guide'
              : context.metricLabel === 'perimeter'
                ? 'Highlight all 4 sides'
                : 'Show unit grid'}
          </button>
        </div>
        <svg viewBox="0 0 280 96" className="h-[88px] w-full rounded-lg border border-slate-200/80 bg-white">
          <rect
            x="64"
            y="16"
            width="152"
            height="60"
            fill="#EFF6FF"
            stroke={showOverlay && context.metricLabel === 'perimeter' ? '#059669' : '#2563EB'}
            strokeWidth={showOverlay && context.metricLabel === 'perimeter' ? '3.5' : '2'}
          />
          {showOverlay &&
            context.metricLabel === 'area' &&
            Array.from({ length: Math.min(10, width - 1) }, (_, i) => (
              <line
                key={`v${i}`}
                x1={64 + ((i + 1) * 152) / Math.min(11, width)}
                y1="16"
                x2={64 + ((i + 1) * 152) / Math.min(11, width)}
                y2="76"
                stroke="#93C5FD"
                strokeWidth="1"
              />
            ))}
          {showOverlay &&
            context.metricLabel === 'area' &&
            Array.from({ length: Math.min(8, height - 1) }, (_, i) => (
              <line
                key={`h${i}`}
                x1="64"
                y1={16 + ((i + 1) * 60) / Math.min(9, height)}
                x2="216"
                y2={16 + ((i + 1) * 60) / Math.min(9, height)}
                stroke="#93C5FD"
                strokeWidth="1"
              />
            ))}
          <text x="140" y="12" textAnchor="middle" className="fill-slate-800 text-[11px] font-mono font-semibold">
            w = {width}
          </text>
          <text x="48" y="50" textAnchor="middle" className="fill-slate-800 text-[11px] font-mono font-semibold">
            h = {height}
          </text>
          {showOverlay && context.metricLabel === 'perimeter' && (
            <>
              <text x="140" y="90" textAnchor="middle" className="fill-emerald-700 text-[11px] font-mono font-semibold">
                w = {width}
              </text>
              <text x="234" y="50" textAnchor="middle" className="fill-emerald-700 text-[11px] font-mono font-semibold">
                h = {height}
              </text>
            </>
          )}
        </svg>
      </div>
    );
  }

  if (context.shape === 'triangle') {
    const { base, height } = context.dims;
    return (
      <div className="space-y-2.5" data-testid="problem-bound-lab">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-slate-700">
            Triangle: base = <strong>{base}</strong>, height = <strong>{height}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {showOverlay ? 'Hide enclosing box' : 'Compare to ½ rectangle'}
          </button>
        </div>
        <svg viewBox="0 0 280 96" className="h-[88px] w-full rounded-lg border border-slate-200/80 bg-white">
          {showOverlay && (
            <rect
              x="60"
              y="16"
              width="160"
              height="64"
              fill="#F1F5F9"
              stroke="#94A3B8"
              strokeDasharray="4 3"
            />
          )}
          <polygon points="60,80 220,80 120,16" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2.5" />
          <line x1="120" y1="16" x2="120" y2="80" stroke="#059669" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="140" y="93" textAnchor="middle" className="fill-slate-800 text-[11px] font-mono font-semibold">
            base = {base}
          </text>
          <text x="132" y="52" className="fill-emerald-700 text-[11px] font-mono font-semibold">
            h = {height}
          </text>
        </svg>
      </div>
    );
  }

  if (context.shape === 'right_triangle') {
    const { a, b } = context.dims;
    return (
      <div className="space-y-2" data-testid="problem-bound-lab">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-slate-700">
            Right triangle legs: <strong>{a}</strong> and <strong>{b}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {showOverlay ? 'Hide squares' : 'Show a² + b²'}
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-white px-4 py-2.5 font-mono text-xs">
          <span>a = {a}, b = {b}, c = ?</span>
          {showOverlay && (
            <span className="text-blue-700 font-semibold">
              a² + b² = {a * a} + {b * b} = {a * a + b * b} → c = √{a * a + b * b}
            </span>
          )}
        </div>
      </div>
    );
  }

  if (context.shape === 'circle') {
    const { r } = context.dims;
    return (
      <div className="space-y-2" data-testid="problem-bound-lab">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-slate-700">
            Circle with radius <strong>r = {r}</strong>
          </span>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            {showOverlay ? 'Hide formula guide' : 'Highlight formula'}
          </button>
        </div>
        <div className="flex items-center gap-4 rounded-lg border border-slate-200/80 bg-white px-4 py-2">
          <svg viewBox="0 0 80 80" className="h-[64px] w-[64px] shrink-0">
            <circle
              cx="40"
              cy="40"
              r="30"
              fill={showOverlay && context.metricLabel === 'area' ? '#DBEAFE' : '#F8FAFC'}
              stroke={showOverlay && context.metricLabel === 'circumference' ? '#059669' : '#2563EB'}
              strokeWidth="3"
            />
            <line x1="40" y1="40" x2="70" y2="40" stroke="#0F172A" strokeWidth="2" />
            <text x="53" y="36" textAnchor="middle" className="fill-slate-900 text-[10px] font-mono font-semibold">
              r={r}
            </text>
          </svg>
          <div className="font-mono text-xs text-slate-700 space-y-1">
            <div>Radius r = {r} · Diameter d = {2 * r}</div>
            {showOverlay && (
              <div className="text-blue-700 font-semibold">
                {context.metricLabel === 'circumference'
                  ? `C = 2πr = 2 · ${r} · π`
                  : `A = πr² = π · (${r})²`}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Trapezoid
  const { b1, b2, h } = context.dims;
  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-mono text-slate-700">
          Trapezoid: b₁ = {b1}, b₂ = {b2}, h = {h}
        </span>
        <button
          type="button"
          onClick={() => setShowOverlay((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700"
        >
          {showOverlay ? 'Hide average base' : 'Show average base'}
        </button>
      </div>
      {showOverlay && (
        <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-3 py-2 font-mono text-xs text-blue-900">
          Average base = ({b1} + {b2}) / 2 = {(b1 + b2) / 2}, then multiply by height {h}.
        </div>
      )}
    </div>
  );
}

/* 2D. Algebra/Geometry: Two Points (Slope / Distance / Midpoint) */
function AlgTwoPointsLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'alg_two_points' }>;
}) {
  const [showDeltas, setShowDeltas] = useState(false);
  const dx = context.p2[0] - context.p1[0];
  const dy = context.p2[1] - context.p1[1];

  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
        <span className="font-mono text-slate-800">
          P₁({context.p1[0]}, {context.p1[1]}) → P₂({context.p2[0]}, {context.p2[1]})
        </span>
        <button
          type="button"
          onClick={() => setShowDeltas((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100"
        >
          {showDeltas ? 'Hide Δx & Δy' : 'Show rise (Δy) & run (Δx)'}
        </button>
      </div>
      {showDeltas && (
        <div className="grid grid-cols-2 gap-2 font-mono text-xs">
          <div className="rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 text-blue-900">
            Run Δx = {context.p2[0]} − {context.p1[0]} = <strong>{dx}</strong>
          </div>
          <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2 text-emerald-900">
            Rise Δy = {context.p2[1]} − {context.p1[1]} = <strong>{dy}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

/* 3A. Exponentials: Exact Base Power Matcher */
function ExpPowerMatchLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'exp_power_match' }>;
}) {
  const [exp, setExp] = useState(1);
  const val = Math.pow(context.base, exp);
  const maxExp = Math.max(5, (context.targetExp ?? 4) + 1);
  const isTarget =
    context.mode === 'solve_x'
      ? val === context.targetValue
      : exp === context.targetExp;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          {context.base}^{exp} ={' '}
          <strong className={isTarget ? 'text-emerald-700' : 'text-blue-700'}>
            {val}
          </strong>
        </span>
        {context.mode === 'solve_x' && (
          <span className="text-slate-600">
            Target: <strong>{context.targetValue}</strong>
            {isTarget ? ' ✓ Match!' : ''}
          </span>
        )}
      </div>

      <div className="flex gap-1.5">
        {Array.from({ length: maxExp }, (_, idx) => {
          const k = idx + 1;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setExp(k)}
              className={`min-h-[36px] flex-1 rounded-lg border font-mono text-xs font-semibold transition-colors ${
                exp === k
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {context.base}^{k}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 3B. Exponentials: Factor Expansion Strip */
function ExpRuleFactorsLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'exp_rule_factors' }>;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-mono text-slate-800">
          {context.rule === 'product'
            ? `x^${context.m} · x^${context.n}`
            : `x^${context.m} / x^${context.n}`}
        </span>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100"
        >
          {expanded ? 'Hide factors' : 'Expand factors of x'}
        </button>
      </div>
      {expanded && (
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs space-y-1">
          <div className="text-blue-700">
            Top ({context.m}): {Array.from({ length: Math.min(10, context.m) }, () => 'x').join(' · ')}
          </div>
          <div className="text-emerald-700">
            {context.rule === 'product' ? 'Multiply by' : 'Cancel'} ({context.n}):{' '}
            {Array.from({ length: Math.min(10, context.n) }, () => 'x').join(' · ')}
          </div>
        </div>
      )}
    </div>
  );
}

/* 4. Functions: Exact f(x) Probe Machine */
function FuncMachineLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'func_machine' }>;
}) {
  const startX = context.testX === 0 ? 1 : 0;
  const [xVal, setXVal] = useState(startX);
  const yVal = useMemo(
    () => evaluateFunctionAtX(context.exprLatex, xVal),
    [context.exprLatex, xVal],
  );

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span className="truncate text-slate-700">f(x) = {context.exprLatex}</span>
        <span className="font-semibold text-blue-700">
          f({xVal}) = {yVal !== null ? Math.round(yVal * 1000) / 1000 : '—'}
        </span>
      </div>
      <label className="flex flex-col gap-1 text-xs text-slate-600">
        <span className="flex justify-between font-mono">
          <span>Slide input x to test this function</span>
          <strong>x = {xVal}</strong>
        </span>
        <input
          type="range"
          min={-5}
          max={8}
          step={1}
          value={xVal}
          onChange={(e) => setXVal(Number(e.target.value))}
          className="h-2 w-full accent-blue-600"
        />
      </label>
    </div>
  );
}

/* 5A. Trigonometry: Exact Right Triangle SOH-CAH-TOA Explorer */
function TrigRightTriangleLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'trig_right_triangle' }>;
}) {
  const [ratio, setRatio] = useState<'none' | 'sin' | 'cos' | 'tan'>('none');

  const oppActive = ratio === 'sin' || ratio === 'tan';
  const adjActive = ratio === 'cos' || ratio === 'tan';
  const hypActive = ratio === 'sin' || ratio === 'cos';

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[176px_1fr] items-center" data-testid="problem-bound-lab">
      <svg
        viewBox="0 0 176 112"
        className="mx-auto h-[108px] w-[170px] sm:w-full rounded-lg border border-slate-200/80 bg-white"
        aria-label={`Right triangle with opposite ${context.opposite}, adjacent ${context.adjacent}, hypotenuse ${context.hypotenuse}`}
      >
        {/* Base triangle fill */}
        <polygon points="24,94 146,94 146,20" fill="#F8FAFC" />
        {/* Right-angle marker */}
        <rect x="136" y="84" width="10" height="10" fill="none" stroke="#94A3B8" strokeWidth="1.5" />
        {/* Angle theta arc */}
        <path d="M 48 94 A 24 24 0 0 0 44 82" fill="none" stroke="#2563EB" strokeWidth="2" />
        <text x="52" y="88" className="fill-blue-700 text-[10px] font-semibold">θ</text>
        {/* Adjacent (bottom) */}
        <line
          x1="24"
          y1="94"
          x2="146"
          y2="94"
          stroke={adjActive ? '#2563EB' : '#64748B'}
          strokeWidth={adjActive ? '4' : '2'}
        />
        {/* Opposite (right vertical) */}
        <line
          x1="146"
          y1="94"
          x2="146"
          y2="20"
          stroke={oppActive ? '#059669' : '#64748B'}
          strokeWidth={oppActive ? '4' : '2'}
        />
        {/* Hypotenuse */}
        <line
          x1="24"
          y1="94"
          x2="146"
          y2="20"
          stroke={hypActive ? '#D97706' : '#0F172A'}
          strokeWidth={hypActive ? '4' : '2'}
        />
        <text x="85" y="107" textAnchor="middle" className={`text-[10px] font-mono font-semibold ${adjActive ? 'fill-blue-700' : 'fill-slate-600'}`}>
          adj = {context.adjacent}
        </text>
        <text x="152" y="60" className={`text-[10px] font-mono font-semibold ${oppActive ? 'fill-emerald-700' : 'fill-slate-600'}`}>
          opp={context.opposite}
        </text>
        <text x="74" y="48" textAnchor="middle" className={`text-[10px] font-mono font-semibold ${hypActive ? 'fill-amber-700' : 'fill-slate-700'}`}>
          hyp = {context.hypotenuse}
        </text>
      </svg>

      <div className="space-y-2">
        <p className="text-xs text-slate-600">
          Tap a trig ratio to highlight its two sides on this{' '}
          <strong className="font-mono text-slate-900">
            {context.opposite}-{context.adjacent}-{context.hypotenuse}
          </strong>{' '}
          triangle:
        </p>
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'sin', label: 'SOH · sin(θ) = opp / hyp' },
            { id: 'cos', label: 'CAH · cos(θ) = adj / hyp' },
            { id: 'tan', label: 'TOA · tan(θ) = opp / adj' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setRatio((cur) => (cur === item.id ? 'none' : item.id))}
              aria-pressed={ratio === item.id}
              className={`min-h-[34px] rounded-lg border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                ratio === item.id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {ratio !== 'none' && (
          <div
            data-testid="trig-triangle-readout"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-800"
          >
            Highlighted:{' '}
            {ratio === 'sin' && (
              <>
                <span className="text-emerald-700 font-semibold">opp = {context.opposite}</span> /{' '}
                <span className="text-amber-700 font-semibold">hyp = {context.hypotenuse}</span>
              </>
            )}
            {ratio === 'cos' && (
              <>
                <span className="text-blue-700 font-semibold">adj = {context.adjacent}</span> /{' '}
                <span className="text-amber-700 font-semibold">hyp = {context.hypotenuse}</span>
              </>
            )}
            {ratio === 'tan' && (
              <>
                <span className="text-emerald-700 font-semibold">opp = {context.opposite}</span> /{' '}
                <span className="text-blue-700 font-semibold">adj = {context.adjacent}</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* 5B. Trigonometry: Guided Unit Circle */
function TrigUnitCircleGuidedLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'trig_unit_circle' }>;
}) {
  const [deg, setDeg] = useState(0);
  const rad = (deg * Math.PI) / 180;
  const cx = 64;
  const cy = 56;
  const r = 40;
  const px = cx + r * Math.cos(rad);
  const py = cy - r * Math.sin(rad);

  const g = gcd(deg, 180);
  const radStr =
    deg === 0
      ? '0'
      : deg === 180
        ? 'π'
        : `${deg / g === 1 ? '' : deg / g}π/${180 / g}`;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[136px_1fr] items-center" data-testid="problem-bound-lab">
      <svg viewBox="0 0 128 112" className="mx-auto h-[108px] w-[128px] rounded-lg border border-slate-200/80 bg-white">
        <line x1="12" y1={cy} x2="116" y2={cy} stroke="#E2E8F0" strokeWidth="1.5" />
        <line x1={cx} y1="8" x2={cx} y2="104" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1={cx} y1={cy} x2={px} y2={py} stroke="#2563EB" strokeWidth="2.5" />
        <circle cx={px} cy={py} r="4.5" fill="#2563EB" />
      </svg>
      <div className="space-y-2">
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs tabular-nums flex justify-between">
          <span>θ = <strong>{deg}°</strong></span>
          <span className="text-blue-700 font-semibold">Radians: {radStr}</span>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          step={15}
          value={deg}
          onChange={(e) => setDeg(Number(e.target.value))}
          className="h-2 w-full accent-blue-600"
        />
        <p className="text-xs text-slate-500">{context.promptHint}</p>
      </div>
    </div>
  );
}

/* 5C. Trigonometry: Exact Wave Explorer */
function TrigWaveLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'trig_wave' }>;
}) {
  const [showMarkers, setShowMarkers] = useState(false);
  const absA = Math.abs(context.amplitude);
  const maxY = context.midline + absA;
  const minY = context.midline - absA;

  const wavePath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 80; i++) {
      const t = (i / 80) * 2 * Math.PI;
      const val =
        context.midline +
        context.amplitude *
          (context.func === 'sin'
            ? Math.sin(context.frequency * t)
            : Math.cos(context.frequency * t));
      const sx = 20 + (i / 80) * 320;
      const span = Math.max(2, absA * 2 + Math.abs(context.midline));
      const sy = 52 - ((val - context.midline) / span) * 60;
      pts.push(`${i === 0 ? 'M' : 'L'} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, [context, absA]);

  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-mono text-slate-800">
          Wave: y = {context.amplitude}{context.func}({context.frequency}x)
          {context.midline > 0 ? ` + ${context.midline}` : ''}
        </span>
        <button
          type="button"
          onClick={() => setShowMarkers((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100"
        >
          {showMarkers ? 'Hide wave metrics' : 'Measure peak & midline'}
        </button>
      </div>
      <svg viewBox="0 0 360 100" className="h-[88px] w-full rounded-lg border border-slate-200/80 bg-white">
        <line x1="20" y1="52" x2="340" y2="52" stroke="#CBD5E1" strokeDasharray="4 3" />
        <path d={wavePath} fill="none" stroke="#2563EB" strokeWidth="2.5" />
      </svg>
      {showMarkers && (
        <div className="flex flex-wrap gap-3 font-mono text-xs text-slate-700">
          <span>Midline = <strong>{context.midline}</strong></span>
          <span>Amplitude |A| = <strong className="text-blue-700">{absA}</strong></span>
          <span>Peak = <strong className="text-emerald-700">{maxY}</strong> (Min = {minY})</span>
        </div>
      )}
    </div>
  );
}

/* 6A. Sequences: Exact Term Pattern Stepper */
function SeqTermsLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'seq_terms' }>;
}) {
  const [showSteps, setShowSteps] = useState(false);

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-600">
          Inspect how consecutive terms change in this {context.mode} sequence:
        </span>
        <button
          type="button"
          onClick={() => setShowSteps((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap shrink-0"
        >
          {showSteps ? 'Hide pattern' : 'Show step between terms'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {context.terms.map((t, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm font-semibold text-slate-900">
              {t}
            </div>
            {showSteps && idx < context.terms.length - 1 && (
              <span className="font-mono text-xs font-semibold text-blue-700">
                {context.mode === 'arithmetic'
                  ? `${context.terms[idx + 1] - t >= 0 ? '+' : ''}${context.terms[idx + 1] - t}`
                  : `×${context.terms[idx + 1] / (t || 1)}`}
              </span>
            )}
          </div>
        ))}
        <div className="rounded-lg border border-dashed border-blue-400 bg-blue-50/50 px-3 py-1.5 font-mono text-sm font-semibold text-blue-700">
          ?
        </div>
      </div>
    </div>
  );
}

/* 6B. Sequences: Interactive Sigma Step-Adder */
function SeqSigmaLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'seq_sigma' }>;
}) {
  const [count, setCount] = useState(1);
  const shown = context.sampleTerms.slice(0, count);
  const runningSum = Math.round(shown.reduce((a, b) => a + b, 0) * 1000) / 1000;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          Adding k = 1 to {count} (of {context.upperN})
        </span>
        <span className="font-semibold text-blue-700">
          Partial sum = {runningSum}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {shown.map((v, i) => (
          <span
            key={i}
            className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-800"
          >
            k={i + 1}: <strong>{v}</strong>
          </span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={count >= context.upperN}
          onClick={() => setCount((c) => Math.min(context.upperN, c + 1))}
          className="min-h-[34px] rounded-lg bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40"
        >
          Add term k = {Math.min(context.upperN, count + 1)}
        </button>
        {count > 1 && (
          <button
            type="button"
            onClick={() => setCount(1)}
            className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-600"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

/* 7A. Complex Numbers: Exact Argand Plane Vector Plotter */
function ComplexArgandLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'complex_argand' }>;
}) {
  const [showGuide, setShowGuide] = useState(false);
  const cx = 74;
  const cy = 58;
  const maxCoord = Math.max(
    4,
    Math.abs(context.z1[0]),
    Math.abs(context.z1[1]),
    Math.abs(context.z2?.[0] ?? 0),
    Math.abs(context.z2?.[1] ?? 0),
  );
  const scale = 42 / maxCoord;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[148px_1fr] items-center" data-testid="problem-bound-lab">
      <svg viewBox="0 0 148 116" className="mx-auto h-[112px] w-[144px] sm:w-full rounded-lg border border-slate-200/80 bg-white">
        <line x1="10" y1={cy} x2="138" y2={cy} stroke="#CBD5E1" strokeWidth="1.5" />
        <line x1={cx} y1="8" x2={cx} y2="108" stroke="#CBD5E1" strokeWidth="1.5" />
        {/* z1 */}
        <line
          x1={cx}
          y1={cy}
          x2={cx + context.z1[0] * scale}
          y2={cy - context.z1[1] * scale}
          stroke="#2563EB"
          strokeWidth="2.5"
        />
        <circle cx={cx + context.z1[0] * scale} cy={cy - context.z1[1] * scale} r="4" fill="#2563EB" />
        {/* z2 if present */}
        {context.z2 && (
          <>
            <line
              x1={cx}
              y1={cy}
              x2={cx + context.z2[0] * scale}
              y2={cy - context.z2[1] * scale}
              stroke="#059669"
              strokeWidth="2.5"
            />
            <circle cx={cx + context.z2[0] * scale} cy={cy - context.z2[1] * scale} r="4" fill="#059669" />
          </>
        )}
        {/* Conjugate reflection or right triangle guide */}
        {showGuide && context.op === 'conjugate' && (
          <line
            x1={cx}
            y1={cy}
            x2={cx + context.z1[0] * scale}
            y2={cy + context.z1[1] * scale}
            stroke="#059669"
            strokeWidth="2"
            strokeDasharray="3 3"
          />
        )}
        {showGuide && context.op === 'modulus' && (
          <>
            <line
              x1={cx}
              y1={cy}
              x2={cx + context.z1[0] * scale}
              y2={cy}
              stroke="#059669"
              strokeWidth="2"
            />
            <line
              x1={cx + context.z1[0] * scale}
              y1={cy}
              x2={cx + context.z1[0] * scale}
              y2={cy - context.z1[1] * scale}
              stroke="#D97706"
              strokeWidth="2"
            />
          </>
        )}
      </svg>

      <div className="space-y-2 text-xs">
        <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono">
          <div className="text-blue-700 font-semibold">
            z₁ = {context.z1[0]} {context.z1[1] >= 0 ? `+ ${context.z1[1]}i` : `− ${Math.abs(context.z1[1])}i`}
          </div>
          {context.z2 && (
            <div className="text-emerald-700 font-semibold">
              z₂ = {context.z2[0]} {context.z2[1] >= 0 ? `+ ${context.z2[1]}i` : `− ${Math.abs(context.z2[1])}i`}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="min-h-[34px] rounded-lg border border-slate-200 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-100"
        >
          {showGuide ? 'Hide visual guide' : 'Show component breakdown'}
        </button>
        {showGuide && (
          <div className="font-mono text-slate-700">
            {context.z2 && context.op === '+' && (
              <>Re: ({context.z1[0]} + {context.z2[0]}), Im: ({context.z1[1]} + {context.z2[1]})i</>
            )}
            {context.z2 && context.op === '-' && (
              <>Re: ({context.z1[0]} − {context.z2[0]}), Im: ({context.z1[1]} − {context.z2[1]})i</>
            )}
            {context.z2 && context.op === '*' && (
              <>FOIL: ac − bd = ({context.z1[0]}·{context.z2[0]} − {context.z1[1]}·{context.z2[1]}), ad + bc = ({context.z1[0]}·{context.z2[1]} + {context.z1[1]}·{context.z2[0]})</>
            )}
            {!context.z2 && context.op === 'conjugate' && (
              <>Reflect across Real axis: keep {context.z1[0]}, flip imaginary sign.</>
            )}
            {!context.z2 && context.op === 'modulus' && (
              <>Pythagorean legs: √({context.z1[0]}² + {context.z1[1]}²) = √({context.z1[0] ** 2 + context.z1[1] ** 2})</>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* 7B. Complex Numbers: Cycle of i^n Rotator */
function ComplexIPowerLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'complex_i_power' }>;
}) {
  const [step, setStep] = useState(0);
  const labels = ['1', 'i', '−1', '−i'];
  const coords: [number, number][] = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  const [vx, vy] = coords[step % 4];

  return (
    <div className="flex flex-wrap items-center gap-3" data-testid="problem-bound-lab">
      <svg viewBox="0 0 88 88" className="h-[80px] w-[80px] shrink-0 rounded-lg border border-slate-200/80 bg-white">
        <line x1="10" y1="44" x2="78" y2="44" stroke="#E2E8F0" strokeWidth="1.5" />
        <line x1="44" y1="10" x2="44" y2="78" stroke="#E2E8F0" strokeWidth="1.5" />
        <circle cx="44" cy="44" r="26" fill="none" stroke="#CBD5E1" strokeDasharray="3 3" />
        <line x1="44" y1="44" x2={44 + vx * 26} y2={44 - vy * 26} stroke="#2563EB" strokeWidth="2.5" />
        <circle cx={44 + vx * 26} cy={44 - vy * 26} r="4" fill="#2563EB" />
      </svg>
      <div className="flex-1 space-y-2 text-xs">
        <div className="font-mono text-slate-800">
          Target: <strong>i^{context.exponent}</strong> · Cycle repeats every 4 (remainder {context.exponent} mod 4)
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-700"
          >
            <RotateCw className="h-3.5 w-3.5" />
            <span>Multiply by i (+90°)</span>
          </button>
          <span className="font-mono font-semibold text-blue-700">
            i^{step} = {labels[step % 4]}
          </span>
        </div>
      </div>
    </div>
  );
}

/* 8. Limits: Exact Expression Approach Table */
function LimitProbeLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'limit_probe' }>;
}) {
  const presets =
    context.approachValue === 'infinity'
      ? [10, 100, 1000, 10000]
      : [-0.5, -0.1, -0.01, 0.01, 0.1, 0.5];

  const [selectedPreset, setSelectedPreset] = useState(presets[0]);
  const sampleX =
    context.approachValue === 'infinity'
      ? selectedPreset
      : Math.round((context.approachValue + selectedPreset) * 10000) / 10000;

  const fx = useMemo(
    () => evaluateFunctionAtX(context.evaluatorLatex, sampleX),
    [context.evaluatorLatex, sampleX],
  );

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          Test x = <strong className="text-blue-700">{sampleX}</strong>
        </span>
        <span data-testid="limit-probe-readout">
          f({sampleX}) ≈{' '}
          <strong className="text-emerald-700">
            {fx !== null ? Math.round(fx * 10000) / 10000 : 'Undefined'}
          </strong>
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setSelectedPreset(p)}
            className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
              selectedPreset === p
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {context.approachValue === 'infinity'
              ? `x = ${p}`
              : `${context.approachValue} ${p < 0 ? `− ${Math.abs(p)}` : `+ ${p}`}`}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 9. Calculus: Exact Curve Secant-to-Tangent OR Riemann Sum Explorer */
function CalcCurveLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'calc_curve' }>;
}) {
  const [h, setH] = useState(1);
  const [rects, setRects] = useState(4);

  if (context.mode === 'integral') {
    const a = context.boundA ?? 0;
    const b = context.boundB ?? 3;
    const dx = (b - a) / rects;
    let sum = 0;
    for (let i = 0; i < rects; i++) {
      const mid = a + (i + 0.5) * dx;
      const val = evaluateFunctionAtX(context.exprLatex, mid) ?? 0;
      sum += val * dx;
    }
    const approxArea = Math.round(sum * 1000) / 1000;

    return (
      <div className="space-y-2.5" data-testid="problem-bound-lab">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
          <span>
            Riemann sum on [{a}, {b}] with <strong>N = {rects}</strong> bars
          </span>
          <span className="font-semibold text-emerald-700">
            Area ≈ {approxArea}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[2, 4, 8, 16, 32].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRects(n)}
              className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs ${
                rects === n
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              N = {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const x0 = context.targetX ?? 1;
  const y0 = evaluateFunctionAtX(context.exprLatex, x0);
  const y1 = evaluateFunctionAtX(context.exprLatex, x0 + h);
  const secantSlope =
    y0 !== null && y1 !== null ? Math.round(((y1 - y0) / h) * 1000) / 1000 : null;

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs tabular-nums">
        <span>
          Secant slope near x = <strong>{x0}</strong> (step h = {h})
        </span>
        <span className="font-semibold text-blue-700">
          Δy/Δx ≈ {secantSlope ?? '—'}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-slate-500 mr-1">Shrink h → 0:</span>
        {[1, 0.5, 0.1, 0.01].map((stepH) => (
          <button
            key={stepH}
            type="button"
            onClick={() => setH(stepH)}
            className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs ${
              h === stepH
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            h = {stepH}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 10A. Linear Algebra: Exact 2D Vector Visualizer */
function LinVectorsLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'lin_vectors' }>;
}) {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs">
        <span>
          <strong className="text-blue-700">u = ⟨{context.u[0]}, {context.u[1]}⟩</strong>
          {context.v && (
            <>
              {' '}· <strong className="text-emerald-700">v = ⟨{context.v[0]}, {context.v[1]}⟩</strong>
            </>
          )}
          {context.scalar !== undefined && <> · scalar c = <strong>{context.scalar}</strong></>}
        </span>
        <button
          type="button"
          onClick={() => setShowGuide((v) => !v)}
          className="min-h-[32px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-sans font-medium text-slate-700 hover:bg-slate-100"
        >
          {showGuide ? 'Hide breakdown' : 'Highlight components'}
        </button>
      </div>
      {showGuide && (
        <div className="rounded-lg border border-blue-200 bg-blue-50/50 px-3 py-2 font-mono text-xs text-slate-800">
          {context.mode === 'add' && context.v && (
            <>Top: {context.u[0]} + {context.v[0]} · Bottom: {context.u[1]} + {context.v[1]}</>
          )}
          {context.mode === 'sub' && context.v && (
            <>Top: {context.u[0]} − {context.v[0]} · Bottom: {context.u[1]} − {context.v[1]}</>
          )}
          {context.mode === 'dot' && context.v && (
            <>({context.u[0]} × {context.v[0]}) + ({context.u[1]} × {context.v[1]}) = {context.u[0] * context.v[0]} + {context.u[1] * context.v[1]}</>
          )}
          {context.mode === 'scale' && context.scalar !== undefined && (
            <>Top: {context.scalar} × {context.u[0]} · Bottom: {context.scalar} × {context.u[1]}</>
          )}
          {context.mode === 'norm' && (
            <>√({context.u[0]}² + {context.u[1]}²) = √({context.u[0] ** 2} + {context.u[1] ** 2})</>
          )}
        </div>
      )}
    </div>
  );
}

/* 10B. Linear Algebra: Interactive 2x2 Matrix Cell Highlighter */
function LinMatrix2x2Lab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'lin_matrix2x2' }>;
}) {
  const [highlight, setHighlight] = useState<'none' | 'main' | 'anti' | 'row1' | 'row2'>('none');

  const cellClass = (pos: 'a' | 'b' | 'c' | 'd') => {
    if (highlight === 'main' && (pos === 'a' || pos === 'd')) {
      return 'border-blue-500 bg-blue-50 text-blue-900 font-bold';
    }
    if (highlight === 'anti' && (pos === 'b' || pos === 'c')) {
      return 'border-amber-500 bg-amber-50 text-amber-900 font-bold';
    }
    if (highlight === 'row1' && (pos === 'a' || pos === 'b')) {
      return 'border-blue-500 bg-blue-50 text-blue-900 font-bold';
    }
    if (highlight === 'row2' && (pos === 'c' || pos === 'd')) {
      return 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold';
    }
    return 'border-slate-200 bg-white text-slate-800';
  };

  return (
    <div className="flex flex-wrap items-center gap-4" data-testid="problem-bound-lab">
      <div className="grid grid-cols-2 gap-1.5 rounded-lg border-x-2 border-slate-700 px-2.5 py-2 font-mono text-sm tabular-nums">
        <div className={`flex h-9 w-9 items-center justify-center rounded border ${cellClass('a')}`}>{context.a}</div>
        <div className={`flex h-9 w-9 items-center justify-center rounded border ${cellClass('b')}`}>{context.b}</div>
        <div className={`flex h-9 w-9 items-center justify-center rounded border ${cellClass('c')}`}>{context.c}</div>
        <div className={`flex h-9 w-9 items-center justify-center rounded border ${cellClass('d')}`}>{context.d}</div>
      </div>

      <div className="flex-1 space-y-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {context.mode === 'matvec' && context.vec ? (
            <>
              <button
                type="button"
                onClick={() => setHighlight((h) => (h === 'row1' ? 'none' : 'row1'))}
                className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-medium ${
                  highlight === 'row1' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                Highlight Row 1 · v
              </button>
              <button
                type="button"
                onClick={() => setHighlight((h) => (h === 'row2' ? 'none' : 'row2'))}
                className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-medium ${
                  highlight === 'row2' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                Highlight Row 2 · v
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setHighlight((h) => (h === 'main' ? 'none' : 'main'))}
                className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-medium ${
                  highlight === 'main' ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-white text-slate-700'
                }`}
              >
                Main diagonal (a, d)
              </button>
              {context.mode === 'det' && (
                <button
                  type="button"
                  onClick={() => setHighlight((h) => (h === 'anti' ? 'none' : 'anti'))}
                  className={`min-h-[32px] rounded-lg border px-2.5 py-1 font-medium ${
                    highlight === 'anti' ? 'border-amber-600 bg-amber-600 text-white' : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Anti-diagonal (b, c)
                </button>
              )}
            </>
          )}
        </div>

        {highlight !== 'none' && (
          <div className="font-mono text-slate-700">
            {highlight === 'main' && context.mode === 'det' && `Main product a·d = ${context.a} × ${context.d} = ${context.a * context.d}`}
            {highlight === 'anti' && `Anti-diagonal b·c = ${context.b} × ${context.c} = ${context.b * context.c}`}
            {highlight === 'main' && context.mode !== 'det' && `Diagonal entries: ${context.a} and ${context.d}`}
            {highlight === 'row1' && context.vec && `${context.a}(${context.vec[0]}) + ${context.b}(${context.vec[1]})`}
            {highlight === 'row2' && context.vec && `${context.c}(${context.vec[0]}) + ${context.d}(${context.vec[1]})`}
          </div>
        )}
      </div>
    </div>
  );
}

/* 11A. Probability: Exact Marble / Token Bag Simulator */
function ProbMarblesLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'prob_marbles' }>;
}) {
  const total = context.countA + context.countB;
  const [draws, setDraws] = useState(0);
  const [hitsA, setHitsA] = useState(0);

  const simulate = (n: number) => {
    let added = 0;
    for (let i = 0; i < n; i++) {
      if (Math.random() < context.countA / total) added++;
    }
    setDraws((d) => d + n);
    setHitsA((h) => h + added);
  };

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Items in bag">
          {Array.from({ length: context.countA }, (_, i) => (
            <span
              key={`a-${i}`}
              className="inline-block h-4 w-4 rounded-full bg-rose-500 ring-1 ring-rose-600/30"
              title={context.labelA}
            />
          ))}
          {Array.from({ length: context.countB }, (_, i) => (
            <span
              key={`b-${i}`}
              className="inline-block h-4 w-4 rounded-full bg-blue-500 ring-1 ring-blue-600/30"
              title={context.labelB}
            />
          ))}
        </div>
        <span className="font-mono text-slate-700">
          {context.countA} {context.labelA} + {context.countB} {context.labelB} = <strong>{total} total</strong>
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => simulate(10)}
          className="min-h-[34px] rounded-lg bg-blue-600 px-3 py-1 font-medium text-white hover:bg-blue-700"
        >
          Draw 10 randomly
        </button>
        {draws > 0 && (
          <span className="font-mono text-slate-700 tabular-nums">
            {context.labelA}: <strong>{hitsA}/{draws}</strong> ({((hitsA / draws) * 100).toFixed(0)}%)
          </span>
        )}
      </div>
    </div>
  );
}

/* 11B. Statistics: Exact Dataset Interactive Bar Inspector */
function ProbDatasetLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'prob_dataset' }>;
}) {
  const [tool, setTool] = useState<'none' | 'sorted' | 'middle' | 'minmax'>('none');
  const sorted = useMemo(() => [...context.values].sort((a, b) => a - b), [context.values]);
  const displayVals = tool === 'none' ? context.values : sorted;
  const maxVal = Math.max(1, ...displayVals);
  const stats = useMemo(() => computeStatsSummary(context.values), [context.values]);
  const midLow = Math.floor((displayVals.length - 1) / 2);
  const midHigh = Math.ceil((displayVals.length - 1) / 2);

  return (
    <div className="space-y-2.5" data-testid="problem-bound-lab">
      <div className="flex flex-wrap gap-1.5">
        {([
          { id: 'sorted', label: 'Sort ascending' },
          { id: 'middle', label: 'Highlight middle' },
          { id: 'minmax', label: 'Highlight min & max' },
        ] as const).map((btn) => (
          <button
            key={btn.id}
            type="button"
            onClick={() => setTool((cur) => (cur === btn.id ? 'none' : btn.id))}
            className={`min-h-[32px] rounded-lg border px-2.5 py-1 text-xs font-medium ${
              tool === btn.id
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="flex h-20 items-end gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2">
        {displayVals.map((val, idx) => {
          const isMid = tool === 'middle' && (idx === midLow || idx === midHigh);
          const isExtreme =
            tool === 'minmax' && (idx === 0 || idx === displayVals.length - 1);
          const pct = Math.max(16, (val / maxVal) * 100);
          return (
            <div key={idx} className="flex flex-1 flex-col items-center justify-end gap-0.5 h-full">
              <span className="font-mono text-xs font-semibold text-slate-800">{val}</span>
              <div
                className={`w-full rounded-t transition-colors ${
                  isMid
                    ? 'bg-emerald-500'
                    : isExtreme
                      ? 'bg-amber-500'
                      : 'bg-blue-500/75'
                }`}
                style={{ height: `${pct * 0.68}%` }}
              />
            </div>
          );
        })}
      </div>

      {tool === 'minmax' && (
        <div className="font-mono text-xs text-slate-700">
          Min = <strong>{stats.min}</strong> · Max = <strong>{stats.max}</strong> · Sum of all {displayVals.length} values = <strong>{displayVals.reduce((a, b) => a + b, 0)}</strong>
        </div>
      )}
    </div>
  );
}

/* 11C. Probability: Interactive 6-Sided Die Outcome Picker */
function ProbDieLab({
  context,
}: {
  context: Extract<ProblemLabContext, { kind: 'prob_die' }>;
}) {
  const [selected, setSelected] = useState<Set<number>>(() => new Set());
  const toggleFace = (face: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(face)) next.delete(face);
      else next.add(face);
      return next;
    });
  };

  return (
    <div className="space-y-2" data-testid="problem-bound-lab">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <span>{context.promptNote}</span>
        <span className="font-mono font-semibold text-blue-700">
          Selected: {selected.size}/6
        </span>
      </div>
      <div className="grid grid-cols-6 gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((face) => {
          const active = selected.has(face);
          return (
            <button
              key={face}
              type="button"
              onClick={() => toggleFace(face)}
              aria-pressed={active}
              className={`min-h-[40px] rounded-lg border font-mono text-sm font-bold transition-colors ${
                active
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300'
              }`}
            >
              {face}
            </button>
          );
        })}
      </div>
    </div>
  );
}
