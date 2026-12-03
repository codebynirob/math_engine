import { useId, useMemo, useRef, useState } from 'react';
import katex from 'katex';
import {
  AlertCircle,
  CheckCircle2,
  Delete,
  Eraser,
  Keyboard,
} from 'lucide-react';
import type { MathInputConfig } from '../../types/lesson';
import { insertMathToken } from '../../utils/lessonState';
import { validateMathSyntax } from '../../utils/interactiveLab';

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
  { token: '\\frac{}{}', display: 'a/b', code: '\\frac', label: 'Insert fraction' },
  { token: '\\pi', display: 'π', code: '\\pi', label: 'Insert pi' },
  { token: '()', display: '( )', label: 'Insert parentheses' },
  { token: '/', display: '/', label: 'Insert division slash' },
];

const KEYPAD_ROWS = [
  [
    { token: '7', display: '7', label: 'Insert 7' },
    { token: '8', display: '8', label: 'Insert 8' },
    { token: '9', display: '9', label: 'Insert 9' },
    { token: '/', display: '÷', label: 'Insert divide' },
    { token: 'x', display: 'x', label: 'Insert variable x' },
  ],
  [
    { token: '4', display: '4', label: 'Insert 4' },
    { token: '5', display: '5', label: 'Insert 5' },
    { token: '6', display: '6', label: 'Insert 6' },
    { token: '*', display: '×', label: 'Insert multiply' },
    { token: '^2', display: 'x²', label: 'Insert squared' },
  ],
  [
    { token: '1', display: '1', label: 'Insert 1' },
    { token: '2', display: '2', label: 'Insert 2' },
    { token: '3', display: '3', label: 'Insert 3' },
    { token: '-', display: '−', label: 'Insert minus' },
    { token: 'i', display: 'i', label: 'Insert imaginary unit i' },
  ],
  [
    { token: '0', display: '0', label: 'Insert 0' },
    { token: '.', display: '.', label: 'Insert decimal point' },
    { token: '+', display: '+', label: 'Insert plus' },
    { token: 'n', display: 'n', label: 'Insert variable n' },
    { token: 'e', display: 'e', label: 'Insert Euler constant e' },
  ],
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
  const [showKeypad, setShowKeypad] = useState(false);

  const syntaxCheck = useMemo(() => validateMathSyntax(value), [value]);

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

    let nextValue = '';
    let cursorPos = start;

    if (token === '\\frac{}{}') {
      nextValue = `${value.slice(0, start)}\\frac{}{}${value.slice(end)}`;
      cursorPos = start + 6; // place cursor inside numerator braces
    } else if (token === '()') {
      nextValue = `${value.slice(0, start)}()${value.slice(end)}`;
      cursorPos = start + 1;
    } else {
      const inserted = insertMathToken(value, start, end, token);
      nextValue = inserted.value;
      cursorPos = inserted.cursorPos;
    }

    onChange(nextValue);

    requestAnimationFrame(() => {
      if (inputRef.current) {
        inputRef.current.focus();
        inputRef.current.setSelectionRange(cursorPos, cursorPos);
      }
    });
  };

  const handleBackspace = () => {
    if (isSolved || value.length === 0) return;
    const inputEl = inputRef.current;
    const start = inputEl?.selectionStart ?? value.length;
    const end = inputEl?.selectionEnd ?? value.length;
    if (start !== end) {
      onChange(`${value.slice(0, start)}${value.slice(end)}`);
    } else if (start > 0) {
      onChange(`${value.slice(0, start - 1)}${value.slice(end)}`);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.setSelectionRange(start - 1, start - 1);
      });
    }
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
    <div className="space-y-3.5">
      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-700"
          >
            Your mathematical expression
          </label>
          {!isSolved && (
            <div className="flex items-center gap-1.5">
              {value.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowKeypad((v) => !v)}
                aria-expanded={showKeypad}
                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showKeypad
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showKeypad ? 'Hide keypad' : 'Math keypad'}</span>
              </button>
            </div>
          )}
        </div>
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
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="toolbar"
        aria-label="Math symbol shortcuts"
      >
        <span className="mr-1 text-xs font-medium text-slate-500">Insert</span>
        {QUICK_INSERT_BUTTONS.map((btn) => (
          <button
            key={btn.token}
            type="button"
            disabled={isSolved}
            aria-label={btn.label}
            onClick={() => handleQuickInsert(btn.token)}
            className="inline-flex min-h-[40px] min-w-[42px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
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

      {/* Optional Tactile Math Keypad */}
      {showKeypad && !isSolved && (
        <div
          data-testid="interactive-math-keypad"
          className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 space-y-2"
        >
          <div className="grid grid-cols-5 gap-1.5">
            {KEYPAD_ROWS.flat().map((key) => (
              <button
                key={key.token}
                type="button"
                aria-label={key.label}
                onClick={() => handleQuickInsert(key.token)}
                className="min-h-[40px] rounded-lg border border-slate-200 bg-white font-mono text-sm font-semibold text-slate-800 transition-colors hover:border-blue-300 hover:bg-blue-50/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {key.display}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <Delete className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Backspace</span>
            </button>
          </div>
        </div>
      )}

      {/* Live KaTeX Preview + Symbolic Syntax Status */}
      <div
        data-testid="math-live-preview"
        aria-live="polite"
        className="rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3.5"
      >
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-slate-500">Live preview</span>
          {syntaxCheck.status === 'valid' && (
            <span
              data-testid="math-syntax-status"
              className="inline-flex items-center gap-1 font-medium text-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{syntaxCheck.message}</span>
            </span>
          )}
          {syntaxCheck.status === 'syntax_error' && (
            <span
              data-testid="math-syntax-status"
              className="inline-flex items-center gap-1 font-medium text-amber-700"
            >
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{syntaxCheck.message}</span>
            </span>
          )}
        </div>
        {previewHtml ? (
          <div
            className="min-h-[44px] flex items-center justify-center overflow-x-auto text-lg text-slate-900"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        ) : (
          <div className="min-h-[44px] flex items-center justify-center text-sm text-slate-400">
            Type an expression above or tap the keypad to preview formatted math
          </div>
        )}
      </div>
    </div>
  );
}

