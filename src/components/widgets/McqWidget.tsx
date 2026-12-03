import { useState } from 'react';
import { Check, Strikethrough, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { McqConfig } from '../../types/lesson';
import { MathText } from '../MathText';

interface McqWidgetProps {
  config: McqConfig;
  selectedIndex: number | null;
  onSelect: (index: number) => void;
  isSolved: boolean;
  isWrongAttempt: boolean;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function McqWidget({
  config,
  selectedIndex,
  onSelect,
  isSolved,
  isWrongAttempt,
}: McqWidgetProps) {
  const [eliminatedIndices, setEliminatedIndices] = useState<Set<number>>(
    () => new Set(),
  );

  const toggleEliminate = (index: number) => {
    if (isSolved) return;
    setEliminatedIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  const handleSelectOption = (index: number) => {
    if (isSolved) return;
    if (eliminatedIndices.has(index)) {
      setEliminatedIndices((prev) => {
        const next = new Set(prev);
        next.delete(index);
        return next;
      });
    }
    onSelect(index);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Choose one answer{' '}
          <span className="hidden sm:inline">(keys A–D or 1–4)</span>
        </span>
        {!isSolved && (
          <span>Strike out distractors</span>
        )}
      </div>

      <div className="space-y-2.5" role="radiogroup" aria-label="Answer choices">
        {config.options.map((option, index) => {
          const isSelected = selectedIndex === index;
          const isCorrectOption = isSolved && index === config.correctIndex;
          const isWrongSelected = isWrongAttempt && isSelected && !isSolved;
          const isEliminated = !isSolved && !isSelected && eliminatedIndices.has(index);

          let cardClasses =
            'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70';
          let letterClasses = 'border-slate-200 bg-slate-50 text-slate-600';

          if (isCorrectOption) {
            cardClasses =
              'border-emerald-500 bg-emerald-50/60 text-slate-900 ring-1 ring-emerald-500/20';
            letterClasses = 'border-emerald-600 bg-emerald-600 text-white';
          } else if (isWrongSelected) {
            cardClasses =
              'border-amber-500 bg-amber-50/50 text-slate-900 ring-1 ring-amber-500/20';
            letterClasses = 'border-amber-600 bg-amber-600 text-white';
          } else if (isSelected) {
            cardClasses =
              'border-blue-600 bg-blue-50/50 text-slate-900 ring-1 ring-blue-600/20';
            letterClasses = 'border-blue-600 bg-blue-600 text-white';
          } else if (isSolved) {
            cardClasses = 'border-slate-200/80 bg-white text-slate-400 opacity-70';
            letterClasses = 'border-slate-200 bg-slate-50 text-slate-400';
          } else if (isEliminated) {
            cardClasses =
              'border-slate-200/80 bg-slate-50/60 text-slate-400 hover:border-slate-300';
            letterClasses = 'border-slate-200 bg-slate-100 text-slate-400';
          }

          const letter = OPTION_LETTERS[index] ?? String(index + 1);

          return (
            <motion.div
              key={index}
              animate={
                isWrongSelected
                  ? { x: [0, -5, 5, -3, 3, 0] }
                  : { x: 0 }
              }
              transition={{ duration: 0.32 }}
              className="flex items-stretch gap-2"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={isSolved}
                onClick={() => handleSelectOption(index)}
                className={`group flex flex-1 min-h-[54px] items-center gap-4 rounded-xl border px-4 py-3 text-left transition-all duration-150 active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-default ${cardClasses}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${letterClasses}`}
                >
                  {isCorrectOption ? (
                    <Check className="h-4 w-4" strokeWidth={2.5} />
                  ) : isWrongSelected ? (
                    <X className="h-4 w-4" strokeWidth={2.5} />
                  ) : (
                    letter
                  )}
                </span>
                <span
                  className={`flex-1 text-[15px] leading-relaxed ${
                    isEliminated ? 'line-through decoration-slate-400' : ''
                  }`}
                >
                  <MathText text={option} />
                </span>
              </button>

              {!isSolved && (
                <button
                  type="button"
                  onClick={() => toggleEliminate(index)}
                  aria-pressed={isEliminated}
                  aria-label={
                    isEliminated
                      ? `Restore choice ${letter}`
                      : `Eliminate choice ${letter}`
                  }
                  title={isEliminated ? `Restore ${letter}` : `Rule out ${letter}`}
                  className={`inline-flex min-w-[42px] shrink-0 items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isEliminated
                      ? 'border-slate-300 bg-slate-200/80 text-slate-700'
                      : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-700'
                  }`}
                >
                  <Strikethrough className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

