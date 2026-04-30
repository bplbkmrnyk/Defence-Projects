'use client';

import { useState, useEffect } from 'react';
import { loadPaper, GeneratedPaper } from '@/lib/paperStore';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function PaperPreviewPage() {
  const [paper, setPaper] = useState<GeneratedPaper | null>(null);
  const [activeSet, setActiveSet] = useState(0);
  const [showAnswers, setShowAnswers] = useState(false);
  const [activeTab, setActiveTab] = useState<'paper' | 'answers'>('paper');
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => { setPaper(loadPaper()); }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const diffColor = (d: string) =>
    d === 'Easy' ? '#1a6b3c' : d === 'Hard' ? '#ba1a1a' : '#b45309';

  // ── Build clean HTML for the question paper ──────────────────────────────
  const buildPaperHTML = (setData: GeneratedPaper['sets'][0]) => `
<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${paper?.examTitle ?? 'Question Paper'} — Set ${setData.setLetter}</title>
<style>
  body{font-family:Arial,sans-serif;font-size:13px;margin:40px;color:#111;line-height:1.6}
  h1{font-size:18px;text-align:center;margin-bottom:4px}
  .meta{display:flex;gap:24px;justify-content:center;font-size:12px;margin:8px 0 16px;border-top:1px solid #ccc;border-bottom:1px solid #ccc;padding:6px 0}
  .instructions{font-style:italic;font-size:12px;color:#555;margin-bottom:20px;border-left:3px solid #3b4fd8;padding-left:10px}
  .set-badge{text-align:center;font-size:13px;font-weight:700;color:#3b4fd8;letter-spacing:0.1em;margin-bottom:16px}
  .section-title{font-size:14px;font-weight:700;background:#f0f4ff;padding:8px 12px;border-left:4px solid #3b4fd8;margin:16px 0 10px}
  .question{margin-bottom:18px;page-break-inside:avoid}
  .q-num{font-weight:700;margin-right:6px}
  .options{margin-top:8px;margin-left:24px;display:grid;grid-template-columns:1fr 1fr;gap:4px 24px}
  .option span{font-weight:700;margin-right:4px}
  @media print{body{margin:20px}}
</style></head><body>
<h1>${paper?.examTitle ?? ''}</h1>
<div class="set-badge">SET ${setData.setLetter}</div>
<div class="meta">
  <span><b>Duration:</b> ${paper?.duration} min</span>
  <span><b>Total Marks:</b> ${paper?.totalMarks}</span>
  <span><b>Questions:</b> ${setData.questions.length}</span>
  <span><b>Date:</b> ___________</span>
  <span><b>Roll No:</b> ___________</span>
</div>
<div class="instructions"><b>Instructions:</b> ${paper?.instructions ?? ''}</div>
<div class="section-title">Section A — Multiple Choice Questions &nbsp;(1 mark each)</div>
${setData.questions.map((q, i) => `
<div class="question">
  <p><span class="q-num">Q${i + 1}.</span>${q.text}</p>
  <div class="options">
    ${q.options.map((o, oi) => `<div><span>${['A','B','C','D'][oi]}.</span>${o}</div>`).join('')}
  </div>
</div>`).join('')}
</body></html>`;

  // ── Build clean HTML for the answer key ──────────────────────────────────
  const buildAnswerKeyHTML = (setData: GeneratedPaper['sets'][0]) => `
<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>Answer Key — Set ${setData.setLetter}</title>
<style>
  body{font-family:Arial,sans-serif;font-size:13px;margin:40px;color:#111}
  h1{font-size:18px;text-align:center;margin-bottom:4px}
  .set-badge{text-align:center;font-weight:700;color:#3b4fd8;margin:6px 0 20px;font-size:14px}
  .warning{background:#fff3cd;border:1px solid #ffc107;padding:10px 14px;border-radius:6px;font-size:12px;margin-bottom:20px}
  table{width:100%;border-collapse:collapse;font-size:13px}
  th{background:#f0f4ff;font-weight:700;padding:8px 12px;border:1px solid #c5c5d3;text-align:left}
  td{padding:7px 12px;border:1px solid #e0e0e0}
  tr:nth-child(even){background:#fafbff}
  .ans{font-weight:800;font-size:15px;color:#1a6b3c}
  @media print{body{margin:20px}}
</style></head><body>
<h1>${paper?.examTitle ?? ''} — Official Answer Key</h1>
<div class="set-badge">SET ${setData.setLetter}</div>
<div class="warning">⚠ This answer key is for <b>Set ${setData.setLetter} only</b>. Each set has a different question order. Use the correct key for each set.</div>
<table>
  <thead><tr><th>Q No.</th><th>Answer</th><th>Correct Option</th><th>Subject</th><th>Difficulty</th></tr></thead>
  <tbody>
    ${setData.questions.map((q, i) => `
    <tr>
      <td><b>Q${i + 1}</b></td>
      <td class="ans">${setData.answerKey[i + 1]}</td>
      <td>${q.options[q.correctIndex]}</td>
      <td>${q.subject}</td>
      <td>${q.difficulty}</td>
    </tr>`).join('')}
  </tbody>
</table>
</body></html>`;

  const printAsPDF = (html: string) => {
    const w = window.open('', '_blank', 'width=900,height=700');
    if (!w) { showToast('Please allow popups for PDF print'); return; }
    w.document.write(html);
    w.document.close();
    w.focus();
    setTimeout(() => { w.print(); }, 600);
  };

  const downloadAsWord = (html: string, filename: string) => {
    const blob = new Blob([html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  if (!paper) {
    return (
      <>
        <div className="page-header">
          <h1>Paper Preview</h1>
          <p>No paper generated yet. Go to Create Paper to generate one.</p>
        </div>
        <div className="page-body">
          <div className="card" style={{ textAlign: 'center', padding: '48px' }}>
            <span className="material-icons" style={{ fontSize: '48px', color: 'var(--color-outline)', marginBottom: '16px' }}>description</span>
            <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>No paper generated</p>
            <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', marginBottom: '20px' }}>
              Use the Create Paper page to configure and generate a question paper first.
            </p>
            <a href="/create-paper" className="btn btn-primary" style={{ display: 'inline-flex' }}>
              <span className="material-icons" style={{ fontSize: '18px' }}>add</span>
              Create Paper
            </a>
          </div>
        </div>
      </>
    );
  }

  const currentSet = paper.sets[activeSet];

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Paper Preview</h1>
            <p>{paper.examTitle} — {paper.numSets} Set{paper.numSets > 1 ? 's' : ''} · {paper.totalQuestions} MCQ</p>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button id="toggle-answers-btn" className={`btn btn-sm ${showAnswers ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setShowAnswers(!showAnswers)}>
              <span className="material-icons" style={{ fontSize: '16px' }}>{showAnswers ? 'visibility_off' : 'visibility'}</span>
              {showAnswers ? 'Hide Answers' : 'Show Answers'}
            </button>

            {/* Question Paper downloads */}
            <button id="print-paper-pdf-btn" className="btn btn-sm btn-ghost" onClick={() => printAsPDF(buildPaperHTML(currentSet))}>
              <span className="material-icons" style={{ fontSize: '16px' }}>picture_as_pdf</span>
              Paper PDF
            </button>
            <button id="download-paper-word-btn" className="btn btn-sm btn-ghost" onClick={() => downloadAsWord(buildPaperHTML(currentSet), `${paper.examTitle}_Set${currentSet.setLetter}_Paper.doc`)}>
              <span className="material-icons" style={{ fontSize: '16px' }}>description</span>
              Paper Word
            </button>

            {/* Answer Key downloads */}
            <button id="print-key-pdf-btn" className="btn btn-sm btn-primary" onClick={() => printAsPDF(buildAnswerKeyHTML(currentSet))}>
              <span className="material-icons" style={{ fontSize: '16px' }}>picture_as_pdf</span>
              Key PDF
            </button>
            <button id="download-key-word-btn" className="btn btn-sm btn-primary" onClick={() => downloadAsWord(buildAnswerKeyHTML(currentSet), `${paper.examTitle}_Set${currentSet.setLetter}_AnswerKey.doc`)}>
              <span className="material-icons" style={{ fontSize: '16px' }}>description</span>
              Key Word
            </button>
          </div>
        </div>
      </div>

      <div className="page-body" style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '24px' }}>
        <div>

          {/* ── Set selector ── */}
          {paper.numSets > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', padding: '12px 16px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-outline-variant)' }}>
              <span className="material-icons" style={{ fontSize: '20px', color: 'var(--color-primary-container)' }}>layers</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--color-on-surface-variant)', whiteSpace: 'nowrap' }}>Select Set:</span>
              <div style={{ display: 'flex', gap: '6px' }}>
                {paper.sets.map((s, i) => (
                  <button key={s.setLetter} id={`set-tab-${s.setLetter}`} onClick={() => { setActiveSet(i); setActiveTab('paper'); }}
                    style={{
                      padding: '6px 18px', borderRadius: 'var(--radius-md)', fontWeight: 700, fontSize: '14px',
                      cursor: 'pointer', fontFamily: 'var(--font-family-base)', transition: 'all var(--transition)',
                      border: activeSet === i ? '2px solid var(--color-primary-container)' : '1.5px solid var(--color-outline-variant)',
                      background: activeSet === i ? 'var(--color-primary-container)' : 'var(--color-surface-container-lowest)',
                      color: activeSet === i ? 'white' : 'var(--color-on-surface)',
                      boxShadow: activeSet === i ? '0 2px 8px rgba(30,58,138,0.2)' : 'none',
                    }}>Set {s.setLetter}</button>
                ))}
              </div>
              <span style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                {paper.numSets} sets · questions shuffled per set
              </span>
            </div>
          )}

          {/* ── Tabs ── */}
          <div style={{ display: 'flex', gap: '0', marginBottom: '20px', borderBottom: '2px solid var(--color-outline-variant)' }}>
            {(['paper', 'answers'] as const).map(tab => (
              <button key={tab} id={`tab-${tab}`} onClick={() => setActiveTab(tab)}
                style={{
                  padding: '10px 24px', border: 'none', fontFamily: 'var(--font-family-base)',
                  borderBottom: activeTab === tab ? '2px solid var(--color-primary-container)' : '2px solid transparent',
                  marginBottom: '-2px', background: 'transparent', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                  color: activeTab === tab ? 'var(--color-primary-container)' : 'var(--color-on-surface-variant)',
                  transition: 'all var(--transition)',
                }}>
                {tab === 'paper' ? `Question Paper — Set ${currentSet.setLetter}` : `Answer Key — Set ${currentSet.setLetter}`}
              </button>
            ))}
          </div>

          {/* ── Question Paper ── */}
          {activeTab === 'paper' && (
            <div className="paper-container animate-fade-in">
              <div className="paper-header">
                <p style={{ fontSize: '12px', opacity: 0.7, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>EduAssess AI · Set {currentSet.setLetter}</p>
                <h2>{paper.examTitle}</h2>
              </div>
              <div className="paper-meta">
                <span><strong>Set:</strong> {currentSet.setLetter}</span>
                <span><strong>Duration:</strong> {paper.duration} min</span>
                <span><strong>Total Marks:</strong> {paper.totalMarks}</span>
                <span><strong>Questions:</strong> {currentSet.questions.length}</span>
                <span><strong>Date:</strong> ___________</span>
                <span><strong>Roll No:</strong> ___________</span>
              </div>
              <div style={{ padding: '14px 32px', background: '#fafbff', borderBottom: '1px solid var(--color-outline-variant)' }}>
                <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', fontStyle: 'italic' }}>
                  <strong>Instructions:</strong> {paper.instructions}
                  {paper.negativeMarking && ' | Negative marking: −0.25 per wrong answer.'}
                </p>
              </div>

              <div className="paper-section">
                <div className="section-title">Section A – Multiple Choice Questions — (1 mark each)</div>
                <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', marginBottom: '16px', fontStyle: 'italic' }}>Choose the most appropriate answer from options A–D.</p>
                {currentSet.questions.map((q, qi) => (
                  <div key={qi} className="question">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'flex-start' }}>
                      <div className="question-num">Q{qi + 1}.</div>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <span className="chip chip-neutral" style={{ fontSize: '11px' }}>{q.bloom}</span>
                        <span className="chip" style={{ fontSize: '11px', background: `${diffColor(q.difficulty)}22`, color: diffColor(q.difficulty) }}>{q.difficulty}</span>
                      </div>
                    </div>
                    <p className="question-text">{q.text}</p>
                    <div className="question-options">
                      {q.options.map((opt, oi) => {
                        const isCorrect = showAnswers && oi === q.correctIndex;
                        return (
                          <div key={oi} style={{ padding: '6px 10px', borderRadius: 'var(--radius-sm)', background: isCorrect ? 'var(--color-success-container)' : 'transparent', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontWeight: 700 }}>{LETTERS[oi]}.</span>
                            {opt}
                            {isCorrect && <span className="material-icons" style={{ fontSize: '16px', marginLeft: '4px' }}>check_circle</span>}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Answer Key ── */}
          {activeTab === 'answers' && (
            <div className="card animate-fade-in">
              <div className="card-header">
                <h2 className="card-title">Official Answer Key — Set {currentSet.setLetter}</h2>
                <span className="chip chip-primary">MCQ Only</span>
              </div>
              <div className="card-body">
                <div style={{ marginBottom: '12px', padding: '10px 14px', background: '#eef2ff', borderRadius: 'var(--radius-md)', fontSize: '13px', color: 'var(--color-primary-container)', fontWeight: 600 }}>
                  ⚠ This answer key is for Set {currentSet.setLetter} only. Each set has a different question order — use the correct key for each set.
                </div>
                <table className="data-table">
                  <thead>
                    <tr><th>Q No.</th><th>Correct Answer</th><th>Subject</th><th>Difficulty</th><th>Bloom</th><th>Marks</th></tr>
                  </thead>
                  <tbody>
                    {currentSet.questions.map((q, qi) => (
                      <tr key={qi}>
                        <td style={{ fontWeight: 700 }}>Q{qi + 1}</td>
                        <td><span style={{ fontWeight: 800, fontSize: '16px', color: 'var(--color-success)' }}>{currentSet.answerKey[qi + 1]}</span>
                          <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', marginLeft: '6px' }}>({q.options[q.correctIndex]})</span>
                        </td>
                        <td style={{ fontSize: '12px' }}>{q.subject}</td>
                        <td><span className="chip" style={{ fontSize: '11px', background: `${diffColor(q.difficulty)}22`, color: diffColor(q.difficulty) }}>{q.difficulty}</span></td>
                        <td style={{ color: 'var(--color-on-surface-variant)', fontSize: '12px' }}>{q.bloom}</td>
                        <td style={{ fontWeight: 600 }}>1</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ position: 'sticky', top: '80px' }}>
            <div className="card-header"><h3 className="card-title">Paper Analytics</h3></div>
            <div className="card-body">
              {[
                { label: 'Total MCQ', value: currentSet.questions.length },
                { label: 'Total Marks', value: paper.totalMarks },
                { label: 'Duration', value: `${paper.duration} min` },
                { label: 'Sets Generated', value: paper.numSets },
                { label: 'Negative Marking', value: paper.negativeMarking ? 'Yes (−0.25)' : 'No' },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--color-outline-variant)', fontSize: '13px' }}>
                  <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
                  <span style={{ fontWeight: 600 }}>{value}</span>
                </div>
              ))}
              <div className="divider" />
              <p style={{ fontSize: '12px', fontWeight: 600, marginBottom: '10px', color: 'var(--color-on-surface-variant)' }}>DIFFICULTY DISTRIBUTION</p>
              {(['Easy', 'Medium', 'Hard'] as const).map(d => {
                const count = currentSet.questions.filter(q => q.difficulty === d).length;
                const pct = currentSet.questions.length > 0 ? Math.round((count / currentSet.questions.length) * 100) : 0;
                const color = diffColor(d);
                return (
                  <div key={d} style={{ marginBottom: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                      <span>{d}</span><span style={{ fontWeight: 600, color }}>{pct}% ({count})</span>
                    </div>
                    <div className="progress-bar" style={{ height: '6px' }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
              <div className="divider" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button id="print-btn" className="btn btn-primary btn-sm" style={{ justifyContent: 'center' }} onClick={() => window.print()}>
                  <span className="material-icons" style={{ fontSize: '16px' }}>print</span>Print Paper
                </button>
                <a href="/omr-evaluation" className="btn btn-secondary btn-sm" style={{ justifyContent: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span className="material-icons" style={{ fontSize: '16px' }}>qr_code_scanner</span>Go to OMR Evaluation
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div className="toast toast-success">
          <span className="material-icons" style={{ fontSize: '18px' }}>check_circle</span>
          {toast}
        </div>
      )}
    </>
  );
}
