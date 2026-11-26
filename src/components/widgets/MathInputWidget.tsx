import { useId, useMemo, useRef } from 'react';
import katex from 'katex';
import type { MathInputConfig } from '../../types/lesson';
import { insertMathToken } from '../../utils/lessonState';

interface MathInputWidgetProps {
  config: MathInputConfig;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isSolved: boolean;
  isWrongAttempt: boolean;
}

const QUICK_INSERT_BUTTONS = [
  { token: '^', display: '^', label: 'Insert exponent ^' },
  { token: '\\sqrt{}', display: '√', code: '\\sqrt{}', label: 'Insert square root' },
  { token: '\\pi', display: 'π', code: '\\pi', label: 'Insert pi' },
  { token: '/', display: '/', label: 'Insert division slash' },
];

export function MathInputWidget({
  config,
  value,
  onChange,
  onSubmit,
  isSolved,
  isWrongAttempt,
}: MathInputWidgetProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const previewHtml = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    return katex.renderToString(trimmed, {
      displayMode: true,
      throwOnError: false,
      strict: 'ignore',
    });
  }, [value]);

  const handleQuickInsert = (token: string) => {
    if (isSolved) return;
    const inputEl = inputRef.current;
    const start = inputEl?.selectionStart ?? value.length;
    const end = inputEl?.selectionEnd ?? value.length;
    const { value: nextValue, cursorPos } = insertMathToken(value, start, end, token);
    onChange(nextValue);

    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(cursorPos, cursorPos);
      }
    });
  };

  let inputBorderClasses =
    'border-slate-300 bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15';
  if (isSolved) {
    inputBorderClasses = 'border-emerald-500 bg-emerald-50/40 text-emerald-950';
  } else if (isWrongAttempt) {
    inputBorderClasses =
      'border-amber-500 bg-amber-50/30 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20';
  }

  return (
    <div className="space-y-4">
      <div>
        <label
          htmlFor={inputId}
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Your mathematical expression
        </label>
        <input
          ref={inputRef}
          id={inputId}
          type="text"
          value={value}
          disabled={isSolved}
          placeholder={config.placeholder}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !isSolved && value.trim()) {
              e.preventDefault();
              onSubmit();
            }
          }}
          className={`w-full rounded-xl border px-4 py-3.5 font-mono text-base text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none disabled:cursor-default ${inputBorderClasses}`}
        />
      </div>

      {/* Quick-insert mathematical operator toolbar */}
      <div className="flex flex-wrap items-center gap-2" role="toolbar" aria-label="Math symbol shortcuts">
        <span className="mr-1 text-xs font-medium text-slate-500">Quick insert</span>
        {QUICK_INSERT_BUTTONS.map((btn) => (
          <button
            key={btn.token}
            type="button"
            disabled={isSolved}
            aria-label={btn.label}
            onClick={() => handleQuickInsert(btn.token)}
            className="inline-flex min-h-[38px] min-w-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <span>{btn.display}</span>
            {btn.code && (
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                {btn.code}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Live KaTeX Preview */}
      <div
        data-testid="math-live-preview"
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-4"
      >
        <div className="mb-1.5 text-xs font-medium text-slate-500">Live preview</div>
        {previewHtml ? (
          <div
            className="min-h-[44px] flex items-center justify-center overflow-x-auto text-lg text-slate-900"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        ) : (
          <div className="min-h-[44px] flex items-center justify-center text-sm text-slate-400">
            Type an expression above to preview formatted math
          </div>
        )}
      </div>
    </div>
  );
}
