import { Check, X } from 'lucide-react';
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
  return (
    <div className="space-y-3" role="radiogroup" aria-label="Answer choices">
      {config.options.map((option, index) => {
        const isSelected = selectedIndex === index;
        const isCorrectOption = isSolved && index === config.correctIndex;
        const isWrongSelected = isWrongAttempt && isSelected && !isSolved;

        let cardClasses =
          'border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/70';
        let letterClasses = 'border-slate-200 bg-slate-50 text-slate-600';

        if (isCorrectOption) {
          cardClasses = 'border-emerald-500 bg-emerald-50/60 text-slate-900 ring-1 ring-emerald-500/20';
          letterClasses = 'border-emerald-600 bg-emerald-600 text-white';
        } else if (isWrongSelected) {
          cardClasses = 'border-amber-500 bg-amber-50/50 text-slate-900 ring-1 ring-amber-500/20';
          letterClasses = 'border-amber-600 bg-amber-600 text-white';
        } else if (isSelected) {
          cardClasses = 'border-blue-600 bg-blue-50/50 text-slate-900 ring-1 ring-blue-600/20';
          letterClasses = 'border-blue-600 bg-blue-600 text-white';
        } else if (isSolved) {
          cardClasses = 'border-slate-200/80 bg-white text-slate-400 opacity-70';
          letterClasses = 'border-slate-200 bg-slate-50 text-slate-400';
        }

        const letter = OPTION_LETTERS[index] ?? String(index + 1);

        return (
          <button
            key={index}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isSolved}
            onClick={() => onSelect(index)}
            className={`group flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-default ${cardClasses}`}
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
            <span className="flex-1 text-[15px] leading-relaxed">
              <MathText text={option} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
