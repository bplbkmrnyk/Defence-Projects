'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { savePaper, shuffleForSet, buildAnswerKey, GeneratedPaper, PaperSet } from '@/lib/paperStore';
import { generateQuestions, uploadPDF, savePaperToBackend, pingBackend } from '@/lib/api';

const DIFFICULTY_LEVELS = [
  { value: 'easy', label: 'Easy', color: '#1a6b3c' },
  { value: 'medium', label: 'Medium', color: '#b45309' },
  { value: 'hard', label: 'Hard', color: '#ba1a1a' },
  { value: 'mixed', label: 'Mixed', color: '#1e3a8a' },
];

interface SubjectRow { id: number; subject: string; questions: string; difficulty: string; }
interface UploadedPdf { name: string; context: string; charCount: number; }

export default function CreatePaperPage() {
  const [form, setForm] = useState({
    examTitle: 'Mid-Term Examination',
    duration: '60',
    totalMarks: '100',
    totalQuestions: '10',
    shuffle: true,
    numSets: 1,
    language: 'English',
    negativeMarking: false,
    instructions: 'All questions are compulsory. Write clearly and legibly.',
  });
  
  // Start with no subject rows if no PDFs
  const [subjectRows, setSubjectRows] = useState<SubjectRow[]>([]);
  const [step, setStep] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState('');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  
  const [uploadedPdfs, setUploadedPdfs] = useState<UploadedPdf[]>([]);
  const [uploading, setUploading] = useState(false);
  const router = useRouter();

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const syncTotal = (rows: SubjectRow[]) => {
    const t = rows.reduce((s, r) => s + (parseInt(r.questions) || 0), 0);
    setForm(f => ({ ...f, totalQuestions: String(t) }));
  };

  const addRow = () => { 
    if (uploadedPdfs.length === 0) return;
    const r = { id: Date.now(), subject: uploadedPdfs[0].name, questions: '10', difficulty: 'mixed' }; 
    const u = [...subjectRows, r]; 
    setSubjectRows(u); 
    syncTotal(u); 
  };

  const removeRow = (id: number) => { 
    const u = subjectRows.filter(r => r.id !== id); 
    setSubjectRows(u); 
    syncTotal(u); 
  };

  const updateRow = (id: number, field: keyof SubjectRow, val: string) => {
    const u = subjectRows.map(r => r.id === id ? { ...r, [field]: val } : r);
    setSubjectRows(u);
    if (field === 'questions') syncTotal(u);
  };

  const handlePdfUpload = async (file: File) => {
    setUploading(true);
    try {
      const result = await uploadPDF(file);
      setUploadedPdfs(prev => {
        const next = [...prev, { name: file.name, context: result.full_text, charCount: result.char_count }];
        if (next.length === 1 && subjectRows.length === 0) {
          const newRows = [{ id: Date.now(), subject: file.name, questions: '10', difficulty: 'mixed' }];
          setSubjectRows(newRows);
          setForm(f => ({ ...f, totalQuestions: '10' }));
        } else if (next.length === 1 && subjectRows.length > 0) {
          const u = subjectRows.map(r => ({ ...r, subject: file.name }));
          setSubjectRows(u);
        }
        return next;
      });
      showToast(`PDF extracted: ${result.char_count} characters ready for AI`);
    } catch (e: unknown) {
      showToast(`PDF upload failed: ${e instanceof Error ? e.message : 'Unknown error'}`, 'error');
    } finally {
      setUploading(false);
    }
  };

  const removePdf = (name: string) => {
    setUploadedPdfs(prev => prev.filter(p => p.name !== name));
    // also remove rows using this pdf
    const newRows = subjectRows.filter(r => r.subject !== name);
    setSubjectRows(newRows);
    syncTotal(newRows);
  };

  const handleGenerate = async () => {
    if (uploadedPdfs.length === 0) {
      showToast('Please upload at least one PDF first', 'error');
      return;
    }

    setGenerating(true);
    setGenStatus('Checking AI backend…');

    const backendOnline = await pingBackend();
    if (!backendOnline) {
      showToast('Backend offline — using local question bank as fallback', 'error');
    }

    try {
      let allQuestions: any[] = [];

      for (const row of subjectRows) {
        setGenStatus(`Generating ${row.questions} questions from ${row.subject}…`);
        const count = parseInt(row.questions) || 10;
        const pdf = uploadedPdfs.find(p => p.name === row.subject);
        const context = pdf ? pdf.context : '';

        if (backendOnline) {
          const result = await generateQuestions({
            subject: row.subject,
            count,
            difficulty: row.difficulty,
            context,
          });
          const withSubject = result.questions.map(q => ({ ...q, subject: row.subject }));
          allQuestions = [...allQuestions, ...withSubject];
        } else {
          const { getQuestionsForSubject } = await import('@/lib/questionBank');
          const local = getQuestionsForSubject(row.subject, count, row.difficulty);
          allQuestions = [...allQuestions, ...local];
        }
      }

      allQuestions = allQuestions.map((q, i) => ({ ...q, id: i + 1 }));

      setGenStatus('Building sets…');
      const sets: PaperSet[] = Array.from({ length: form.numSets }, (_, si) => {
        const shuffled = shuffleForSet(allQuestions, si).map((q, i) => ({ ...q, id: i + 1 }));
        return {
          setLetter: String.fromCharCode(65 + si),
          questions: shuffled,
          answerKey: buildAnswerKey(shuffled),
        };
      });

      const paper: GeneratedPaper = {
        examTitle: form.examTitle,
        duration: form.duration,
        totalMarks: form.totalMarks,
        totalQuestions: form.totalQuestions,
        language: form.language,
        negativeMarking: form.negativeMarking,
        instructions: form.instructions,
        shuffle: form.shuffle,
        numSets: form.numSets,
        subjectConfigs: subjectRows.map(r => ({ subject: r.subject, questions: r.questions, difficulty: r.difficulty })),
        sets,
        generatedAt: new Date().toISOString(),
      };

      savePaper(paper);

      if (backendOnline) {
        setGenStatus('Saving to database…');
        try {
          const saved = await savePaperToBackend({
            examTitle: form.examTitle,
            duration: form.duration,
            totalMarks: form.totalMarks,
            numSets: form.numSets,
            subject: subjectRows.map(r => r.subject).join(', '),
            difficulty: subjectRows[0]?.difficulty ?? 'mixed',
            language: form.language,
            negativeMarking: form.negativeMarking,
            instructions: form.instructions,
            sets: sets.map(s => ({
              setLetter: s.setLetter,
              questions: s.questions,
              answerKey: Object.fromEntries(
                Object.entries(s.answerKey).map(([k, v]) => [k, v])
              ),
            })),
          });
          showToast(`Paper saved (ID: ${saved.paper_id}) · ${allQuestions.length} questions`);
        } catch {
          // Ignore
        }
      }

      router.push('/paper-preview');
    } catch (e: unknown) {
      showToast(`Generation failed: ${e instanceof Error ? e.message : 'Unknown'}`, 'error');
      setGenerating(false);
      setGenStatus('');
    }
  };

  return (
    <>
      <div className="page-header">
        <h1>Create Question Paper</h1>
        <p>Configure parameters — AI generates unique questions every time.</p>
      </div>

      <div className="page-body">
        <div style={{ display: 'flex', gap: 0, marginBottom: 28, background: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-lg)', padding: 4, width: 'fit-content' }}>
          {[{ n: 1, label: 'Source Upload' }, { n: 2, label: 'Core Parameters' }, { n: 3, label: 'Sets' }].map(s => (
            <button key={s.n} id={`step-${s.n}`} onClick={() => setStep(s.n)} style={{ padding: '8px 20px', borderRadius: 'var(--radius-md)', border: 'none', fontFamily: 'var(--font-family-base)', fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all var(--transition)', background: step === s.n ? 'var(--color-primary-container)' : 'transparent', color: step === s.n ? 'white' : 'var(--color-on-surface-variant)' }}>
              <span style={{ marginRight: 6, opacity: 0.8 }}>0{s.n}</span>{s.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* STEP 1 — AI source / PDF upload */}
            {step === 1 && (
              <>
                <div className="card animate-fade-in">
                  <div className="card-header"><h2 className="card-title">AI Question Source</h2></div>
                  <div className="card-body">
                    <div style={{ padding: '14px 16px', background: '#eef2ff', borderRadius: 'var(--radius-lg)', marginBottom: 20, fontSize: 13 }}>
                      <strong style={{ color: 'var(--color-primary-container)' }}>🤖 AI Mode:</strong> Every generation call to the backend produces <strong>different questions</strong>. Upload PDFs to generate questions <em>from your own content</em>.
                    </div>

                    <div className="form-group">
                      <label className="form-label">Upload Source PDFs</label>
                      <p style={{ fontSize: 12, color: 'var(--color-on-surface-variant)', marginBottom: 10 }}>
                        Upload textbooks, notes, or any PDF — AI will generate questions exclusively from that content.
                      </p>
                      <label htmlFor="pdf-upload" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: 24, border: '1.5px dashed var(--color-outline)', borderRadius: 'var(--radius-lg)', cursor: 'pointer', background: 'var(--color-surface-container-low)', transition: 'all var(--transition)' }}>
                        <span className="material-icons" style={{ fontSize: 36, color: 'var(--color-on-surface-variant)' }}>upload_file</span>
                        <span style={{ fontSize: 13, fontWeight: 600 }}>Click to upload PDF</span>
                        {uploading && <span style={{ fontSize: 12, color: 'var(--color-primary-container)' }}>Extracting text…</span>}
                        <input id="pdf-upload" type="file" accept=".pdf" style={{ display: 'none' }} onChange={e => { if (e.target.files?.[0]) handlePdfUpload(e.target.files[0]); }} />
                      </label>
                    </div>

                    {uploadedPdfs.length > 0 && (
                      <div style={{ marginTop: 16 }}>
                        <label className="form-label">Uploaded PDFs</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {uploadedPdfs.map(pdf => (
                            <div key={pdf.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#f0fff4', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-success)' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <span className="material-icons" style={{ fontSize: 18, color: 'var(--color-success)' }}>check_circle</span>
                                <span style={{ fontSize: 13, fontWeight: 600 }}>{pdf.name}</span>
                                <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>({pdf.charCount} chars)</span>
                              </div>
                              <button type="button" onClick={() => removePdf(pdf.name)} style={{ border: 'none', background: 'transparent', color: 'var(--color-error)', cursor: 'pointer' }}>
                                <span className="material-icons" style={{ fontSize: 18 }}>close</span>
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div style={{ padding: '12px 16px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)', fontSize: 13, color: 'var(--color-on-surface-variant)', marginTop: 20 }}>
                      <strong>Note:</strong> You can upload multiple PDFs and distribute questions among them in the next step.
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button id="step1-next" className="btn btn-primary" onClick={() => {
                    if (uploadedPdfs.length === 0) {
                      showToast('Please upload at least one PDF first', 'error');
                      return;
                    }
                    setStep(2);
                  }}>
                    Next: Core Parameters <span className="material-icons" style={{ fontSize: 18 }}>arrow_forward</span>
                  </button>
                </div>
              </>
            )}

            {/* STEP 2 — Core Parameters */}
            {step === 2 && (
              <>
                <div className="card animate-fade-in">
                  <div className="card-header"><h2 className="card-title">Core Parameters</h2></div>
                  <div className="card-body">
                    <div className="form-group">
                      <label className="form-label" htmlFor="exam-title">Examination Title</label>
                      <input id="exam-title" className="form-control" value={form.examTitle} onChange={e => setForm(f => ({ ...f, examTitle: e.target.value }))} />
                    </div>

                    <div className="form-group" style={{ marginBottom: 20 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                        <label className="form-label" style={{ marginBottom: 0 }}>Source PDFs & Question Distribution</label>
                        <span style={{ fontSize: 12, color: 'var(--color-on-surface-variant)' }}>Total: <strong style={{ color: 'var(--color-primary-container)' }}>{form.totalQuestions} MCQ</strong></span>
                      </div>
                      
                      {uploadedPdfs.length === 0 ? (
                        <div style={{ padding: 16, background: '#fff0f0', borderRadius: 'var(--radius-lg)', color: 'var(--color-error)', fontSize: 13 }}>
                          Please go back and upload at least one PDF.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px 130px 36px', gap: 8, padding: '0 4px' }}>
                            {['Source PDF', 'Questions', 'Difficulty', ''].map(h => <span key={h} style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-on-surface-variant)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</span>)}
                          </div>
                          {subjectRows.map((row, idx) => (
                            <div key={row.id} className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 110px 130px 36px', gap: 8, alignItems: 'center', padding: '10px 12px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-outline-variant)' }}>
                              <select id={`subject-row-${idx}`} className="form-control" value={row.subject} onChange={e => updateRow(row.id, 'subject', e.target.value)} style={{ fontSize: 13, padding: '7px 10px' }}>
                                {uploadedPdfs.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                              </select>
                              <input id={`subject-q-${idx}`} type="number" min="1" max="200" className="form-control" value={row.questions} onChange={e => updateRow(row.id, 'questions', e.target.value)} style={{ fontSize: 13, padding: '7px 10px', textAlign: 'center' }} />
                              <select id={`subject-diff-${idx}`} className="form-control" value={row.difficulty} onChange={e => updateRow(row.id, 'difficulty', e.target.value)} style={{ fontSize: 13, padding: '7px 10px', color: DIFFICULTY_LEVELS.find(d => d.value === row.difficulty)?.color, fontWeight: 600 }}>
                                {DIFFICULTY_LEVELS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
                              </select>
                              <button type="button" onClick={() => removeRow(row.id)} disabled={subjectRows.length === 1} style={{ width: 36, height: 36, border: 'none', borderRadius: 'var(--radius-md)', background: subjectRows.length === 1 ? 'transparent' : 'var(--color-error-container)', color: subjectRows.length === 1 ? 'var(--color-outline)' : 'var(--color-error)', cursor: subjectRows.length === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span className="material-icons" style={{ fontSize: 18 }}>close</span>
                              </button>
                            </div>
                          ))}
                          <button id="add-subject-btn" type="button" onClick={addRow} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 9, border: '1.5px dashed var(--color-outline)', borderRadius: 'var(--radius-lg)', background: 'transparent', color: 'var(--color-on-surface-variant)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-family-base)' }}>
                            <span className="material-icons" style={{ fontSize: 18 }}>add</span>Add Source PDF Rule
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid-3">
                      <div className="form-group"><label className="form-label" htmlFor="duration">Duration (min)</label><input id="duration" className="form-control" type="number" value={form.duration} onChange={e => setForm(f => ({ ...f, duration: e.target.value }))} /></div>
                      <div className="form-group"><label className="form-label" htmlFor="total-marks">Total Marks</label><input id="total-marks" className="form-control" type="number" value={form.totalMarks} onChange={e => setForm(f => ({ ...f, totalMarks: e.target.value }))} /></div>
                      <div className="form-group"><label className="form-label" htmlFor="language">Language</label>
                        <select id="language" className="form-control" value={form.language} onChange={e => setForm(f => ({ ...f, language: e.target.value }))}>
                          {['English', 'Hindi', 'French', 'German', 'Spanish'].map(l => <option key={l}>{l}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="form-group"><label className="form-label" htmlFor="instructions">General Instructions</label><textarea id="instructions" className="form-control" rows={3} value={form.instructions} onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))} /></div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input id="negative-marking" type="checkbox" checked={form.negativeMarking} onChange={e => setForm(f => ({ ...f, negativeMarking: e.target.checked }))} style={{ accentColor: 'var(--color-primary-container)' }} />
                      <label htmlFor="negative-marking" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Enable Negative Marking (−0.25 per wrong answer)</label>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button className="btn btn-ghost" onClick={() => setStep(1)}><span className="material-icons" style={{ fontSize: 18 }}>arrow_back</span>Back</button>
                  <button id="step2-next" className="btn btn-primary" onClick={() => setStep(3)}>
                    Next: Sets <span className="material-icons" style={{ fontSize: 18 }}>arrow_forward</span>
                  </button>
                </div>
              </>
            )}

            {/* STEP 3 — Sets + Generate */}
            {step === 3 && (
              <>
                <div className="card animate-fade-in">
                  <div className="card-header"><h2 className="card-title">Number of Paper Sets</h2></div>
                  <div className="card-body">
                    <p style={{ fontSize: 13, color: 'var(--color-on-surface-variant)', marginBottom: 16 }}>Each set has the same questions in a different shuffled order.</p>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
                      {[1, 2, 3, 4, 5, 6].map(n => (
                        <button key={n} type="button" id={`sets-${n}`} onClick={() => setForm(f => ({ ...f, numSets: n }))} style={{ width: 48, height: 48, borderRadius: 'var(--radius-lg)', border: form.numSets === n ? '2px solid var(--color-primary-container)' : '1.5px solid var(--color-outline-variant)', background: form.numSets === n ? 'var(--color-primary-container)' : 'var(--color-surface-container-lowest)', color: form.numSets === n ? 'white' : 'var(--color-on-surface)', fontSize: 18, fontWeight: 700, cursor: 'pointer', fontFamily: 'var(--font-family-base)', transition: 'all var(--transition)' }}>{n}</button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      {Array.from({ length: form.numSets }, (_, i) => String.fromCharCode(65 + i)).map(l => (
                        <div key={l} className="animate-fade-in" style={{ padding: '12px 20px', background: '#eef2ff', border: '1.5px solid var(--color-primary-container)', borderRadius: 'var(--radius-lg)', minWidth: 72, textAlign: 'center' }}>
                          <span style={{ fontSize: 22, fontWeight: 800, color: 'var(--color-primary-container)' }}>Set {l}</span>
                          <p style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', marginTop: 4 }}>{form.totalQuestions} MCQs</p>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 20 }}>
                      <input id="shuffle-toggle" type="checkbox" checked={form.shuffle} onChange={e => setForm(f => ({ ...f, shuffle: e.target.checked }))} style={{ accentColor: 'var(--color-primary-container)' }} />
                      <label htmlFor="shuffle-toggle" className="form-label" style={{ marginBottom: 0, cursor: 'pointer' }}>Shuffle question order between sets</label>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                  <button className="btn btn-ghost" onClick={() => setStep(2)}><span className="material-icons" style={{ fontSize: 18 }}>arrow_back</span>Back</button>
                  <button id="generate-paper-btn" className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
                    {generating ? (
                      <><span className="material-icons animate-pulse" style={{ fontSize: 18 }}>autorenew</span>{genStatus || 'Generating…'}</>
                    ) : (
                      <><span className="material-icons" style={{ fontSize: 18 }}>auto_awesome</span>Generate & Preview</>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div className="card" style={{ position: 'sticky', top: 80, alignSelf: 'start' }}>
            <div className="card-header"><h3 className="card-title">Summary</h3></div>
            <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[{ label: 'Title', value: form.examTitle || '—' }, { label: 'Questions', value: form.totalQuestions }, { label: 'Marks', value: form.totalMarks }, { label: 'Duration', value: `${form.duration} min` }, { label: 'Sets', value: form.numSets }, { label: 'Language', value: form.language }].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 0', borderBottom: '1px solid var(--color-outline-variant)' }}>
                  <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
                  <span style={{ fontWeight: 600 }}>{value}</span>
                </div>
              ))}
              {uploadedPdfs.length > 0 ? (
                <div style={{ padding: '8px 10px', background: '#f0fff4', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--color-success)' }}>
                  <span className="material-icons" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>description</span>{uploadedPdfs.length} PDF(s) active
                </div>
              ) : (
                <div style={{ padding: '8px 10px', background: '#fff0f0', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--color-error)' }}>
                  <span className="material-icons" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>warning</span>No PDFs uploaded
                </div>
              )}
              <div style={{ padding: '8px 10px', background: '#eef2ff', borderRadius: 'var(--radius-md)', fontSize: 12, color: 'var(--color-primary-container)' }}>
                <span className="material-icons" style={{ fontSize: 14, verticalAlign: 'middle', marginRight: 4 }}>auto_awesome</span>AI generates unique questions
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          <span className="material-icons" style={{ fontSize: 18 }}>{toast.type === 'error' ? 'error' : 'check_circle'}</span>
          {toast.msg}
        </div>
      )}
    </>
  );
}
