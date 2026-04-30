'use client';

import { useState } from 'react';

const exams = [
  { id: 'E001', title: 'Biology Mid-Term 2024', subject: 'Biology', date: '2024-03-15', students: 42, avg: 78, pass: 31, high: 96, low: 32 },
  { id: 'E002', title: 'Advanced Calculus Final', subject: 'Mathematics', date: '2024-03-10', students: 120, avg: 65, pass: 87, high: 98, low: 18 },
  { id: 'E003', title: 'World History Quiz 3', subject: 'History', date: '2024-03-05', students: 60, avg: 71, pass: 49, high: 92, low: 28 },
  { id: 'E004', title: 'Physics Unit Test – Thermodynamics', subject: 'Physics', date: '2024-02-28', students: 55, avg: 69, pass: 40, high: 95, low: 22 },
];

const gradeData = [
  { grade: 'A+', range: '90-100', count: 12, color: '#059669' },
  { grade: 'A',  range: '80-89',  count: 18, color: '#10b981' },
  { grade: 'B',  range: '70-79',  count: 24, color: '#3b82f6' },
  { grade: 'C',  range: '60-69',  count: 15, color: '#f59e0b' },
  { grade: 'D',  range: '50-59',  count: 9,  color: '#ef4444' },
  { grade: 'F',  range: 'Below 50', count: 4, color: '#dc2626' },
];

const students = [
  { id: 'S001', name: 'Arjun Sharma',   rollNo: '1001', exam: 'Biology Mid-Term 2024',    score: 82, total: 100, grade: 'A',  percent: 82, status: 'Pass' },
  { id: 'S002', name: 'Priya Patel',    rollNo: '1002', exam: 'Biology Mid-Term 2024',    score: 71, total: 100, grade: 'B',  percent: 71, status: 'Pass' },
  { id: 'S003', name: 'Rohan Mehta',    rollNo: '1003', exam: 'Biology Mid-Term 2024',    score: 55, total: 100, grade: 'C',  percent: 55, status: 'Pass' },
  { id: 'S004', name: 'Sneha Iyer',     rollNo: '1004', exam: 'Biology Mid-Term 2024',    score: 94, total: 100, grade: 'A+', percent: 94, status: 'Pass' },
  { id: 'S005', name: 'Dev Kapoor',     rollNo: '1005', exam: 'Biology Mid-Term 2024',    score: 38, total: 100, grade: 'F',  percent: 38, status: 'Fail' },
  { id: 'S006', name: 'Meera Singh',    rollNo: '1006', exam: 'Biology Mid-Term 2024',    score: 67, total: 100, grade: 'B',  percent: 67, status: 'Pass' },
  { id: 'S007', name: 'Karan Verma',    rollNo: '1007', exam: 'Advanced Calculus Final',  score: 89, total: 100, grade: 'A',  percent: 89, status: 'Pass' },
  { id: 'S008', name: 'Aisha Khan',     rollNo: '1008', exam: 'Advanced Calculus Final',  score: 44, total: 100, grade: 'F',  percent: 44, status: 'Fail' },
];

const subjectStats = [
  { subject: 'Biology',          papers: 4,  students: 168, avgScore: 74, passRate: 82 },
  { subject: 'Mathematics',      papers: 6,  students: 312, avgScore: 61, passRate: 71 },
  { subject: 'History',          papers: 3,  students: 130, avgScore: 68, passRate: 76 },
  { subject: 'Physics',          papers: 5,  students: 210, avgScore: 65, passRate: 73 },
  { subject: 'Computer Science', papers: 2,  students: 90,  avgScore: 79, passRate: 88 },
];

const gradeColor = (g: string) => {
  if (g === 'A+' || g === 'A') return 'var(--color-success)';
  if (g === 'B') return 'var(--color-primary-container)';
  if (g === 'C') return '#f59e0b';
  if (g === 'D') return '#ef4444';
  return 'var(--color-error)';
};

export default function ResultsPage() {
  const [selectedExam, setSelectedExam] = useState(exams[0].id);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'students' | 'subjects'>('overview');
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const activeExam = exams.find(e => e.id === selectedExam)!;
  const filteredStudents = students.filter(s =>
    (s.exam === activeExam.title) &&
    (s.name.toLowerCase().includes(search.toLowerCase()) || s.rollNo.includes(search))
  );
  const totalStudents = exams.reduce((a, e) => a + e.students, 0);
  const overallAvg = Math.round(exams.reduce((a, e) => a + e.avg * e.students, 0) / totalStudents);
  const overallPass = Math.round(exams.reduce((a, e) => a + e.pass, 0) / totalStudents * 100);
  const maxGrade = gradeData.reduce((a, b) => b.count > a.count ? b : a);

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Results & Analytics</h1>
            <p>View student performance, grade distribution, and subject-wise insights.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-sm btn-ghost" onClick={() => showToast('Exporting all results as CSV…')}>
              <span className="material-icons" style={{ fontSize: '16px' }}>file_download</span>
              Export CSV
            </button>
            <button className="btn btn-sm btn-primary" onClick={() => showToast('Generating PDF report…')}>
              <span className="material-icons" style={{ fontSize: '16px' }}>picture_as_pdf</span>
              Full Report
            </button>
          </div>
        </div>
      </div>

      <div className="page-body">
        {/* Summary Stats */}
        <div className="stat-grid animate-fade-in" style={{ gridTemplateColumns: 'repeat(4,1fr)', marginBottom: '24px' }}>
          <div className="stat-card">
            <p className="label">Total Exams</p>
            <p className="value">{exams.length}</p>
            <p className="change">↑ 2 this month</p>
          </div>
          <div className="stat-card">
            <p className="label">Students Evaluated</p>
            <p className="value">{totalStudents.toLocaleString()}</p>
            <p className="change">Across all batches</p>
          </div>
          <div className="stat-card">
            <p className="label">Overall Avg Score</p>
            <p className="value">{overallAvg}%</p>
            <p className="change">↑ 3% vs last term</p>
          </div>
          <div className="stat-card">
            <p className="label">Overall Pass Rate</p>
            <p className="value" style={{ color: 'var(--color-success)' }}>{overallPass}%</p>
            <p className="change" style={{ color: 'var(--color-success)' }}>Above target</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0', marginBottom: '20px', borderBottom: '2px solid var(--color-outline-variant)' }}>
          {(['overview', 'students', 'subjects'] as const).map(tab => (
            <button
              key={tab}
              id={`results-tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '10px 24px', border: 'none',
                borderBottom: activeTab === tab ? '2px solid var(--color-primary-container)' : '2px solid transparent',
                marginBottom: '-2px', background: 'transparent',
                fontFamily: 'var(--font-family-base)', fontSize: '14px', fontWeight: 600, cursor: 'pointer',
                color: activeTab === tab ? 'var(--color-primary-container)' : 'var(--color-on-surface-variant)',
                transition: 'all var(--transition)', textTransform: 'capitalize',
              }}
            >
              {tab === 'overview' ? 'Grade Overview' : tab === 'students' ? 'Student Results' : 'Subject Analytics'}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px' }} className="animate-fade-in">
            {/* Exam list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card">
                <div className="card-header"><h2 className="card-title">Exam Results Summary</h2></div>
                <div className="card-body" style={{ padding: '0 24px 24px' }}>
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Exam Title</th>
                        <th>Subject</th>
                        <th>Students</th>
                        <th>Avg</th>
                        <th>Pass %</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exams.map(e => (
                        <tr key={e.id} onClick={() => { setSelectedExam(e.id); setActiveTab('students'); }} style={{ cursor: 'pointer' }}>
                          <td style={{ fontWeight: 600 }}>{e.title}</td>
                          <td style={{ color: 'var(--color-on-surface-variant)' }}>{e.subject}</td>
                          <td>{e.students}</td>
                          <td>
                            <span style={{ fontWeight: 700, color: e.avg >= 70 ? 'var(--color-success)' : e.avg >= 50 ? '#f59e0b' : 'var(--color-error)' }}>
                              {e.avg}%
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div className="progress-bar" style={{ width: '60px', height: '6px' }}>
                                <div className="progress-fill" style={{ width: `${Math.round(e.pass/e.students*100)}%`, background: 'var(--color-success)' }} />
                              </div>
                              <span style={{ fontSize: '13px', fontWeight: 600 }}>{Math.round(e.pass/e.students*100)}%</span>
                            </div>
                          </td>
                          <td>
                            <button className="btn btn-sm btn-ghost btn-icon" title="View" onClick={ev => { ev.stopPropagation(); setSelectedExam(e.id); setActiveTab('students'); }}>
                              <span className="material-icons" style={{ fontSize: '16px' }}>visibility</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Grade Distribution */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card">
                <div className="card-header">
                  <h2 className="card-title">Grade Distribution</h2>
                  <span className="chip chip-primary">All Exams</span>
                </div>
                <div className="card-body">
                  <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', marginBottom: '16px' }}>
                    Most common grade: <strong style={{ color: maxGrade.color }}>{maxGrade.grade}</strong> ({maxGrade.count} students)
                  </p>
                  {gradeData.map(g => {
                    const maxCount = Math.max(...gradeData.map(x => x.count));
                    return (
                      <div key={g.grade} style={{ marginBottom: '12px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                          <span style={{ fontWeight: 700, color: g.color, minWidth: '28px' }}>{g.grade}</span>
                          <span style={{ color: 'var(--color-on-surface-variant)', flex: 1, marginLeft: '8px' }}>{g.range}</span>
                          <span style={{ fontWeight: 600 }}>{g.count} students</span>
                        </div>
                        <div className="progress-bar" style={{ height: '10px' }}>
                          <div className="progress-fill" style={{ width: `${(g.count / maxCount) * 100}%`, background: g.color }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="card">
                <div className="card-header"><h3 className="card-title">Quick Stats</h3></div>
                <div className="card-body">
                  {[
                    { label: 'Highest Score', value: `${Math.max(...exams.map(e => e.high))}%`, color: 'var(--color-success)' },
                    { label: 'Lowest Score',  value: `${Math.min(...exams.map(e => e.low))}%`,  color: 'var(--color-error)' },
                    { label: 'Overall Avg',   value: `${overallAvg}%`,                           color: 'var(--color-primary-container)' },
                    { label: 'Pass Rate',     value: `${overallPass}%`,                          color: 'var(--color-success)' },
                  ].map(({ label, value, color }) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--color-outline-variant)', fontSize: '14px' }}>
                      <span style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
                      <span style={{ fontWeight: 700, color }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── STUDENTS TAB ── */}
        {activeTab === 'students' && (
          <div className="animate-fade-in">
            {/* Exam selector */}
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
                <span className="material-icons" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', color: 'var(--color-on-surface-variant)' }}>search</span>
                <input
                  id="student-search"
                  className="form-control"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by name or roll number…"
                  style={{ paddingLeft: '40px' }}
                />
              </div>
              <select
                id="exam-selector"
                className="form-control"
                value={selectedExam}
                onChange={e => setSelectedExam(e.target.value)}
                style={{ maxWidth: '320px', fontWeight: 600 }}
              >
                {exams.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
              </select>
              <button className="btn btn-sm btn-ghost" onClick={() => showToast('Exporting student results…')}>
                <span className="material-icons" style={{ fontSize: '16px' }}>file_download</span>
                Export
              </button>
            </div>

            {/* Exam summary strip */}
            <div style={{ display: 'flex', gap: '0', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-outline-variant)', overflow: 'hidden', marginBottom: '20px' }}>
              {[
                { label: 'Students', value: activeExam.students, color: 'var(--color-primary-container)' },
                { label: 'Passed',   value: activeExam.pass,     color: 'var(--color-success)' },
                { label: 'Failed',   value: activeExam.students - activeExam.pass, color: 'var(--color-error)' },
                { label: 'Avg Score', value: `${activeExam.avg}%`, color: '#f59e0b' },
                { label: 'Highest',  value: `${activeExam.high}%`, color: 'var(--color-success)' },
                { label: 'Lowest',   value: `${activeExam.low}%`,  color: 'var(--color-error)' },
              ].map(({ label, value, color }, i, arr) => (
                <div key={label} style={{ flex: 1, padding: '14px', textAlign: 'center', borderRight: i < arr.length - 1 ? '1px solid var(--color-outline-variant)' : 'none' }}>
                  <p style={{ fontSize: '20px', fontWeight: 700, color }}>{value}</p>
                  <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', marginTop: '2px', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>{label}</p>
                </div>
              ))}
            </div>

            <div className="card">
              <div style={{ padding: '0 24px 24px' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Roll No.</th>
                      <th>Student Name</th>
                      <th>Score</th>
                      <th>Percentage</th>
                      <th>Grade</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--color-on-surface-variant)' }}>No students found</td></tr>
                    ) : filteredStudents.map(s => (
                      <tr key={s.id}>
                        <td style={{ fontWeight: 600, color: 'var(--color-on-surface-variant)' }}>{s.rollNo}</td>
                        <td style={{ fontWeight: 500 }}>{s.name}</td>
                        <td style={{ fontWeight: 600 }}>{s.score} / {s.total}</td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="progress-bar" style={{ width: '60px', height: '6px' }}>
                              <div className="progress-fill" style={{ width: `${s.percent}%`, background: gradeColor(s.grade) }} />
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 600, color: gradeColor(s.grade) }}>{s.percent}%</span>
                          </div>
                        </td>
                        <td><span style={{ fontWeight: 800, fontSize: '15px', color: gradeColor(s.grade) }}>{s.grade}</span></td>
                        <td><span className={`chip ${s.status === 'Pass' ? 'chip-success' : 'chip-error'}`}>{s.status}</span></td>
                        <td>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button className="btn btn-sm btn-ghost btn-icon" title="View answer sheet" onClick={() => showToast(`Viewing ${s.name}'s answer sheet`)}>
                              <span className="material-icons" style={{ fontSize: '16px' }}>visibility</span>
                            </button>
                            <button className="btn btn-sm btn-ghost btn-icon" title="Download report" onClick={() => showToast(`Downloading ${s.name}'s report…`)}>
                              <span className="material-icons" style={{ fontSize: '16px' }}>download</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── SUBJECTS TAB ── */}
        {activeTab === 'subjects' && (
          <div className="animate-fade-in">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px', marginBottom: '24px' }}>
              {subjectStats.map((s, i) => (
                <div key={s.subject} className="card animate-fade-in" style={{ animationDelay: `${i * 50}ms` }}>
                  <div style={{ padding: '20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                      <div>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--color-on-surface)' }}>{s.subject}</h3>
                        <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', marginTop: '2px' }}>{s.papers} exams · {s.students} students</p>
                      </div>
                      <span className="chip chip-primary" style={{ fontSize: '12px' }}>{s.passRate}% pass</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                      <div style={{ padding: '12px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-md)' }}>
                        <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Avg Score</p>
                        <p style={{ fontSize: '22px', fontWeight: 700, color: s.avgScore >= 70 ? 'var(--color-success)' : s.avgScore >= 50 ? '#f59e0b' : 'var(--color-error)', marginTop: '4px' }}>{s.avgScore}%</p>
                      </div>
                      <div style={{ padding: '12px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-md)' }}>
                        <p style={{ fontSize: '11px', color: 'var(--color-on-surface-variant)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Students</p>
                        <p style={{ fontSize: '22px', fontWeight: 700, color: 'var(--color-primary-container)', marginTop: '4px' }}>{s.students}</p>
                      </div>
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                        <span style={{ color: 'var(--color-on-surface-variant)' }}>Pass Rate</span>
                        <span style={{ fontWeight: 600, color: 'var(--color-success)' }}>{s.passRate}%</span>
                      </div>
                      <div className="progress-bar">
                        <div className="progress-fill success" style={{ width: `${s.passRate}%` }} />
                      </div>
                    </div>

                    <button
                      className="btn btn-sm btn-ghost"
                      style={{ width: '100%', justifyContent: 'center', marginTop: '14px' }}
                      onClick={() => showToast(`Viewing ${s.subject} detailed report…`)}
                    >
                      <span className="material-icons" style={{ fontSize: '16px' }}>analytics</span>
                      View Detailed Report
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="card animate-fade-in">
              <div className="card-header"><h2 className="card-title">Subject Performance Comparison</h2></div>
              <div style={{ padding: '0 24px 24px' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Exams</th>
                      <th>Students</th>
                      <th>Avg Score</th>
                      <th>Pass Rate</th>
                      <th>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subjectStats.map(s => (
                      <tr key={s.subject}>
                        <td style={{ fontWeight: 600 }}>{s.subject}</td>
                        <td>{s.papers}</td>
                        <td>{s.students}</td>
                        <td>
                          <span style={{ fontWeight: 700, color: s.avgScore >= 70 ? 'var(--color-success)' : s.avgScore >= 50 ? '#f59e0b' : 'var(--color-error)' }}>
                            {s.avgScore}%
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="progress-bar" style={{ width: '70px', height: '6px' }}>
                              <div className="progress-fill" style={{ width: `${s.passRate}%`, background: 'var(--color-success)' }} />
                            </div>
                            <span style={{ fontSize: '13px', fontWeight: 600 }}>{s.passRate}%</span>
                          </div>
                        </td>
                        <td>
                          <span className={`chip ${s.avgScore >= 70 ? 'chip-success' : s.avgScore >= 50 ? 'chip-warning' : 'chip-error'}`} style={{ fontSize: '11px' }}>
                            {s.avgScore >= 70 ? 'Good' : s.avgScore >= 50 ? 'Average' : 'Needs Attention'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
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
