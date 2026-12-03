import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  Lightbulb,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { LessonData, LessonStep } from '../types/lesson';
import type { TopicBasics, TopicId } from '../types/curriculum';
import {
  checkMathEquivalence,
  checkPointWithinTolerance,
} from '../utils/mathEngine';
import {
  calculateAccuracyPercentage,
  calculateTotalXp,
} from '../utils/lessonState';
import { MathText } from './MathText';
import { TopicVectorArt } from './TopicVectorArt';
import { LessonTopBar } from './LessonTopBar';
import { FeedbackDrawer } from './FeedbackDrawer';
import { CompletionScreen } from './CompletionScreen';
import { McqWidget } from './widgets/McqWidget';
import { MathInputWidget } from './widgets/MathInputWidget';
import { InteractiveGraphWidget } from './widgets/InteractiveGraphWidget';
import { InteractiveProblemLab } from './widgets/InteractiveProblemLab';
import { InteractiveScratchpad } from './widgets/InteractiveScratchpad';

interface LessonPlayerProps {
  lesson: LessonData;
  topicId?: TopicId;
  topicBasics?: TopicBasics;
  bonusXp?: number;
  nextActionLabel?: string;
  onNextAction?: () => void;
  onExit?: () => void;
  onLessonComplete?: (summary: {
    totalXp: number;
    accuracyPercent: number;
    stepsCompleted: number;
  }) => void;
}

type FeedbackStatus = 'idle' | 'wrong' | 'correct';

export function LessonPlayer({
  lesson,
  topicId,
  topicBasics,
  bonusXp = 0,
  nextActionLabel,
  onNextAction,
  onExit,
  onLessonComplete,
}: LessonPlayerProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [showBasicsDialog, setShowBasicsDialog] = useState(false);
  const [restartCounter, setRestartCounter] = useState(0);

  // Per-step interaction state
  const [selectedMcqIndex, setSelectedMcqIndex] = useState<number | null>(null);
  const [mathInputValue, setMathInputValue] = useState('');
  const [graphPoint, setGraphPoint] = useState<[number, number]>([0, 0]);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>('idle');
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [showInlineHint, setShowInlineHint] = useState(false);

  // Lesson-wide progress & scoring state
  const [solvedStepIds, setSolvedStepIds] = useState<Set<string>>(new Set());
  const [totalChecks, setTotalChecks] = useState(0);
  const [justEarnedXp, setJustEarnedXp] = useState(false);
  const hasNotifiedCompleteRef = useRef(false);

  // Reset full player when lesson.id changes (e.g. advancing from Day 1 to Day 2)
  useEffect(() => {
    setStepIndex(0);
    setIsCompleted(false);
    setShowExitDialog(false);
    setShowBasicsDialog(false);
    setSolvedStepIds(new Set());
    setTotalChecks(0);
    setJustEarnedXp(false);
    setShowScratchpad(false);
    setShowInlineHint(false);
    hasNotifiedCompleteRef.current = false;
  }, [lesson.id]);

  const currentStep: LessonStep | undefined = lesson.steps[stepIndex];
  const isCurrentStepSolved = currentStep
    ? solvedStepIds.has(currentStep.id)
    : false;

  // Initialize step-local widget state whenever step changes or lesson restarts
  useEffect(() => {
    if (!currentStep) return;
    setSelectedMcqIndex(null);
    setMathInputValue('');
    if (currentStep.type === 'interactive_graph') {
      setGraphPoint(currentStep.config.initialPoint);
    } else {
      setGraphPoint([0, 0]);
    }
    setHasInteracted(false);
    setFeedbackStatus('idle');
    setShowInlineHint(false);
  }, [currentStep, restartCounter]);

  const handleMcqSelect = useCallback(
    (index: number) => {
      if (isCurrentStepSolved) return;
      setSelectedMcqIndex(index);
      setHasInteracted(true);
      if (feedbackStatus === 'wrong') {
        setFeedbackStatus('idle');
      }
    },
    [isCurrentStepSolved, feedbackStatus],
  );

  const handleMathInputChange = useCallback(
    (val: string) => {
      if (isCurrentStepSolved) return;
      setMathInputValue(val);
      setHasInteracted(val.trim().length > 0);
      if (feedbackStatus === 'wrong') {
        setFeedbackStatus('idle');
      }
    },
    [isCurrentStepSolved, feedbackStatus],
  );

  const handleGraphPointChange = useCallback(
    (point: [number, number], userMoved: boolean) => {
      if (isCurrentStepSolved) return;
      setGraphPoint(point);
      if (userMoved) {
        setHasInteracted(true);
      }
      if (feedbackStatus === 'wrong' && userMoved) {
        setFeedbackStatus('idle');
      }
    },
    [isCurrentStepSolved, feedbackStatus],
  );

  const handleCheckAnswer = useCallback(() => {
    if (!currentStep || !hasInteracted || isCurrentStepSolved) {
      return;
    }

    let isCorrect = false;
    if (currentStep.type === 'mcq') {
      isCorrect = selectedMcqIndex === currentStep.config.correctIndex;
    } else if (currentStep.type === 'math_input') {
      isCorrect = checkMathEquivalence(
        mathInputValue,
        currentStep.config.solutionLatex,
      );
    } else if (currentStep.type === 'interactive_graph') {
      isCorrect = checkPointWithinTolerance(
        graphPoint,
        currentStep.config.targetPoint,
        currentStep.config.tolerance,
      );
    }

    setTotalChecks((prev) => prev + 1);

    if (isCorrect) {
      if (currentStep.type === 'interactive_graph') {
        setGraphPoint(currentStep.config.targetPoint);
      }
      setFeedbackStatus('correct');
      setSolvedStepIds((prev) => {
        const next = new Set(prev);
        next.add(currentStep.id);
        return next;
      });
      setJustEarnedXp(true);
      window.setTimeout(() => setJustEarnedXp(false), 1100);
    } else {
      setFeedbackStatus('wrong');
    }
  }, [
    currentStep,
    hasInteracted,
    isCurrentStepSolved,
    selectedMcqIndex,
    mathInputValue,
    graphPoint,
  ]);

  const handleContinue = useCallback(() => {
    if (stepIndex + 1 < lesson.steps.length) {
      setStepIndex((prev) => prev + 1);
    } else {
      setIsCompleted(true);
      if (!hasNotifiedCompleteRef.current && onLessonComplete) {
        hasNotifiedCompleteRef.current = true;
        const stepXp = calculateTotalXp(solvedStepIds.size);
        const accuracy = calculateAccuracyPercentage(
          solvedStepIds.size,
          totalChecks,
        );
        onLessonComplete({
          totalXp: stepXp + bonusXp,
          accuracyPercent: accuracy,
          stepsCompleted: solvedStepIds.size,
        });
      }
    }
  }, [
    stepIndex,
    lesson.steps.length,
    onLessonComplete,
    solvedStepIds.size,
    totalChecks,
    bonusXp,
  ]);

  // Keyboard shortcuts for fast interactive solving (A-D / 1-4 for MCQ, Enter to check/continue)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isCompleted || showExitDialog || showBasicsDialog || !currentStep) {
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        target?.isContentEditable;

      if (isTyping) return;

      if (e.key === 'Enter') {
        if (isCurrentStepSolved) {
          e.preventDefault();
          handleContinue();
        } else if (hasInteracted) {
          e.preventDefault();
          handleCheckAnswer();
        }
        return;
      }

      if (currentStep.type === 'mcq' && !isCurrentStepSolved) {
        const keyLower = e.key.toLowerCase();
        const map: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        if (keyLower in map) {
          const idx = map[keyLower];
          if (idx < currentStep.config.options.length) {
            e.preventDefault();
            handleMcqSelect(idx);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isCompleted,
    showExitDialog,
    showBasicsDialog,
    currentStep,
    isCurrentStepSolved,
    hasInteracted,
    handleContinue,
    handleCheckAnswer,
    handleMcqSelect,
  ]);

  const handleRestart = useCallback(() => {
    setStepIndex(0);
    setIsCompleted(false);
    setShowExitDialog(false);
    setSolvedStepIds(new Set());
    setTotalChecks(0);
    setJustEarnedXp(false);
    setShowScratchpad(false);
    setShowInlineHint(false);
    hasNotifiedCompleteRef.current = false;
    setRestartCounter((c) => c + 1);
  }, []);

  if (lesson.steps.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] p-6">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h1 className="text-lg font-semibold text-slate-900">{lesson.title}</h1>
          <p className="mt-2 text-sm text-slate-600">
            This lesson has no steps configured yet.
          </p>
        </div>
      </div>
    );
  }

  const totalXp = calculateTotalXp(solvedStepIds.size);
  const accuracyPercent = calculateAccuracyPercentage(
    solvedStepIds.size,
    totalChecks,
  );
  const labTopicId: TopicId | undefined =
    currentStep?.visualTopicId ?? topicId;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900">
      <LessonTopBar
        totalSteps={lesson.steps.length}
        currentStepIndex={isCompleted ? lesson.steps.length : stepIndex}
        solvedStepIds={solvedStepIds}
        stepIds={lesson.steps.map((s) => s.id)}
        xp={totalXp}
        justEarnedXp={justEarnedXp}
        onCloseClick={() => {
          if (isCompleted && onExit) {
            onExit();
          } else {
            setShowExitDialog(true);
          }
        }}
      />

      {isCompleted || !currentStep ? (
        <CompletionScreen
          lessonTitle={lesson.title}
          totalXp={totalXp}
          bonusXp={bonusXp}
          accuracyPercent={accuracyPercent}
          stepsCompleted={solvedStepIds.size}
          onRestart={handleRestart}
          nextActionLabel={nextActionLabel}
          onNextAction={onNextAction}
          onExit={onExit}
        />
      ) : (
        <>
          {/* Main Centered Lesson Stage (max-width 680px) */}
          <main className="flex-1 px-4 pt-4 pb-44 sm:px-6 sm:pt-5">
            <motion.article
              key={`${currentStep.id}-${restartCounter}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-[680px] rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6"
            >
              {/* Unboxed editorial metadata line + Interactive Study Tools */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-slate-700">{lesson.title}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Step {stepIndex + 1} of {lesson.steps.length}
                  </span>
                  {currentStep.isCustomCms && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-emerald-700">
                        Curated
                      </span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowScratchpad((v) => !v)}
                    aria-expanded={showScratchpad}
                    className={`inline-flex min-h-[32px] items-center gap-1.5 text-xs font-medium transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                      showScratchpad
                        ? 'text-blue-700 font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Scratchpad</span>
                  </button>

                  {!isCurrentStepSolved && (
                    <button
                      type="button"
                      onClick={() => setShowInlineHint((v) => !v)}
                      aria-expanded={showInlineHint}
                      className={`inline-flex min-h-[32px] items-center gap-1.5 text-xs font-medium transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 ${
                        showInlineHint
                          ? 'text-amber-700 font-semibold'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{showInlineHint ? 'Hide hint' : 'Hint'}</span>
                    </button>
                  )}

                  {topicBasics && (
                    <button
                      type="button"
                      onClick={() => setShowBasicsDialog(true)}
                      className="inline-flex min-h-[32px] items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Basics</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Prompt supporting inline $LaTeX$ and block $$LaTeX$$ */}
              <h1 className="mb-5 text-lg sm:text-[21px] font-semibold leading-snug text-slate-900 text-balance">
                <MathText text={currentStep.prompt} />
              </h1>

              {/* On-demand inline hint card */}
              {showInlineHint && !isCurrentStepSolved && (
                <div
                  data-testid="inline-hint-card"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-sm text-amber-950"
                >
                  <Lightbulb
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 leading-relaxed">
                    <span className="font-semibold text-amber-900">Hint: </span>
                    <MathText text={currentStep.hint} />
                  </div>
                </div>
              )}

              {/* Interactive Live Scratchpad */}
              {showScratchpad && (
                <InteractiveScratchpad
                  onInsertResult={
                    currentStep.type === 'math_input' && !isCurrentStepSolved
                      ? handleMathInputChange
                      : undefined
                  }
                  onClose={() => setShowScratchpad(false)}
                />
              )}

              {/* Topic-Aware Interactive Visual Lab bound directly to this problem */}
              {labTopicId && currentStep.type !== 'interactive_graph' && (
                <InteractiveProblemLab
                  key={currentStep.id}
                  topicId={labTopicId}
                  stepId={currentStep.id}
                  prompt={currentStep.prompt}
                />
              )}

              {/* Active Widget Slot */}
              <div className="mt-5">
                {currentStep.type === 'mcq' && (
                  <McqWidget
                    key={currentStep.id}
                    config={currentStep.config}
                    selectedIndex={selectedMcqIndex}
                    onSelect={handleMcqSelect}
                    isSolved={isCurrentStepSolved}
                    isWrongAttempt={feedbackStatus === 'wrong'}
                  />
                )}

                {currentStep.type === 'math_input' && (
                  <MathInputWidget
                    key={currentStep.id}
                    config={currentStep.config}
                    value={mathInputValue}
                    onChange={handleMathInputChange}
                    onSubmit={handleCheckAnswer}
                    isSolved={isCurrentStepSolved}
                    isWrongAttempt={feedbackStatus === 'wrong'}
                  />
                )}

                {currentStep.type === 'interactive_graph' && (
                  <InteractiveGraphWidget
                    key={`${currentStep.id}-${restartCounter}`}
                    config={currentStep.config}
                    currentPoint={graphPoint}
                    onPointChange={handleGraphPointChange}
                    isSolved={isCurrentStepSolved}
                    isWrongAttempt={feedbackStatus === 'wrong'}
                  />
                )}
              </div>
            </motion.article>
          </main>

          {/* Pinned Bottom Feedback Drawer + Action Bar */}
          <div className="fixed inset-x-0 bottom-0 z-20">
            <FeedbackDrawer
              status={feedbackStatus}
              hint={currentStep.hint}
              explanation={currentStep.explanation}
            />

            <div className="border-t border-slate-200 bg-white/95 backdrop-blur-sm">
              <div className="mx-auto flex max-w-[680px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                <p className="hidden text-xs text-slate-500 sm:block">
                  {isCurrentStepSolved
                    ? 'Step solved — ready to move forward'
                    : hasInteracted
                      ? 'Press Check Answer to verify your solution'
                      : 'Interact with the problem above to begin'}
                </p>

                {isCurrentStepSolved ? (
                  <button
                    type="button"
                    onClick={handleContinue}
                    className="ml-auto inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                  >
                    <span>Continue</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCheckAnswer}
                    disabled={!hasInteracted}
                    className="ml-auto inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 whitespace-nowrap shrink-0"
                  >
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Check Answer</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Quick Basics Reference Sheet Modal */}
      {showBasicsDialog && topicBasics && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="basics-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between gap-4">
              <h2
                id="basics-modal-title"
                className="text-lg font-semibold text-slate-900"
              >
                Core formulas &amp; basics
              </h2>
              <button
                type="button"
                onClick={() => setShowBasicsDialog(false)}
                aria-label="Close basics reference"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {topicId && (
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <TopicVectorArt topicId={topicId} className="h-36 w-full" />
              </div>
            )}
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              <MathText text={topicBasics.summary} />
            </p>
            <div className="mt-4 divide-y divide-slate-100 border-y border-slate-200">
              {topicBasics.keyRules.map((rule) => (
                <div
                  key={rule.label}
                  className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                >
                  <span className="text-xs font-medium text-slate-500">
                    {rule.label}
                  </span>
                  <span className="text-sm text-slate-900">
                    <MathText text={rule.formula} />
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowBasicsDialog(false)}
                className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
              >
                Back to question
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Exit / Restart Confirmation Dialog */}
      {showExitDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-lg">
            <h2
              id="exit-dialog-title"
              className="text-lg font-semibold text-slate-900"
            >
              Pause {lesson.title}?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              You have earned{' '}
              <span className="font-semibold tabular-nums text-slate-900">
                {totalXp} XP
              </span>{' '}
              across{' '}
              <span className="font-semibold tabular-nums text-slate-900">
                {solvedStepIds.size} of {lesson.steps.length}
              </span>{' '}
              steps. You can resume, restart, or return to the topic menu.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
              {onExit && (
                <button
                  type="button"
                  onClick={onExit}
                  className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
                >
                  Back to Topic
                </button>
              )}
              <button
                type="button"
                onClick={handleRestart}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={() => setShowExitDialog(false)}
                className="min-h-[40px] rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
              >
                Resume
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
