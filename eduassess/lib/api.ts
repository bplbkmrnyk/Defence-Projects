/**
 * lib/api.ts
 * Centralised API client for the EduAssess FastAPI backend.
 * All frontend components import from here — never raw fetch().
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

// ─── Types (mirror backend Pydantic schemas) ──────────────────────────────────

export interface MCQQuestion {
  id: number;
  text: string;
  options: string[];
  correctIndex: number;
  subject: string;
  difficulty: string;
  bloom: string;
}

export interface GenerateQuestionsRequest {
  subject: string;
  count: number;
  difficulty: string;
  context?: string;
}

export interface GenerateQuestionsResponse {
  questions: MCQQuestion[];
  source: 'ai' | 'fallback';
  subject: string;
  count: number;
}

export interface SavePaperRequest {
  examTitle: string;
  duration: string;
  totalMarks: string;
  numSets: number;
  subject: string;
  difficulty: string;
  language: string;
  negativeMarking: boolean;
  instructions: string;
  sets: Array<{
    setLetter: string;
    questions: MCQQuestion[];
    answerKey: Record<string, string>;
  }>;
}

export interface OMREvaluateResult {
  roll_no: string;
  student_name: string;
  set_letter: string;
  student_answers: Record<number, string>;
  answer_key: Record<number, string>;
  correct: number;
  attempted: number;
  total: number;
  score: number;
  percentage: number;
  grade: string;
  status: 'Pass' | 'Fail';
}

// ─── API Functions ────────────────────────────────────────────────────────────

/** Generate questions from AI (or fallback bank) */
export async function generateQuestions(
  req: GenerateQuestionsRequest
): Promise<GenerateQuestionsResponse> {
  const res = await fetch(`${BASE_URL}/api/questions/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `API error ${res.status}`);
  }
  return res.json();
}

/** Upload a PDF and get extracted text back */
export async function uploadPDF(file: File): Promise<{ full_text: string; preview: string; char_count: number; topics: string[] }> {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch(`${BASE_URL}/api/upload/pdf`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Upload error ${res.status}`);
  }
  return res.json();
}

/** Save a generated paper to SQLite */
export async function savePaperToBackend(req: SavePaperRequest): Promise<{ paper_id: number }> {
  const res = await fetch(`${BASE_URL}/api/papers/save`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `Save error ${res.status}`);
  }
  return res.json();
}

/** List all papers from SQLite */
export async function listPapers(): Promise<{ papers: Array<{ id: number; exam_title: string; subject: string; num_sets: number; created_at: string }> }> {
  const res = await fetch(`${BASE_URL}/api/papers/`);
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

/** Evaluate OMR sheet image against answer key */
export async function evaluateOMR(
  imageFile: File,
  answerKey: Record<string, string>,
  opts: {
    paperId?: number;
    setLetter?: string;
    rollNo?: string;
    studentName?: string;
    negativeMarking?: boolean;
  } = {}
): Promise<OMREvaluateResult> {
  const form = new FormData();
  form.append('file', imageFile);
  form.append('answer_key_json', JSON.stringify(answerKey));
  form.append('paper_id', String(opts.paperId ?? 0));
  form.append('set_letter', opts.setLetter ?? 'A');
  form.append('roll_no', opts.rollNo ?? '');
  form.append('student_name', opts.studentName ?? '');
  form.append('negative_marking', String(opts.negativeMarking ?? false));

  const res = await fetch(`${BASE_URL}/api/omr/evaluate`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? `OMR error ${res.status}`);
  }
  return res.json();
}

/** Check if backend is reachable */
export async function pingBackend(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}
