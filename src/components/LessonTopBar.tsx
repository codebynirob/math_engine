import { X, Zap } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface LessonTopBarProps {
  totalSteps: number;
  currentStepIndex: number;
  solvedStepIds: ReadonlySet<string>;
  stepIds: string[];
  xp: number;
  justEarnedXp: boolean;
  onCloseClick: () => void;
}

export function LessonTopBar({
  totalSteps,
  currentStepIndex,
  solvedStepIds,
  stepIds,
  xp,
  justEarnedXp,
  onCloseClick,
}: LessonTopBarProps) {
  const completedCount = solvedStepIds.size;

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[820px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Close Button */}
        <button
          type="button"
          onClick={onCloseClick}
          aria-label="Close lesson"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Zone 2: Segmented Progress Bar */}
        <div
          className="flex flex-1 items-center gap-1 sm:gap-1.5 max-w-[460px]"
          role="progressbar"
          aria-label="Lesson progress"
          aria-valuemin={0}
          aria-valuemax={totalSteps}
          aria-valuenow={completedCount}
        >
          {stepIds.map((stepId, idx) => {
            const isCompleted = solvedStepIds.has(stepId);
            const isCurrent = idx === currentStepIndex;

            let barColor = 'bg-slate-200';
            if (isCompleted) {
              barColor = 'bg-emerald-500';
            } else if (isCurrent) {
              barColor = 'bg-blue-600';
            }

            return (
              <div
                key={stepId}
                className="relative h-2 flex-1 overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className={`h-full w-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{
                    transform: isCompleted || isCurrent ? 'scaleX(1)' : 'scaleX(0)',
                    transformOrigin: 'left',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Zone 3: Unboxed Tabular XP Counter */}
        <div className="flex shrink-0 items-center gap-2 text-sm font-semibold tabular-nums text-slate-900 whitespace-nowrap">
          <AnimatePresence>
            {justEarnedXp && (
              <motion.span
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -4 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs font-semibold text-emerald-600"
              >
                +10 XP
              </motion.span>
            )}
          </AnimatePresence>
          <span className="inline-flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-500 fill-amber-400" aria-hidden="true" />
            <span data-testid="xp-counter">{xp} XP</span>
          </span>
        </div>
      </div>
    </header>
  );
}
