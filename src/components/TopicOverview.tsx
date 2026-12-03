import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Play,
  RotateCcw,
} from 'lucide-react';
import type {
  GameProgressState,
  TopicDefinition,
} from '../types/curriculum';
import { getTopicProgress } from '../utils/gameProgress';
import { XP_PER_STEP } from '../utils/lessonState';
import {
  MIN_PROBLEMS_PER_DAY,
  getDifficultyForDay,
} from '../utils/topicGenerator';
import type { CmsProblem } from '../utils/problemValidation';
import { MathText } from './MathText';
import { TopicVectorArt } from './TopicVectorArt';
import { TopicProgressChart } from './TopicProgressChart';

interface TopicOverviewProps {
  topic: TopicDefinition;
  progress: GameProgressState;
  publishedProblems: CmsProblem[];
  onBack: () => void;
  onStartDay: (day: number) => void;
}

export function TopicOverview({
  topic,
  progress,
  publishedProblems,
  onBack,
  onStartDay,
}: TopicOverviewProps) {
  const [showWorkedExample, setShowWorkedExample] = useState(true);
  const topicProgress = getTopicProgress(progress, topic.id);
  const currentUnlockedDay = topicProgress.unlockedDay;
  const visibleDaysCount = Math.max(5, currentUnlockedDay + 1);
  const days = Array.from({ length: visibleDaysCount }, (_, idx) => idx + 1);

  const customCountByDay = useMemo(() => {
    const map: Record<number, number> = {};
    for (const p of publishedProblems) {
      if (p.status === 'published' && p.topicId === topic.id) {
        map[p.day] = (map[p.day] ?? 0) + 1;
      }
    }
    return map;
  }, [publishedProblems, topic.id]);

  return (
    <main className="mx-auto max-w-[1000px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Compact Back Link + Title + Primary CTA */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Topics</span>
          </button>

          <p className="text-xs font-medium text-slate-500">
            Day {currentUnlockedDay} Ready ·{' '}
            <span className="text-blue-700">
              {getDifficultyForDay(currentUnlockedDay).label}
            </span>
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {topic.title}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onStartDay(currentUnlockedDay)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>Start Day {currentUnlockedDay}</span>
        </button>
      </section>

      {/* Visual 2-Column Basics Card (Diagram Left + Formula Tiles Right) */}
      <section
        aria-labelledby="topic-basics-heading"
        className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Visual Vector Diagram Stage */}
          <div className="flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 bg-slate-50/80 p-5 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Visual Basics Guide</span>
            </div>

            <div className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <TopicVectorArt
                topicId={topic.id}
                className="h-44 sm:h-52 w-full"
              />
            </div>

            <p className="text-xs leading-relaxed text-slate-600">
              <MathText text={topic.basics.summary} />
            </p>
          </div>

          {/* Scannable Key Formula Tiles + Collapsible Worked Example */}
          <div className="flex flex-col justify-between p-6 lg:col-span-7 space-y-5">
            <div>
              <h2
                id="topic-basics-heading"
                className="text-base font-semibold text-slate-900"
              >
                Core formulas to remember
              </h2>

              <div className="mt-3 grid grid-cols-1 gap-3">
                {topic.basics.keyRules.map((rule) => (
                  <div
                    key={rule.label}
                    className="flex flex-col justify-between gap-1 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 sm:flex-row sm:items-center"
                  >
                    <span className="text-xs font-semibold text-slate-500">
                      {rule.label}
                    </span>
                    <span className="text-sm sm:text-[15px] text-slate-900 overflow-x-auto">
                      <MathText text={rule.formula} />
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Compact Worked Example Disclosure */}
            <div className="border-t border-slate-200 pt-4">
              <button
                type="button"
                aria-expanded={showWorkedExample}
                onClick={() => setShowWorkedExample((v) => !v)}
                className="flex w-full items-center justify-between text-left text-xs font-semibold text-slate-800 hover:text-blue-700"
              >
                <span>Quick worked example</span>
                {showWorkedExample ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showWorkedExample && (
                <div className="mt-2.5 space-y-1.5 text-sm leading-relaxed text-slate-700">
                  <p>
                    <strong className="font-medium text-slate-900">Try:</strong>{' '}
                    <MathText text={topic.basics.workedExample.problem} />
                  </p>
                  <p className="text-slate-600">
                    <MathText text={topic.basics.workedExample.steps} />
                  </p>
                  <p className="font-semibold text-emerald-700">
                    Answer: <MathText text={topic.basics.workedExample.answer} />
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* D3 Progress vs. Difficulty Curve Visualization */}
      <TopicProgressChart
        topicId={topic.id}
        topicTitle={topic.title}
        topicProgress={topicProgress}
        publishedProblems={publishedProblems}
        onStartDay={onStartDay}
      />

      {/* Day-by-Day Escalating Game Ladder */}
      <section aria-labelledby="daily-ladder-heading" className="space-y-4">
        <div>
          <h2
            id="daily-ladder-heading"
            className="text-lg font-semibold tracking-tight text-slate-900"
          >
            Day-by-day challenge path
          </h2>
          <p className="mt-0.5 text-sm text-slate-500">
            Clear each day to unlock harder problems and larger XP rewards.
          </p>
        </div>

        <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
          {days.map((dayNum) => {
            const tier = getDifficultyForDay(dayNum);
            const completed = topicProgress.completedDays[dayNum];
            const isCurrent = dayNum === currentUnlockedDay;
            const isUnlocked = dayNum <= currentUnlockedDay;
            const customForDay = customCountByDay[dayNum] ?? 0;
            const problemCount = Math.max(MIN_PROBLEMS_PER_DAY, customForDay);
            const maxXp = problemCount * XP_PER_STEP + tier.xpBonus;

            return (
              <div
                key={dayNum}
                className={`flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center ${
                  isCurrent ? 'bg-blue-50/40' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div
                    aria-hidden="true"
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-semibold ${
                      completed
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : isCurrent
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-400 border border-slate-200'
                    }`}
                  >
                    {completed ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : !isUnlocked ? (
                      <Lock className="h-4 w-4" />
                    ) : (
                      `D${dayNum}`
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
                      <span>Day {dayNum}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span
                        className={
                          isCurrent
                            ? 'text-blue-700'
                            : completed
                              ? 'text-emerald-700'
                              : 'text-slate-600'
                        }
                      >
                        {tier.label}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-600">
                        {problemCount} problems
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="font-mono text-xs font-medium tabular-nums text-slate-500">
                        +{maxXp} XP max
                      </span>
                      {customForDay > 0 && (
                        <>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="text-xs font-semibold text-emerald-700">
                            {customForDay} CMS{' '}
                            {customForDay === 1 ? 'problem' : 'problems'}
                          </span>
                        </>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-slate-600">
                      {completed
                        ? `Cleared at ${completed.accuracy}% accuracy.`
                        : isUnlocked
                          ? tier.description
                          : `Complete Day ${dayNum - 1} to unlock.`}
                    </p>
                  </div>
                </div>

                <div className="shrink-0">
                  {completed ? (
                    <button
                      type="button"
                      onClick={() => onStartDay(dayNum)}
                      className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Replay Day {dayNum}</span>
                    </button>
                  ) : isCurrent ? (
                    <button
                      type="button"
                      onClick={() => onStartDay(dayNum)}
                      className="inline-flex min-h-[40px] w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Play Day {dayNum}</span>
                    </button>
                  ) : (
                    <span className="inline-flex min-h-[40px] items-center text-xs font-medium text-slate-400">
                      Locked
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
