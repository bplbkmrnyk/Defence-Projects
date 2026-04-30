'use client';

import { useState, useRef, useEffect } from 'react';
import { loadPaper, GeneratedPaper } from '@/lib/paperStore';
import { evaluateOMR, pingBackend, OMREvaluateResult } from '@/lib/api';

export default function OMREvaluationPage() {
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [selectedSet, setSelectedSet] = useState('A');
  const [paper, setPaper] = useState<GeneratedPaper | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [rollNo, setRollNo] = useState('');
  const [studentName, setStudentName] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [results, setResults] = useState<OMREvaluateResult[]>([]);
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPaper(loadPaper());
    pingBackend().then(setBackendOnline);
  }, []);

  const activeAnswerKey = paper?.sets.find(s => s.setLetter === selectedSet)?.answerKey ?? {};

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const addFiles = (files: FileList | null) => {
    if (!files) return;
    const valid = Array.from(files).filter(f => f.type.startsWith('image/') || f.type === 'application/pdf');
    if (valid.length === 0) { showToast('Please upload image files (JPG/PNG)', 'error'); return; }
    setUploadedFiles(prev => [...prev, ...valid]);
    showToast(`${valid.length} file(s) queued`);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragOver(false);
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (idx: number) => setUploadedFiles(prev => prev.filter((_, i) => i !== idx));

  const gradeColor = (g: string) => {
    if (g === 'A+' || g === 'A') return 'var(--color-success)';
    if (g === 'B') return 'var(--color-primary-container)';
    if (g === 'C') return '#f59e0b';
    return 'var(--color-error)';
  };

  const handleEvaluate = async () => {
    if (uploadedFiles.length === 0) { showToast('Upload at least one OMR sheet image', 'error'); return; }
    if (!backendOnline) { showToast('Backend is offline. Start the FastAPI server first.', 'error'); return; }
    if (Object.keys(activeAnswerKey).length === 0) { showToast('No answer key loaded. Generate a paper first.', 'error'); return; }

    setEvaluating(true);
    const newResults: OMREvaluateResult[] = [];

    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      showToast(`Processing sheet ${i + 1} of ${uploadedFiles.length}…`);
      try {
        const result = await evaluateOMR(file, activeAnswerKey, {
          setLetter: selectedSet,
          rollNo: rollNo || `S${String(i + 1).padStart(3, '0')}`,
          studentName: studentName || file.name.replace(/\.[^.]+$/, ''),
          negativeMarking: paper?.negativeMarking ?? false,
        });
        newResults.push(result);
      } catch (e: unknown) {
        showToast(`Sheet ${i + 1} failed: ${e instanceof Error ? e.message : 'Error'}`, 'error');
      }
    }

    setResults(prev => [...newResults, ...prev]);
    setUploadedFiles([]);
    setEvaluating(false);
    if (newResults.length > 0) showToast(`✓ ${newResults.length} sheet(s) evaluated`);
  };

  return (
    <>
      <div className="page-header">
        <h1>OMR Batch Evaluation</h1>
        <p>Upload scanned answer sheets for AI-powered automatic grading.</p>
      </div>

      <div className="page-body">
        {/* Backend status banner */}
        {backendOnline !== null && (
          <div style={{ padding: '10px 16px', borderRadius: 'var(--radius-lg)', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, background: backendOnline ? '#f0fff4' : '#fff5f5', border: `1px solid ${backendOnline ? 'var(--color-success)' : 'var(--color-error)'}` }}>
            <span className="material-icons" style={{ fontSize: 18, color: backendOnline ? 'var(--color-success)' : 'var(--color-error)' }}>{backendOnline ? 'check_circle' : 'error'}</span>
            <span style={{ color: backendOnline ? 'var(--color-success)' : 'var(--color-error)', fontWeight: 600 }}>
              {backendOnline ? 'Backend connected — OpenCV OMR processing ready' : 'Backend offline — run: cd backend && uvicorn main:app --reload'}
            </span>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 24, marginBottom: 24 }}>
          {/* Upload */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card animate-fade-in">
              <div className="card-header"><h2 className="card-title">Upload OMR Sheets</h2></div>
              <div className="card-body">
                <div className={`upload-zone ${dragOver ? 'drag-over' : ''}`} onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={handleDrop} onClick={() => fileRef.current?.click()}>
                  <span className="material-icons upload-icon">qr_code_scanner</span>
                  <h3>Drag & Drop OMR Sheets</h3>
                  <p>JPG or PNG scans at 300+ DPI recommended</p>
                  <div className="file-types" style={{ marginTop: 12 }}>
                    {['JPG', 'PNG'].map(t => <span key={t} className="file-type-chip">{t}</span>)}
                  </div>
                  <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }} onChange={e => addFiles(e.target.files)} />
                </div>

                {uploadedFiles.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {uploadedFiles.map((f, i) => (
                      <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-md)', fontSize: 13 }}>
                        <span className="material-icons" style={{ fontSize: 16, color: 'var(--color-primary-container)' }}>image</span>
                        <span style={{ flex: 1 }}>{f.name}</span>
                        <span style={{ fontSize: 11, color: 'var(--color-on-surface-variant)' }}>{(f.size / 1024).toFixed(0)} KB</span>
                        <button onClick={() => removeFile(i)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-error)' }}>
                          <span className="material-icons" style={{ fontSize: 16 }}>close</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Student info */}
                <div style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="roll-no">Roll No (single sheet)</label>
                    <input id="roll-no" className="form-control" value={rollNo} onChange={e => setRollNo(e.target.value)} placeholder="e.g. 1001" />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="student-name">Student Name</label>
                    <input id="student-name" className="form-control" value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Optional" />
                  </div>
                </div>

                {/* Answer Key selector */}
                <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
                  <label className="form-label" htmlFor="answer-key-select">Link Answer Key (Paper Set)</label>
                  <select id="answer-key-select" className="form-control" value={selectedSet} onChange={e => setSelectedSet(e.target.value)}>
                    {paper ? paper.sets.map(s => (
                      <option key={s.setLetter} value={s.setLetter}>Set {s.setLetter} — {Object.keys(s.answerKey).length} MCQs</option>
                    )) : <option>No paper generated yet</option>}
                  </select>
                  {paper && <p style={{ fontSize: 12, color: 'var(--color-success)', marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}><span className="material-icons" style={{ fontSize: 14 }}>check_circle</span>Answer key loaded: {Object.keys(activeAnswerKey).length} questions · Set {selectedSet}</p>}
                </div>

                <button id="start-evaluation-btn" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 16 }} disabled={uploadedFiles.length === 0 || evaluating || !backendOnline} onClick={handleEvaluate}>
                  {evaluating ? <><span className="material-icons animate-pulse" style={{ fontSize: 18 }}>autorenew</span>Processing…</> : <><span className="material-icons" style={{ fontSize: 18 }}>play_arrow</span>Start Evaluation</>}
                </button>
              </div>
            </div>

            {/* Checklist */}
            <div className="card animate-fade-in">
              <div className="card-header"><h3 className="card-title">Scan Quality Checklist</h3></div>
              <div className="card-body">
                {[{ ok: true, label: 'Minimum 300 DPI resolution' }, { ok: true, label: 'Grayscale or B&W format' }, { ok: true, label: 'Bubbles clearly filled' }, { ok: false, label: 'No page skew > 5°' }, { ok: true, label: 'Roll number visible' }].map(({ ok, label }) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', fontSize: 13 }}>
                    <span className="material-icons" style={{ fontSize: 18, color: ok ? 'var(--color-success)' : 'var(--color-error)' }}>{ok ? 'check_circle' : 'cancel'}</span>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="card animate-fade-in">
            <div className="card-header">
              <h2 className="card-title">Evaluation Results</h2>
              {results.length > 0 && (
                <button className="btn btn-sm btn-ghost" onClick={() => {
                  const csv = ['Roll No,Name,Set,Score,Total,Percentage,Grade,Status',
                    ...results.map(r => `${r.roll_no},${r.student_name},${r.set_letter},${r.score},${r.total},${r.percentage}%,${r.grade},${r.status}`)
                  ].join('\n');
                  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'omr_results.csv'; a.click();
                }}>
                  <span className="material-icons" style={{ fontSize: 16 }}>file_download</span>Export CSV
                </button>
              )}
            </div>
            <div className="card-body">
              {results.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 48 }}>
                  <span className="material-icons" style={{ fontSize: 48, color: 'var(--color-outline)', display: 'block', marginBottom: 12 }}>qr_code_scanner</span>
                  <p style={{ color: 'var(--color-on-surface-variant)', fontSize: 14 }}>Upload and evaluate OMR sheets to see results here.</p>
                </div>
              ) : (
                <>
                  {/* Summary bar */}
                  <div style={{ display: 'flex', gap: 0, borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-outline-variant)', marginBottom: 20 }}>
                    {[
                      { label: 'Total', value: results.length, color: 'var(--color-primary-container)' },
                      { label: 'Passed', value: results.filter(r => r.status === 'Pass').length, color: 'var(--color-success)' },
                      { label: 'Failed', value: results.filter(r => r.status === 'Fail').length, color: 'var(--color-error)' },
                      { label: 'Avg %', value: `${(results.reduce((s, r) => s + r.percentage, 0) / results.length).toFixed(1)}%`, color: '#f59e0b' },
                    ].map(({ label, value, color }, i, arr) => (
                      <div key={label} style={{ flex: 1, padding: '14px', textAlign: 'center', borderRight: i < arr.length - 1 ? '1px solid var(--color-outline-variant)' : 'none', background: 'var(--color-surface-container-low)' }}>
                        <p style={{ fontSize: 22, fontWeight: 700, color }}>{value}</p>
                        <p style={{ fontSize: 11, color: 'var(--color-on-surface-variant)', marginTop: 2 }}>{label}</p>
                      </div>
                    ))}
                  </div>

                  <table className="data-table">
                    <thead>
                      <tr><th>Roll No.</th><th>Name</th><th>Set</th><th>Score</th><th>%</th><th>Grade</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                      {results.map((r, i) => (
                        <tr key={i}>
                          <td style={{ fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>{r.roll_no}</td>
                          <td style={{ fontWeight: 500 }}>{r.student_name}</td>
                          <td><span className="chip chip-primary" style={{ fontSize: 11 }}>Set {r.set_letter}</span></td>
                          <td style={{ fontWeight: 600 }}>{r.score} / {r.total}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div className="progress-bar" style={{ width: 50, height: 6 }}>
                                <div className="progress-fill" style={{ width: `${r.percentage}%`, background: gradeColor(r.grade) }} />
                              </div>
                              <span style={{ fontSize: 13, fontWeight: 600, color: gradeColor(r.grade) }}>{r.percentage}%</span>
                            </div>
                          </td>
                          <td><span style={{ fontWeight: 700, fontSize: 15, color: gradeColor(r.grade) }}>{r.grade}</span></td>
                          <td><span className={`chip ${r.status === 'Pass' ? 'chip-success' : 'chip-error'}`}>{r.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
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
