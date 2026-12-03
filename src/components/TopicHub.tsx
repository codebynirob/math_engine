import { useMemo, useState } from 'react';
import { ArrowRight, Play, Trophy } from 'lucide-react';
import type {
  GameProgressState,
  TopicCategory,
  TopicDefinition,
  TopicId,
} from '../types/curriculum';
import { getPlayerRank, getTopicProgress } from '../utils/gameProgress';
import { getDifficultyForDay } from '../utils/topicGenerator';
import type { CmsProblem } from '../utils/problemValidation';
import { HeroMathAtlasArt } from './EditorialIllustrations';
import { TopicVectorArt } from './TopicVectorArt';
import { KnowledgeTree } from './KnowledgeTree';

interface TopicHubProps {
  topics: TopicDefinition[];
  progress: GameProgressState;
  publishedProblems: CmsProblem[];
  onSelectTopic: (topicId: TopicId) => void;
  onOpenManagerStudio: () => void;
}

type FilterOption = 'all' | TopicCategory;

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All Topics' },
  { id: 'foundations', label: 'Foundations' },
  { id: 'analysis', label: 'Analysis' },
  { id: 'discrete-linear', label: 'Discrete & Linear' },
];

export function TopicHub({
  topics,
  progress,
  publishedProblems,
  onSelectTopic,
  onOpenManagerStudio,
}: TopicHubProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const rank = getPlayerRank(progress.totalXp);

  const visibleTopics =
    activeFilter === 'all'
      ? topics
      : topics.filter((t) => t.category === activeFilter);

  const totalCompletedDays = Object.values(progress.topics).reduce(
    (sum, rec) => sum + Object.keys(rec?.completedDays ?? {}).length,
    0,
  );

  const customCountsByTopic = useMemo(() => {
    const counts: Partial<Record<TopicId, number>> = {};
    for (const prob of publishedProblems) {
      if (prob.status === 'published') {
        counts[prob.topicId] = (counts[prob.topicId] ?? 0) + 1;
      }
    }
    return counts;
  }, [publishedProblems]);

  // Recommend the first topic the user has started, or Functions as default
  const recommendedTopicId: TopicId = useMemo(() => {
    const started = topics.find(
      (t) => Object.keys(getTopicProgress(progress, t.id).completedDays).length > 0,
    );
    return started?.id ?? 'functions';
  }, [topics, progress]);

  return (
    <main className="mx-auto max-w-[1140px] px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* 2-Column Visual Hero Split */}
      <section className="grid grid-cols-1 gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 lg:grid-cols-12 items-stretch">
        <div className="flex flex-col justify-between gap-6 lg:col-span-6">
          <div>
            <p className="text-xs font-medium text-blue-700">
              Visual Math Game · 11 Interactive Tracks
            </p>
            <h1 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
              Learn math by seeing and solving
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600 max-w-lg">
              Pick a visual track, scan its core diagram, and solve at least 10
              daily problems that grow harder day by day.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTopic(recommendedTopicId)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Start Playing</span>
            </button>
            <button
              type="button"
              onClick={onOpenManagerStudio}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
            >
              <span>Manager Studio</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 overflow-hidden rounded-xl border border-slate-200/80 bg-slate-50">
          <HeroMathAtlasArt className="h-full w-full min-h-[210px] object-cover" />
        </div>
      </section>

      {/* Full-Width 4-Column Compact Progress Strip */}
      <dl className="grid grid-cols-2 divide-y sm:divide-y-0 sm:grid-cols-4 sm:divide-x divide-slate-200 rounded-2xl border border-slate-200/90 bg-white py-4">
        <div className="px-5 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Current Rank</dt>
          <dd className="mt-1 flex items-center gap-1.5 text-base font-bold text-slate-900">
            <Trophy className="h-4 w-4 text-blue-600 shrink-0" aria-hidden="true" />
            <span className="truncate">
              Lv.{rank.level} {rank.title}
            </span>
          </dd>
        </div>
        <div className="px-5 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Days Cleared</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-slate-900">
            {totalCompletedDays}
          </dd>
        </div>
        <div className="px-5 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">Total XP</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-slate-900">
            {progress.totalXp} XP
          </dd>
        </div>
        <div className="px-5 py-2 sm:py-0">
          <dt className="text-xs font-medium text-slate-500">CMS Problems</dt>
          <dd className="mt-1 text-base font-bold tabular-nums text-emerald-700">
            {publishedProblems.length} live
          </dd>
        </div>
      </dl>

      {/* Interactive Knowledge Tree (D3 / SVG Prerequisite Map) */}
      <KnowledgeTree progress={progress} onSelectTopic={onSelectTopic} />

      {/* Category Filter Toolbar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <h2 className="text-lg font-semibold tracking-tight text-slate-900">
          Choose a topic
        </h2>

        <div
          className="inline-flex items-center gap-1 overflow-x-auto rounded-xl bg-slate-200/70 p-1"
          role="tablist"
          aria-label="Filter topics by category"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(tab.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Visual-First 11-Topic Card Grid */}
      <section aria-label="Math topics">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTopics.map((topic, index) => {
            const record = getTopicProgress(progress, topic.id);
            const completedCount = Object.keys(record.completedDays).length;
            const currentDay = record.unlockedDay;
            const tier = getDifficultyForDay(currentDay);
            const masteryPct = Math.min(100, Math.round((completedCount / 5) * 100));
            const customCount = customCountsByTopic[topic.id] ?? 0;

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => onSelectTopic(topic.id)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left transition-all duration-150 hover:border-blue-300 hover:shadow-[0_10px_28px_-12px_rgba(37,99,235,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
              >
                {/* Crisp Mathematical Vector Illustration Header */}
                <div className="h-36 w-full overflow-hidden border-b border-slate-100 bg-slate-50">
                  <TopicVectorArt
                    topicId={topic.id}
                    className="h-full w-full transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>

                {/* Compact Scannable Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-500">
                      <span className="tabular-nums truncate">
                        {String(index + 1).padStart(2, '0')}. Day {currentDay} ·{' '}
                        <span className="text-blue-700">{tier.label}</span>
                      </span>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-blue-600"
                        aria-hidden="true"
                      />
                    </div>

                    <h3 className="mt-2 text-base font-bold tracking-tight text-slate-900 group-hover:text-blue-700 transition-colors">
                      {topic.title}
                    </h3>

                    {customCount > 0 && (
                      <p className="mt-1 text-xs font-medium text-emerald-700 tabular-nums">
                        +{customCount} custom CMS{' '}
                        {customCount === 1 ? 'problem' : 'problems'}
                      </p>
                    )}
                  </div>

                  {/* Clean Progress Bar */}
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>
                        {completedCount === 0
                          ? 'Basics ready'
                          : `${completedCount} ${completedCount === 1 ? 'day' : 'days'} cleared`}
                      </span>
                      <span>{masteryPct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${masteryPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
