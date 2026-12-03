import { useState } from 'react';
import { ArrowDownToLine, Calculator, Eraser, Play, X } from 'lucide-react';
import { evaluateScratchpadExpression } from '../../utils/interactiveLab';

interface ScratchEntry {
  expr: string;
  result: string;
}

interface InteractiveScratchpadProps {
  onInsertResult?: (value: string) => void;
  onClose: () => void;
}

export function InteractiveScratchpad({
  onInsertResult,
  onClose,
}: InteractiveScratchpadProps) {
  const [expr, setExpr] = useState('');
  const [history, setHistory] = useState<ScratchEntry[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const liveEval = expr.trim() ? evaluateScratchpadExpression(expr) : null;

  const handleRecordCalculation = () => {
    const res = evaluateScratchpadExpression(expr);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Could not evaluate expression');
      return;
    }
    setErrorMsg(null);
    setHistory((prev) => [{ expr: expr.trim(), result: res.formatted }, ...prev].slice(0, 4));
  };

  return (
    <div
      data-testid="interactive-scratchpad"
      className="mb-5 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 sm:p-4"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
          <Calculator className="h-4 w-4 text-blue-600" aria-hidden="true" />
          <span>Interactive Scratchpad</span>
          <span className="font-normal text-slate-500 hidden sm:inline">
            · Test intermediate steps live
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close scratchpad"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={expr}
          onChange={(e) => {
            setExpr(e.target.value);
            setErrorMsg(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleRecordCalculation();
            }
          }}
          aria-label="Scratchpad calculation expression"
          placeholder="Try 14 * 6, (8 + 4)^2 / 3, or sqrt(144)"
          spellCheck={false}
          autoComplete="off"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
        />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleRecordCalculation}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Calculate</span>
          </button>
          {expr && (
            <button
              type="button"
              onClick={() => {
                setExpr('');
                setErrorMsg(null);
              }}
              aria-label="Clear scratchpad input"
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live readout */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        {errorMsg ? (
          <span className="font-medium text-amber-700">{errorMsg}</span>
        ) : liveEval?.ok ? (
          <div
            data-testid="scratchpad-live-result"
            className="flex flex-wrap items-center gap-2 font-mono text-sm text-slate-900"
          >
            <span className="text-slate-500">=</span>
            <strong className="text-blue-700 tabular-nums">{liveEval.formatted}</strong>
            {onInsertResult && liveEval.formatted && (
              <button
                type="button"
                onClick={() => onInsertResult(liveEval.formatted)}
                className="ml-1 inline-flex min-h-[30px] items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-sans text-xs font-medium text-blue-700 hover:bg-blue-100"
              >
                <ArrowDownToLine className="h-3 w-3" aria-hidden="true" />
                <span>Use in answer</span>
              </button>
            )}
          </div>
        ) : (
          <span className="text-slate-500">
            Supports arithmetic, powers (^), fractions (/), sqrt(...), and pi.
          </span>
        )}
      </div>

      {/* Recent scratch calculations */}
      {history.length > 0 && (
        <div className="mt-2.5 border-t border-slate-200 pt-2">
          <div className="flex flex-wrap gap-2">
            {history.map((item, idx) => (
              <button
                key={`${item.expr}-${idx}`}
                type="button"
                onClick={() => setExpr(item.result)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-700 hover:border-blue-300 hover:text-blue-700"
                title="Click to reuse this result in scratchpad"
              >
                <span className="text-slate-400">{item.expr} =</span>
                <strong className="tabular-nums">{item.result}</strong>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
