import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type DocumentData,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  BOOTSTRAPPED_MANAGER_EMAIL,
  OperationType,
  db,
  handleFirestoreError,
} from './firebase';
import type { GameProgressState, TopicId } from '../types/curriculum';
import {
  MAX_AUTHOR_NAME_LENGTH,
  generateSafeProblemId,
  sanitizeCmsProblemInput,
  validateCmsProblemInput,
  type CmsProblem,
  type CmsProblemInput,
} from '../utils/problemValidation';

const PROBLEMS_PATH = 'problems';
const PROGRESS_PATH = 'learnerProgress';
const ADMINS_PATH = 'admins';

function timestampToMs(val: unknown): number {
  if (val && typeof val === 'object' && 'toMillis' in val) {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

function docToCmsProblem(id: string, data: DocumentData): CmsProblem {
  return {
    id,
    topicId: data.topicId as TopicId,
    day: Number(data.day) || 1,
    type: data.type,
    status: data.status === 'draft' ? 'draft' : 'published',
    prompt: String(data.prompt ?? ''),
    hint: String(data.hint ?? ''),
    explanation: String(data.explanation ?? ''),
    visualStyle: data.visualStyle === 'none' ? 'none' : 'topic_diagram',
    config: data.config,
    authorId: String(data.authorId ?? ''),
    authorName: String(data.authorName ?? 'Manager'),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

export async function checkIsManagerUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) {
    return false;
  }
  if (user.email === BOOTSTRAPPED_MANAGER_EMAIL) {
    return true;
  }
  const path = `${ADMINS_PATH}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_PATH, user.uid));
    return snap.exists() && snap.data()?.role === 'manager';
  } catch (error) {
    // Permission denied means user is not an admin; only escalate unexpected errors
    if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
      return false;
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribePublishedProblems(
  onChange: (problems: CmsProblem[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  const q = query(
    collection(db, PROBLEMS_PATH),
    where('status', '==', 'published'),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCmsProblem(d.id, d.data()))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onChange(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PROBLEMS_PATH);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export function subscribeManagerProblems(
  user: User,
  isBootstrapped: boolean,
  onChange: (problems: CmsProblem[]) => void,
  onError?: (err: Error) => void,
): Unsubscribe {
  // Bootstrapped admin can list all problems (draft + published) without DB reads in rules;
  // other managers list published problems + their own drafts.
  const q = isBootstrapped
    ? query(collection(db, PROBLEMS_PATH))
    : query(
        collection(db, PROBLEMS_PATH),
        where('authorId', '==', user.uid),
      );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToCmsProblem(d.id, d.data()))
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onChange(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, PROBLEMS_PATH);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    },
  );
}

export async function createCmsProblem(
  user: User,
  rawInput: CmsProblemInput,
): Promise<string> {
  const sanitized = sanitizeCmsProblemInput(rawInput);
  const check = validateCmsProblemInput(sanitized);
  if (!check.valid) {
    throw new Error(check.errors.join(' '));
  }

  const problemId = generateSafeProblemId();
  const path = `${PROBLEMS_PATH}/${problemId}`;
  const authorName = (user.displayName || user.email || 'Curriculum Manager')
    .trim()
    .slice(0, MAX_AUTHOR_NAME_LENGTH);

  try {
    await setDoc(doc(db, PROBLEMS_PATH, problemId), {
      topicId: sanitized.topicId,
      day: sanitized.day,
      type: sanitized.type,
      status: sanitized.status,
      prompt: sanitized.prompt,
      hint: sanitized.hint,
      explanation: sanitized.explanation,
      visualStyle: sanitized.visualStyle,
      config: sanitized.config,
      authorId: user.uid,
      authorName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return problemId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCmsProblem(
  problemId: string,
  rawInput: CmsProblemInput,
): Promise<void> {
  const sanitized = sanitizeCmsProblemInput(rawInput);
  const check = validateCmsProblemInput(sanitized);
  if (!check.valid) {
    throw new Error(check.errors.join(' '));
  }

  const path = `${PROBLEMS_PATH}/${problemId}`;
  try {
    await updateDoc(doc(db, PROBLEMS_PATH, problemId), {
      topicId: sanitized.topicId,
      day: sanitized.day,
      type: sanitized.type,
      status: sanitized.status,
      prompt: sanitized.prompt,
      hint: sanitized.hint,
      explanation: sanitized.explanation,
      visualStyle: sanitized.visualStyle,
      config: sanitized.config,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCmsProblem(problemId: string): Promise<void> {
  const path = `${PROBLEMS_PATH}/${problemId}`;
  try {
    await deleteDoc(doc(db, PROBLEMS_PATH, problemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadRemoteLearnerProgress(
  uid: string,
): Promise<GameProgressState | null> {
  const path = `${PROGRESS_PATH}/${uid}`;
  try {
    const snap = await getDoc(doc(db, PROGRESS_PATH, uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      totalXp: typeof data.totalXp === 'number' ? data.totalXp : 0,
      streakDays: typeof data.streakDays === 'number' ? data.streakDays : 0,
      topics: data.topics && typeof data.topics === 'object' ? data.topics : {},
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveRemoteLearnerProgress(
  uid: string,
  progress: GameProgressState,
): Promise<void> {
  const path = `${PROGRESS_PATH}/${uid}`;
  const docRef = doc(db, PROGRESS_PATH, uid);
  const safeXp = Math.max(0, Math.min(1000000, Math.floor(progress.totalXp)));
  const safeStreak = Math.max(0, Math.min(10000, Math.floor(progress.streakDays)));

  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      await updateDoc(docRef, {
        totalXp: safeXp,
        streakDays: safeStreak,
        topics: progress.topics,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(docRef, {
        userId: uid,
        totalXp: safeXp,
        streakDays: safeStreak,
        topics: progress.topics,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export const STARTER_CMS_PROBLEMS: CmsProblemInput[] = [
  {
    topicId: 'functions',
    day: 1,
    type: 'interactive_graph',
    status: 'published',
    prompt:
      'Move the blue vertex so the parabola models a bridge arch inverted up at $y = (x - 2)^2 - 1$:',
    hint: 'Match $y = (x - 2)^2 - 1$ against $y = (x - h)^2 + k$ to find vertex $(2, -1)$.',
    explanation:
      'Setting $(h, k) = (2, -1)$ shifts $y = x^2$ right by $2$ and down by $1$.',
    visualStyle: 'none',
    config: {
      targetPoint: [2, -1],
      initialPoint: [-1, 2],
      tolerance: 0.35,
      functionType: 'quadratic',
    },
  },
  {
    topicId: 'calculus',
    day: 1,
    type: 'math_input',
    status: 'published',
    prompt:
      'A drone climbs with height $h(t) = 3t^2 + 2t$. Find its instantaneous velocity $h\'(2)$ at $t = 2$:',
    hint: 'Differentiate term by term: $h\'(t) = 6t + 2$, then substitute $t = 2$.',
    explanation: '$h\'(t) = 6t + 2$, so at $t = 2$ the velocity is $6(2) + 2 = 14$.',
    visualStyle: 'topic_diagram',
    config: {
      placeholder: 'Enter velocity',
      solutionLatex: '14',
    },
  },
  {
    topicId: 'linear-algebra',
    day: 1,
    type: 'mcq',
    status: 'published',
    prompt:
      'A linear transform doubles horizontal lengths and triples vertical lengths. What is its area scaling factor ($\\det$)?',
    hint: 'Multiply the diagonal scaling factors in $\\begin{pmatrix} 2 & 0 \\\\ 0 & 3 \\end{pmatrix}$.',
    explanation:
      'The determinant of a diagonal scaling matrix is the product of its diagonal entries: $2 \\times 3 = 6$.',
    visualStyle: 'topic_diagram',
    config: {
      options: ['$5$', '$6$', '$8$', '$9$'],
      correctIndex: 1,
    },
  },
];
