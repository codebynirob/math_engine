import { useState } from 'react';
import { Check, Plus, Trash2, X } from 'lucide-react';
import { MATH_TOPICS } from '../data/topics';
import type { TopicId } from '../types/curriculum';
import type {
  InteractiveGraphConfig,
  MathInputConfig,
  McqConfig,
  StepType,
} from '../types/lesson';
import { getDifficultyForDay } from '../utils/topicGenerator';
import {
  validateCmsProblemInput,
  type CmsProblem,
  type CmsProblemInput,
  type ProblemStatus,
  type ProblemVisualStyle,
} from '../utils/problemValidation';
import { MathText } from './MathText';
import { TopicVectorArt } from './TopicVectorArt';

interface ProblemEditorModalProps {
  initialProblem: CmsProblem | null;
  defaultTopicId: TopicId;
  onSave: (input: CmsProblemInput, existingId?: string) => Promise<void>;
  onClose: () => void;
}

export function ProblemEditorModal({
  initialProblem,
  defaultTopicId,
  onSave,
  onClose,
}: ProblemEditorModalProps) {
  const [topicId, setTopicId] = useState<TopicId>(
    initialProblem?.topicId ?? defaultTopicId,
  );
  const [day, setDay] = useState<number>(initialProblem?.day ?? 1);
  const [type, setType] = useState<StepType>(initialProblem?.type ?? 'mcq');
  const [status, setStatus] = useState<ProblemStatus>(
    initialProblem?.status ?? 'published',
  );
  const [visualStyle, setVisualStyle] = useState<ProblemVisualStyle>(
    initialProblem?.visualStyle ?? 'topic_diagram',
  );
  const [prompt, setPrompt] = useState(initialProblem?.prompt ?? '');
  const [hint, setHint] = useState(initialProblem?.hint ?? '');
  const [explanation, setExplanation] = useState(
    initialProblem?.explanation ?? '',
  );

  // MCQ config state
  const initMcq =
    initialProblem?.type === 'mcq'
      ? (initialProblem.config as McqConfig)
      : { options: ['', '', '', ''], correctIndex: 0 };
  const [mcqOptions, setMcqOptions] = useState<string[]>(initMcq.options);
  const [mcqCorrectIndex, setMcqCorrectIndex] = useState<number>(
    initMcq.correctIndex,
  );

  // Math Input config state
  const initMath =
    initialProblem?.type === 'math_input'
      ? (initialProblem.config as MathInputConfig)
      : { placeholder: 'Enter exact expression (e.g. 2x + 2)', solutionLatex: '' };
  const [mathPlaceholder, setMathPlaceholder] = useState(initMath.placeholder);
  const [mathSolution, setMathSolution] = useState(initMath.solutionLatex);

  // Interactive Graph config state
  const initGraph =
    initialProblem?.type === 'interactive_graph'
      ? (initialProblem.config as InteractiveGraphConfig)
      : {
          targetPoint: [2, -1] as [number, number],
          initialPoint: [-1, 2] as [number, number],
          tolerance: 0.35,
          functionType: 'quadratic' as const,
        };
  const [graphFnType, setGraphFnType] = useState<'linear' | 'quadratic'>(
    initGraph.functionType,
  );
  const [targetX, setTargetX] = useState(String(initGraph.targetPoint[0]));
  const [targetY, setTargetY] = useState(String(initGraph.targetPoint[1]));
  const [initX, setInitX] = useState(String(initGraph.initialPoint[0]));
  const [initY, setInitY] = useState(String(initGraph.initialPoint[1]));
  const [tolerance, setTolerance] = useState(String(initGraph.tolerance));

  const [errors, setErrors] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const tier = getDifficultyForDay(day);

  const buildPayload = (): CmsProblemInput => {
    let config: McqConfig | MathInputConfig | InteractiveGraphConfig;
    if (type === 'mcq') {
      config = {
        options: mcqOptions.map((o) => o.trim()),
        correctIndex: mcqCorrectIndex,
      };
    } else if (type === 'math_input') {
      config = {
        placeholder: mathPlaceholder.trim(),
        solutionLatex: mathSolution.trim(),
      };
    } else {
      config = {
        targetPoint: [Number(targetX), Number(targetY)],
        initialPoint: [Number(initX), Number(initY)],
        tolerance: Number(tolerance),
        functionType: graphFnType,
      };
    }

    return {
      topicId,
      day,
      type,
      status,
      visualStyle,
      prompt,
      hint,
      explanation,
      config,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildPayload();
    const result = validateCmsProblemInput(payload);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors([]);
    setIsSaving(true);
    try {
      await onSave(payload, initialProblem?.id);
      onClose();
    } catch (err) {
      setErrors([
        err instanceof Error ? err.message : 'Unable to save problem.',
      ]);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="problem-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-6 backdrop-blur-[2px]"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="problem-editor-title"
              className="text-lg font-semibold text-slate-900"
            >
              {initialProblem ? 'Edit Problem' : 'Add New Problem'}
            </h2>
            <p className="text-xs text-slate-500">
              Supports inline <code>$LaTeX$</code> and block <code>$$LaTeX$$</code> equations.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close problem editor"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {errors.length > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950"
            >
              <ul className="list-disc pl-4 space-y-1">
                {errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Topic + Visual Thumbnail + Day + Status Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-start">
            <div className="sm:col-span-5">
              <label
                htmlFor="cms-topic"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Math Topic
              </label>
              <select
                id="cms-topic"
                value={topicId}
                onChange={(e) => setTopicId(e.target.value as TopicId)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                {MATH_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label
                htmlFor="cms-day"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Day Tier · <span className="text-blue-700">{tier.label}</span>
              </label>
              <input
                id="cms-day"
                type="number"
                min={1}
                max={30}
                value={day}
                onChange={(e) =>
                  setDay(Math.max(1, Math.min(30, Number(e.target.value) || 1)))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div className="sm:col-span-3">
              <label
                htmlFor="cms-status"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Visibility
              </label>
              <select
                id="cms-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ProblemStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          {/* Interactive Widget Type & Visual Style */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12 items-center">
            <div className="sm:col-span-7">
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Interactive Widget Type
              </span>
              <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
                {(
                  [
                    { id: 'mcq', label: 'Multiple Choice' },
                    { id: 'math_input', label: 'Math Input' },
                    { id: 'interactive_graph', label: '2D Graph' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setType(item.id)}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                      type === item.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-5">
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Header Vector Visual
              </span>
              <div className="flex items-center gap-3">
                <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                  <TopicVectorArt topicId={topicId} />
                </div>
                <select
                  aria-label="Visual illustration style"
                  value={visualStyle}
                  onChange={(e) =>
                    setVisualStyle(e.target.value as ProblemVisualStyle)
                  }
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="topic_diagram">Show topic diagram</option>
                  <option value="none">Hide diagram</option>
                </select>
              </div>
            </div>
          </div>

          {/* Prompt + Live KaTeX Preview */}
          <div className="space-y-2">
            <label
              htmlFor="cms-prompt"
              className="block text-xs font-semibold text-slate-700"
            >
              Problem Prompt
            </label>
            <textarea
              id="cms-prompt"
              rows={3}
              required
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Evaluate the derivative of $f(x) = 3x^2 + 2x$ at $x = 2$."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
            />
            {prompt.trim() && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900">
                <div className="mb-1 text-[11px] font-medium text-slate-500">
                  Live KaTeX Preview
                </div>
                <MathText text={prompt} />
              </div>
            )}
          </div>

          {/* Widget-Specific Builder */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
            {type === 'mcq' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Answer Choices (select the correct option)
                  </span>
                  {mcqOptions.length < 6 && (
                    <button
                      type="button"
                      onClick={() => setMcqOptions([...mcqOptions, ''])}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add choice</span>
                    </button>
                  )}
                </div>

                {mcqOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setMcqCorrectIndex(idx)}
                      aria-label={`Mark option ${idx + 1} as correct`}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                        mcqCorrectIndex === idx
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 bg-white text-slate-500 hover:border-slate-400'
                      }`}
                    >
                      {mcqCorrectIndex === idx ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        String.fromCharCode(65 + idx)
                      )}
                    </button>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => {
                        const next = [...mcqOptions];
                        next[idx] = e.target.value;
                        setMcqOptions(next);
                      }}
                      placeholder={`Option ${String.fromCharCode(65 + idx)} (supports $LaTeX$)`}
                      className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                    />
                    {mcqOptions.length > 2 && (
                      <button
                        type="button"
                        aria-label={`Remove option ${idx + 1}`}
                        onClick={() => {
                          const next = mcqOptions.filter((_, i) => i !== idx);
                          setMcqOptions(next);
                          if (mcqCorrectIndex >= next.length) {
                            setMcqCorrectIndex(0);
                          }
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {type === 'math_input' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cms-math-sol"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Solution LaTeX (checked symbolically)
                  </label>
                  <input
                    id="cms-math-sol"
                    type="text"
                    value={mathSolution}
                    onChange={(e) => setMathSolution(e.target.value)}
                    placeholder="e.g. 2(x+1) or 3/4"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cms-math-ph"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Input Placeholder
                  </label>
                  <input
                    id="cms-math-ph"
                    type="text"
                    value={mathPlaceholder}
                    onChange={(e) => setMathPlaceholder(e.target.value)}
                    placeholder="e.g. Enter exact value"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {type === 'interactive_graph' && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
                <div className="col-span-2">
                  <label
                    htmlFor="cms-graph-fn"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Curve Type
                  </label>
                  <select
                    id="cms-graph-fn"
                    value={graphFnType}
                    onChange={(e) =>
                      setGraphFnType(e.target.value as 'linear' | 'quadratic')
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                  >
                    <option value="quadratic">Quadratic (Parabola)</option>
                    <option value="linear">Linear (Line)</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="cms-tx"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Target X
                  </label>
                  <input
                    id="cms-tx"
                    type="number"
                    step="0.5"
                    value={targetX}
                    onChange={(e) => setTargetX(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cms-ty"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Target Y
                  </label>
                  <input
                    id="cms-ty"
                    type="number"
                    step="0.5"
                    value={targetY}
                    onChange={(e) => setTargetY(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cms-ix"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Start X
                  </label>
                  <input
                    id="cms-ix"
                    type="number"
                    step="0.5"
                    value={initX}
                    onChange={(e) => setInitX(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="cms-iy"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Start Y
                  </label>
                  <input
                    id="cms-iy"
                    type="number"
                    step="0.5"
                    value={initY}
                    onChange={(e) => setInitY(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm"
                  />
                </div>
                <div className="col-span-2 sm:col-span-3">
                  <label
                    htmlFor="cms-tol"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tolerance Radius ({tolerance})
                  </label>
                  <input
                    id="cms-tol"
                    type="range"
                    min="0.15"
                    max="1.0"
                    step="0.05"
                    value={tolerance}
                    onChange={(e) => setTolerance(e.target.value)}
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Hint & Explanation */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cms-hint"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Hint (shown when wrong)
              </label>
              <textarea
                id="cms-hint"
                rows={3}
                required
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="Guide the learner without giving away the final number."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cms-explanation"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Explanation (shown when solved)
              </label>
              <textarea
                id="cms-explanation"
                rows={3}
                required
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explain the key mathematical insight cleanly."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[42px] rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
            >
              {isSaving
                ? 'Saving…'
                : initialProblem
                  ? 'Save Changes'
                  : 'Publish to Database'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
