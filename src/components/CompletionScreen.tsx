import { ArrowRight, Award, RotateCcw } from 'lucide-react';
import { motion } from 'motion/react';

interface CompletionScreenProps {
  lessonTitle: string;
  totalXp: number;
  bonusXp?: number;
  accuracyPercent: number;
  stepsCompleted: number;
  onRestart: () => void;
  nextActionLabel?: string;
  onNextAction?: () => void;
  onExit?: () => void;
}

export function CompletionScreen({
  lessonTitle,
  totalXp,
  bonusXp = 0,
  accuracyPercent,
  stepsCompleted,
  onRestart,
  nextActionLabel,
  onNextAction,
  onExit,
}: CompletionScreenProps) {
  const grandTotalXp = totalXp + bonusXp;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        aria-labelledby="lesson-complete-heading"
        className="w-full max-w-[680px] rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 text-center"
      >
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <Award className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="text-sm font-medium text-emerald-700">
          {bonusXp > 0
            ? `Challenge cleared · +${bonusXp} XP day bonus`
            : 'Lesson complete'}
        </p>
        <h1
          id="lesson-complete-heading"
          className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance"
        >
          {lessonTitle}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-slate-600">
          You worked through every concept step by step. Ready to raise the
          difficulty on the next day?
        </p>

        {/* Clean hairline-divided metrics strip */}
        <dl className="mt-8 grid grid-cols-3 divide-x divide-slate-200 border-y border-slate-200 py-5">
          <div className="px-2">
            <dt className="text-xs font-medium text-slate-500">Total XP</dt>
            <dd
              data-testid="completion-xp"
              className="mt-1 text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-slate-900 whitespace-nowrap"
            >
              +{grandTotalXp} XP
            </dd>
          </div>
          <div className="px-2">
            <dt className="text-xs font-medium text-slate-500">Accuracy</dt>
            <dd
              data-testid="completion-accuracy"
              className="mt-1 text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-slate-900"
            >
              {accuracyPercent}%
            </dd>
          </div>
          <div className="px-2">
            <dt className="text-xs font-medium text-slate-500">Steps solved</dt>
            <dd className="mt-1 text-xl sm:text-2xl font-bold tracking-tight tabular-nums text-slate-900">
              {stepsCompleted}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {onNextAction && nextActionLabel ? (
            <>
              <button
                type="button"
                onClick={onNextAction}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
              >
                <span>{nextActionLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restart Lesson</span>
              </button>
              {onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
                >
                  Back to Topic
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Restart Lesson</span>
            </button>
          )}
        </div>
      </motion.section>
    </main>
  );
}
