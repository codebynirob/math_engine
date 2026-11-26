import { CheckCircle2, Lightbulb } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MathText } from './MathText';

interface FeedbackDrawerProps {
  status: 'idle' | 'wrong' | 'correct';
  hint: string;
  explanation: string;
}

export function FeedbackDrawer({
  status,
  hint,
  explanation,
}: FeedbackDrawerProps) {
  return (
    <AnimatePresence mode="wait">
      {status !== 'idle' && (
        <motion.div
          key={status}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`border-t shadow-[0_-6px_20px_-6px_rgba(15,23,42,0.08)] ${
            status === 'correct'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
              : 'border-amber-200 bg-amber-50 text-amber-950'
          }`}
        >
          <div className="mx-auto flex max-w-[680px] items-start gap-3 px-4 py-4 sm:px-6">
            {status === 'correct' ? (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <Lightbulb
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <p
                className={`text-sm font-semibold ${
                  status === 'correct' ? 'text-emerald-900' : 'text-amber-900'
                }`}
              >
                {status === 'correct'
                  ? 'Correct — +10 XP earned'
                  : 'Not quite — try again with a hint'}
              </p>
              <div
                className={`text-sm leading-relaxed ${
                  status === 'correct' ? 'text-emerald-900/90' : 'text-amber-900/90'
                }`}
              >
                <MathText text={status === 'correct' ? explanation : hint} />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
