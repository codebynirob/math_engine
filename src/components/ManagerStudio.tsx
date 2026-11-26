import { useMemo, useState } from 'react';
import {
  Database,
  Edit3,
  Eye,
  LogIn,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { MATH_TOPICS, getTopicById } from '../data/topics';
import type { TopicId } from '../types/curriculum';
import { getDifficultyForDay } from '../utils/topicGenerator';
import type { CmsProblem, CmsProblemInput } from '../utils/problemValidation';
import { ManagerStudioArt } from './EditorialIllustrations';
import { TopicVectorArt } from './TopicVectorArt';
import { MathText } from './MathText';
import { ProblemEditorModal } from './ProblemEditorModal';

interface ManagerStudioProps {
  user: User | null;
  isManager: boolean;
  problems: CmsProblem[];
  onSignIn: () => void;
  onCreateProblem: (input: CmsProblemInput) => Promise<void>;
  onUpdateProblem: (id: string, input: CmsProblemInput) => Promise<void>;
  onDeleteProblem: (id: string) => Promise<void>;
  onSeedStarterProblems: () => Promise<void>;
  onTestPlayProblem: (problem: CmsProblem) => void;
  onSwitchToLearner: () => void;
}

const WIDGET_LABELS: Record<CmsProblem['type'], string> = {
  mcq: 'Multiple Choice',
  math_input: 'Math Input',
  interactive_graph: '2D Graph',
};

export function ManagerStudio({
  user,
  isManager,
  problems,
  onSignIn,
  onCreateProblem,
  onUpdateProblem,
  onDeleteProblem,
  onSeedStarterProblems,
  onTestPlayProblem,
  onSwitchToLearner,
}: ManagerStudioProps) {
  const [topicFilter, setTopicFilter] = useState<'all' | TopicId>('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<CmsProblem | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredProblems = useMemo(() => {
    if (topicFilter === 'all') return problems;
    return problems.filter((p) => p.topicId === topicFilter);
  }, [problems, topicFilter]);

  const stats = useMemo(() => {
    const published = problems.filter((p) => p.status === 'published').length;
    const drafts = problems.length - published;
    const topicsCovered = new Set(problems.map((p) => p.topicId)).size;
    return { total: problems.length, published, drafts, topicsCovered };
  }, [problems]);

  const handleSave = async (input: CmsProblemInput, existingId?: string) => {
    if (existingId) {
      await onUpdateProblem(existingId, input);
    } else {
      await onCreateProblem(input);
    }
  };

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      await onSeedStarterProblems();
    } finally {
      setIsSeeding(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1140px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* 2-Column Visual Studio Hero */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Curriculum CMS · Firestore Problem Database
            </p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Author visual math problems for every day tier
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-slate-600 max-w-xl">
              Publish multiple-choice, symbolic LaTeX, or interactive 2D graph
              challenges directly to the database. Published problems appear
              immediately in learners&apos; daily lessons.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isManager ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProblem(null);
                    setEditorOpen(true);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add New Problem</span>
                </button>

                {problems.length === 0 && (
                  <button
                    type="button"
                    disabled={isSeeding}
                    onClick={handleSeed}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Sparkles className="h-4 w-4 text-blue-600" aria-hidden="true" />
                    <span>
                      {isSeeding ? 'Seeding…' : 'Add 3 Starter Problems'}
                    </span>
                  </button>
                )}
              </>
            ) : !user ? (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In as Manager</span>
              </button>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm text-amber-800 font-medium">
                  Signed in as Learner (read-only CMS view)
                </span>
                <button
                  type="button"
                  onClick={onSwitchToLearner}
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  Go to Learner Hub
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Crisp Vector Studio Illustration */}
        <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50">
          <ManagerStudioArt className="h-full w-full min-h-[180px] object-cover" />
        </div>
      </section>

      {/* Full-Width 4-Column Database Metrics Strip */}
      <dl className="grid grid-cols-2 divide-y sm:divide-y-0 sm:grid-cols-4 sm:divide-x divide-slate-200 rounded-2xl border border-slate-200/90 bg-white py-5">
        <div className="px-6 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Total Problems</dt>
          <dd
            data-testid="cms-total-count"
            className="mt-1 text-2xl font-bold tabular-nums text-slate-900"
          >
            {stats.total}
          </dd>
        </div>
        <div className="px-6 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Published Live</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums text-emerald-700">
            {stats.published}
          </dd>
        </div>
        <div className="px-6 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Drafts</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-700">
            {stats.drafts}
          </dd>
        </div>
        <div className="px-6 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Topics Covered</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
            {stats.topicsCovered} / 11
          </dd>
        </div>
      </dl>

      {/* Role Status Callout when Signed Out */}
      {!user && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <ShieldCheck
              className="mt-0.5 h-5 w-5 shrink-0 text-blue-600"
              aria-hidden="true"
            />
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Manager authentication required for database edits
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Sign in with your Google manager account to create, edit, or
                publish problems. Below is the live published database visible
                to learners.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In with Google</span>
          </button>
        </div>
      )}

      {/* Filter & Problem Catalog */}
      <section aria-labelledby="cms-catalog-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <h2
              id="cms-catalog-heading"
              className="text-lg font-semibold tracking-tight text-slate-900"
            >
              Problem Database
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="cms-filter-topic" className="text-xs font-medium text-slate-500">
              Filter topic
            </label>
            <select
              id="cms-filter-topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value as 'all' | TopicId)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All 11 Topics ({problems.length})</option>
              {MATH_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredProblems.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <div className="mx-auto mb-4 h-24 w-44 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <TopicVectorArt
                topicId={topicFilter === 'all' ? 'functions' : topicFilter}
              />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              No custom problems in this filter yet
            </h3>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
              Learners automatically receive adaptive generated problems for
              every day—add your own curated problems here to customize any
              topic and day tier.
            </p>
            {isManager && (
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEditingProblem(null);
                    setEditorOpen(true);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create First Problem</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredProblems.map((prob) => {
              const topic = getTopicById(prob.topicId);
              const tier = getDifficultyForDay(prob.day);

              return (
                <article
                  key={prob.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5"
                >
                  <div>
                    {/* Visual mini thumbnail + clean unboxed metadata */}
                    <div className="flex items-start gap-4">
                      <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <TopicVectorArt topicId={prob.topicId} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
                          <span className="font-semibold text-slate-800">
                            {topic?.title ?? prob.topicId}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            Day {prob.day} ({tier.label})
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{WIDGET_LABELS[prob.type]}</span>
                        </div>

                        <div className="mt-1 flex items-center gap-2 text-xs">
                          <span
                            className={
                              prob.status === 'published'
                                ? 'font-semibold text-emerald-700'
                                : 'font-semibold text-amber-700'
                            }
                          >
                            {prob.status === 'published'
                              ? 'Published'
                              : 'Draft'}
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="truncate text-slate-500">
                            by {prob.authorName}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 text-sm leading-relaxed text-slate-900 line-clamp-3">
                      <MathText text={prob.prompt} />
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() => onTestPlayProblem(prob)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Preview &amp; Solve</span>
                    </button>

                    {isManager && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            void onUpdateProblem(prob.id, {
                              topicId: prob.topicId,
                              day: prob.day,
                              type: prob.type,
                              status:
                                prob.status === 'published'
                                  ? 'draft'
                                  : 'published',
                              prompt: prob.prompt,
                              hint: prob.hint,
                              explanation: prob.explanation,
                              visualStyle: prob.visualStyle,
                              config: prob.config,
                            });
                          }}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {prob.status === 'published'
                              ? 'Unpublish'
                              : 'Publish'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEditingProblem(prob);
                            setEditorOpen(true);
                          }}
                          aria-label={`Edit problem in ${topic?.title ?? prob.topicId}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap"
                        >
                          <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        {confirmDeleteId === prob.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmDeleteId(null);
                              void onDeleteProblem(prob.id);
                            }}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(prob.id)}
                            aria-label={`Delete problem in ${topic?.title ?? prob.topicId}`}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 whitespace-nowrap"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {editorOpen && isManager && (
        <ProblemEditorModal
          initialProblem={editingProblem}
          defaultTopicId={topicFilter === 'all' ? 'functions' : topicFilter}
          onSave={handleSave}
          onClose={() => {
            setEditorOpen(false);
            setEditingProblem(null);
          }}
        />
      )}
    </main>
  );
}
