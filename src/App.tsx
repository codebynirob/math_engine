import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { MATH_TOPICS, getTopicById } from './data/topics';
import type { GameProgressState, TopicId } from './types/curriculum';
import {
  loadGameProgress,
  recordDayCompletion,
  saveGameProgress,
} from './utils/gameProgress';
import {
  generateLessonForTopicDay,
  getDifficultyForDay,
} from './utils/topicGenerator';
import {
  cmsProblemToLessonStep,
  type CmsProblem,
  type CmsProblemInput,
} from './utils/problemValidation';
import {
  BOOTSTRAPPED_MANAGER_EMAIL,
  auth,
  googleProvider,
} from './lib/firebase';
import {
  STARTER_CMS_PROBLEMS,
  checkIsManagerUser,
  createCmsProblem,
  deleteCmsProblem,
  loadRemoteLearnerProgress,
  saveRemoteLearnerProgress,
  subscribeManagerProblems,
  subscribePublishedProblems,
  updateCmsProblem,
} from './lib/cmsService';
import { TopNavHeader, type WorkspaceSection } from './components/TopNavHeader';
import { TopicHub } from './components/TopicHub';
import { TopicOverview } from './components/TopicOverview';
import { LessonPlayer } from './components/LessonPlayer';
import { ManagerStudio } from './components/ManagerStudio';
import { LoginWindow } from './components/LoginWindow';

type ActiveView =
  | { kind: 'hub' }
  | { kind: 'topic'; topicId: TopicId }
  | { kind: 'lesson'; topicId: TopicId; day: number }
  | { kind: 'manager' }
  | { kind: 'preview_problem'; problem: CmsProblem };

function mergeProgressStates(
  local: GameProgressState,
  remote: GameProgressState,
): GameProgressState {
  const mergedTopics: GameProgressState['topics'] = { ...remote.topics };
  for (const [key, localRec] of Object.entries(local.topics)) {
    const topicId = key as TopicId;
    if (!localRec) continue;
    const remoteRec = mergedTopics[topicId];
    if (!remoteRec) {
      mergedTopics[topicId] = localRec;
    } else {
      mergedTopics[topicId] = {
        unlockedDay: Math.max(localRec.unlockedDay, remoteRec.unlockedDay),
        completedDays: {
          ...localRec.completedDays,
          ...remoteRec.completedDays,
        },
      };
    }
  }

  return {
    totalXp: Math.max(local.totalXp, remote.totalXp),
    streakDays: Math.max(local.streakDays, remote.streakDays),
    topics: mergedTopics,
  };
}

export default function App() {
  const [progress, setProgress] = useState<GameProgressState>(() =>
    loadGameProgress(),
  );
  const [view, setView] = useState<ActiveView>({ kind: 'hub' });

  // Auth & RBAC state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [guestEntered, setGuestEntered] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1',
  );
  const [isManager, setIsManager] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Live Firestore CMS problem lists
  const [publishedProblems, setPublishedProblems] = useState<CmsProblem[]>([]);
  const [managerProblems, setManagerProblems] = useState<CmsProblem[]>([]);

  // Persist local progress immediately
  useEffect(() => {
    saveGameProgress(progress);
  }, [progress]);

  // Reset scroll to top on view transitions
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [view]);

  // Subscribe to Firebase Auth & sync remote learner progress + manager role
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (nextUser) {
        try {
          const managerFlag = await checkIsManagerUser(nextUser);
          setIsManager(managerFlag);
        } catch {
          setIsManager(false);
        }

        try {
          const remote = await loadRemoteLearnerProgress(nextUser.uid);
          if (remote) {
            setProgress((local) => mergeProgressStates(local, remote));
          }
        } catch {
          // Keep local progress if remote fetch fails
        }
      } else {
        setIsManager(false);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Live subscription to published CMS problems (accessible to all learners & visitors)
  useEffect(() => {
    const unsub = subscribePublishedProblems(
      (list) => setPublishedProblems(list),
      () => {
        // Keep empty list gracefully if offline
      },
    );
    return () => unsub();
  }, []);

  // Live subscription to Manager CMS problem catalog (drafts + published)
  useEffect(() => {
    if (!user || !isManager) {
      setManagerProblems([]);
      return;
    }
    const isBootstrapped =
      user.emailVerified && user.email === BOOTSTRAPPED_MANAGER_EMAIL;
    const unsub = subscribeManagerProblems(
      user,
      isBootstrapped,
      (list) => setManagerProblems(list),
      () => {
        // Fallback to publishedProblems if query fails
      },
    );
    return () => unsub();
  }, [user, isManager]);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to complete sign-in.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setManagerProblems([]);
    setGuestEntered(false);
    setView({ kind: 'hub' });
  }, []);

  const handleNavigateSection = useCallback((section: WorkspaceSection) => {
    if (section === 'manager') {
      setView({ kind: 'manager' });
    } else {
      setView({ kind: 'hub' });
    }
  }, []);

  const activeTopic = useMemo(() => {
    if (view.kind === 'topic' || view.kind === 'lesson') {
      return getTopicById(view.topicId);
    }
    if (view.kind === 'preview_problem') {
      return getTopicById(view.problem.topicId);
    }
    return undefined;
  }, [view]);

  const activeLesson = useMemo(() => {
    if (view.kind === 'lesson') {
      return generateLessonForTopicDay(
        view.topicId,
        view.day,
        publishedProblems,
      );
    }
    if (view.kind === 'preview_problem') {
      const topic = getTopicById(view.problem.topicId);
      return {
        id: `preview-${view.problem.id}`,
        title: `${topic?.title ?? view.problem.topicId} · Day ${view.problem.day} Preview`,
        steps: [cmsProblemToLessonStep(view.problem)],
      };
    }
    return undefined;
  }, [view, publishedProblems]);

  const handleLessonComplete = useCallback(
    (summary: {
      totalXp: number;
      accuracyPercent: number;
      stepsCompleted: number;
    }) => {
      if (view.kind !== 'lesson') return;
      setProgress((prev) => {
        const next = recordDayCompletion(
          prev,
          view.topicId,
          view.day,
          summary.accuracyPercent,
          summary.totalXp,
        );
        if (user?.emailVerified) {
          void saveRemoteLearnerProgress(user.uid, next).catch(() => {
            // Local storage still preserves progress
          });
        }
        return next;
      });
    },
    [view, user],
  );

  const handleCreateProblem = useCallback(
    async (input: CmsProblemInput) => {
      if (!user) throw new Error('Sign in as a Manager to add problems.');
      await createCmsProblem(user, input);
    },
    [user],
  );

  const handleUpdateProblem = useCallback(
    async (id: string, input: CmsProblemInput) => {
      await updateCmsProblem(id, input);
    },
    [],
  );

  const handleDeleteProblem = useCallback(async (id: string) => {
    await deleteCmsProblem(id);
  }, []);

  const handleSeedStarterProblems = useCallback(async () => {
    if (!user) return;
    for (const starter of STARTER_CMS_PROBLEMS) {
      await createCmsProblem(user, starter);
    }
  }, [user]);

  // Fullscreen Lesson Player (Daily Game Lesson or Manager Single-Problem Preview)
  if (view.kind === 'lesson' && activeLesson && activeTopic) {
    const tier = getDifficultyForDay(view.day);
    const nextDay = view.day + 1;
    const nextTier = getDifficultyForDay(nextDay);

    return (
      <LessonPlayer
        key={`${view.topicId}-day-${view.day}`}
        lesson={activeLesson}
        topicId={activeTopic.id}
        topicBasics={activeTopic.basics}
        bonusXp={tier.xpBonus}
        nextActionLabel={`Play Day ${nextDay} · ${nextTier.label}`}
        onNextAction={() =>
          setView({ kind: 'lesson', topicId: view.topicId, day: nextDay })
        }
        onExit={() => setView({ kind: 'topic', topicId: view.topicId })}
        onLessonComplete={handleLessonComplete}
      />
    );
  }

  if (view.kind === 'preview_problem' && activeLesson && activeTopic) {
    return (
      <LessonPlayer
        key={`preview-${view.problem.id}`}
        lesson={activeLesson}
        topicId={activeTopic.id}
        topicBasics={activeTopic.basics}
        bonusXp={0}
        nextActionLabel="Back to Manager Studio"
        onNextAction={() => setView({ kind: 'manager' })}
        onExit={() => setView({ kind: 'manager' })}
      />
    );
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white px-6 py-5 text-sm font-medium text-slate-600">
          Loading Axiom…
        </div>
      </div>
    );
  }

  if (!user && !guestEntered) {
    return (
      <LoginWindow
        isSigningIn={isSigningIn}
        authError={authError}
        liveProblemsCount={publishedProblems.length}
        onGoogleSignIn={() => void handleSignIn()}
        onContinueAsGuest={() => {
          setAuthError(null);
          setGuestEntered(true);
        }}
      />
    );
  }

  const activeSection: WorkspaceSection =
    view.kind === 'manager' ? 'manager' : 'learn';

  // For Manager Studio: show all manager problems (including drafts) if manager, otherwise published catalog
  const studioProblems = isManager ? managerProblems : publishedProblems;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <TopNavHeader
        activeSection={activeSection}
        onNavigateSection={handleNavigateSection}
        user={user}
        isManager={isManager}
        authLoading={authLoading}
        onSignIn={() => void handleSignIn()}
        onSignOut={() => void handleSignOut()}
        totalXp={progress.totalXp}
        streakDays={progress.streakDays}
      />

      {authError && (
        <div
          role="alert"
          className="mx-auto mt-4 max-w-[1140px] px-4 sm:px-6"
        >
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            {authError}
          </div>
        </div>
      )}

      {view.kind === 'manager' ? (
        <ManagerStudio
          user={user}
          isManager={isManager}
          problems={studioProblems}
          onSignIn={() => void handleSignIn()}
          onCreateProblem={handleCreateProblem}
          onUpdateProblem={handleUpdateProblem}
          onDeleteProblem={handleDeleteProblem}
          onSeedStarterProblems={handleSeedStarterProblems}
          onTestPlayProblem={(problem) =>
            setView({ kind: 'preview_problem', problem })
          }
          onSwitchToLearner={() => setView({ kind: 'hub' })}
        />
      ) : view.kind === 'topic' && activeTopic ? (
        <TopicOverview
          topic={activeTopic}
          progress={progress}
          publishedProblems={publishedProblems}
          onBack={() => setView({ kind: 'hub' })}
          onStartDay={(day) =>
            setView({ kind: 'lesson', topicId: activeTopic.id, day })
          }
        />
      ) : (
        <TopicHub
          topics={MATH_TOPICS}
          progress={progress}
          publishedProblems={publishedProblems}
          onSelectTopic={(topicId) => setView({ kind: 'topic', topicId })}
          onOpenManagerStudio={() => setView({ kind: 'manager' })}
        />
      )}
    </div>
  );
}
