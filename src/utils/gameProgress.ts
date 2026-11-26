import type {
  GameProgressState,
  TopicId,
  TopicProgressRecord,
} from '../types/curriculum';

const STORAGE_KEY = 'axiom_math_game_progress_v1';

export function createInitialProgress(): GameProgressState {
  return {
    totalXp: 0,
    streakDays: 0,
    topics: {},
  };
}

export function getTopicProgress(
  state: GameProgressState,
  topicId: TopicId,
): TopicProgressRecord {
  return (
    state.topics[topicId] ?? {
      unlockedDay: 1,
      completedDays: {},
    }
  );
}

export function recordDayCompletion(
  state: GameProgressState,
  topicId: TopicId,
  day: number,
  accuracy: number,
  xpEarned: number,
): GameProgressState {
  const existing = getTopicProgress(state, topicId);
  const alreadyCompleted = Boolean(existing.completedDays[day]);

  const prevBest = existing.completedDays[day];
  const updatedDayRecord = {
    accuracy: prevBest ? Math.max(prevBest.accuracy, accuracy) : accuracy,
    xpEarned: prevBest ? Math.max(prevBest.xpEarned, xpEarned) : xpEarned,
    completedAt: new Date().toISOString(),
  };

  const nextUnlockedDay = Math.max(existing.unlockedDay, day + 1);
  const xpDelta = alreadyCompleted ? Math.round(xpEarned * 0.25) : xpEarned;

  return {
    totalXp: state.totalXp + xpDelta,
    streakDays: alreadyCompleted ? state.streakDays : state.streakDays + 1,
    topics: {
      ...state.topics,
      [topicId]: {
        unlockedDay: nextUnlockedDay,
        completedDays: {
          ...existing.completedDays,
          [day]: updatedDayRecord,
        },
      },
    },
  };
}

export function getPlayerRank(totalXp: number): {
  level: number;
  title: string;
  nextLevelXp: number;
} {
  const levels = [
    { minXp: 0, level: 1, title: 'Novice', next: 100 },
    { minXp: 100, level: 2, title: 'Explorer', next: 250 },
    { minXp: 250, level: 3, title: 'Problem Solver', next: 500 },
    { minXp: 500, level: 4, title: 'Analyst', next: 900 },
    { minXp: 900, level: 5, title: 'Master', next: 1500 },
    { minXp: 1500, level: 6, title: 'Grandmaster', next: 2500 },
  ];

  let current = levels[0];
  for (const item of levels) {
    if (totalXp >= item.minXp) {
      current = item;
    }
  }
  return {
    level: current.level,
    title: current.title,
    nextLevelXp: current.next,
  };
}

export function loadGameProgress(): GameProgressState {
  if (typeof window === 'undefined') {
    return createInitialProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<GameProgressState>;
    return {
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
      streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
      topics: parsed.topics && typeof parsed.topics === 'object' ? parsed.topics : {},
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveGameProgress(state: GameProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or storage restriction errors
  }
}
