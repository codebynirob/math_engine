import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, X } from 'lucide-react';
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

  const handleRestart = useCallback(() => {
    setStepIndex(0);
    setIsCompleted(false);
    setShowExitDialog(false);
    setSolvedStepIds(new Set());
    setTotalChecks(0);
    setJustEarnedXp(false);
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
          <main className="flex-1 px-4 pt-6 pb-52 sm:px-6 sm:pt-8">
            <motion.article
              key={`${currentStep.id}-${restartCounter}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-[680px] rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8"
            >
              {/* Unboxed editorial metadata line + optional Basics reference */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-2">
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

                {topicBasics && (
                  <button
                    type="button"
                    onClick={() => setShowBasicsDialog(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Review basics</span>
                  </button>
                )}
              </div>

              {/* Optional Vector Diagram Banner for visual-first steps */}
              {currentStep.visualTopicId && currentStep.type !== 'interactive_graph' && (
                <div className="mb-5 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50">
                  <TopicVectorArt
                    topicId={currentStep.visualTopicId}
                    className="h-32 sm:h-36 w-full"
                  />
                </div>
              )}

              {/* Prompt supporting inline $LaTeX$ and block $$LaTeX$$ */}
              <h1 className="text-lg sm:text-[21px] font-semibold leading-snug text-slate-900 text-balance">
                <MathText text={currentStep.prompt} />
              </h1>

              {/* Active Widget Slot */}
              <div className="mt-7">
                {currentStep.type === 'mcq' && (
                  <McqWidget
                    config={currentStep.config}
                    selectedIndex={selectedMcqIndex}
                    onSelect={handleMcqSelect}
                    isSolved={isCurrentStepSolved}
                    isWrongAttempt={feedbackStatus === 'wrong'}
                  />
                )}

                {currentStep.type === 'math_input' && (
                  <MathInputWidget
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
