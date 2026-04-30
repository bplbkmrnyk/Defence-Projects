// ─── Shared Paper Data Store ──────────────────────────────────────────────────
// Persists generated paper to localStorage so all pages share the same data.

export interface MCQQuestion {
  id: number;
  text: string;
  options: string[];      // exactly 4 options
  correctIndex: number;   // 0–3
  subject: string;
  difficulty: string;     // easy | medium | hard | mixed
  bloom: string;
}

export interface PaperSet {
  setLetter: string;                     // A, B, C…
  questions: MCQQuestion[];              // shuffled order for this set
  answerKey: Record<number, string>;     // Q-position (1-based) → letter A/B/C/D
}

export interface SubjectConfig {
  subject: string;
  questions: string;
  difficulty: string;
}

export interface GeneratedPaper {
  examTitle: string;
  duration: string;
  totalMarks: string;
  totalQuestions: string;
  language: string;
  negativeMarking: boolean;
  instructions: string;
  shuffle: boolean;
  numSets: number;
  subjectConfigs: SubjectConfig[];
  sets: PaperSet[];
  generatedAt: string;
}

const STORE_KEY = 'eduassess_paper';

export function savePaper(paper: GeneratedPaper): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORE_KEY, JSON.stringify(paper));
  }
}

export function loadPaper(): GeneratedPaper | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as GeneratedPaper) : null;
  } catch {
    return null;
  }
}

export function clearPaper(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(STORE_KEY);
  }
}

// ─── Deterministic set-shuffle ────────────────────────────────────────────────
// Set A = original order. Sets B, C… get a reproducible shuffle.
export function shuffleForSet<T>(arr: T[], setIndex: number): T[] {
  if (setIndex === 0) return [...arr];
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = (i * 7 + setIndex * 13 + 3) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Convert option index (0–3) to letter
export function indexToLetter(idx: number): string {
  return ['A', 'B', 'C', 'D'][idx] ?? '?';
}

// Build the answer key for a set (position 1-based → letter)
export function buildAnswerKey(questions: MCQQuestion[]): Record<number, string> {
  const key: Record<number, string> = {};
  questions.forEach((q, i) => {
    key[i + 1] = indexToLetter(q.correctIndex);
  });
  return key;
}
