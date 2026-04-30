'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';

const recentActivity: any[] = [];

const omrBatches: any[] = [];

export default function DashboardPage() {
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files).map((f) => f.name);
    setUploadedFiles((prev) => [...prev, ...files]);
    showToast(`${files.length} file(s) uploaded successfully`);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files).map((f) => f.name);
      setUploadedFiles((prev) => [...prev, ...files]);
      showToast(`${files.length} file(s) added`);
    }
  };

  const handleGenerate = () => {
    if (uploadedFiles.length === 0) {
      showToast('Please upload at least one source file first');
      return;
    }
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      showToast('Question paper generated! Redirecting to preview…');
    }, 2500);
  };

  return (
    <>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, Admin — here's your assessment overview.</p>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stat-grid animate-fade-in">
          <div className="stat-card">
            <p className="label">Papers Generated</p>
            <p className="value">142</p>
            <p className="change">↑ 12 this week</p>
          </div>
          <div className="stat-card">
            <p className="label">OMR Scans Processed</p>
            <p className="value">3,059</p>
            <p className="change">↑ 238 this month</p>
          </div>
          <div className="stat-card">
            <p className="label">Active Subjects</p>
            <p className="value">18</p>
            <p className="change">Across 6 grades</p>
          </div>
          <div className="stat-card">
            <p className="label">Avg. Pass Rate</p>
            <p className="value">74%</p>
            <p className="change">↑ 3% vs last term</p>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '24px', marginBottom: '24px' }}>
          {/* Upload Hub */}
          <div className="card animate-fade-in" style={{ animationDelay: '50ms' }}>
            <div className="card-header">
              <h2 className="card-title">Generate New Assessment</h2>
              <Link href="/create-paper">
                <button className="btn btn-sm btn-secondary">
                  Configure First
                </button>
              </Link>
            </div>
            <div className="card-body">
              <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', marginBottom: '16px' }}>
                Upload source materials and let AI generate a structured question paper with an answer key in minutes.
              </p>

              <div
                className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current?.click()}
              >
                <span className="material-icons upload-icon">cloud_upload</span>
                <h3>Drag &amp; Drop Files</h3>
                <p>or click to browse from your computer</p>
                <div className="file-types" style={{ marginTop: '12px' }}>
                  {['PDF', 'DOCX', 'TXT', 'PNG'].map((t) => (
                    <span key={t} className="file-type-chip">{t}</span>
                  ))}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt,.png,.jpg"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </div>

              {uploadedFiles.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {uploadedFiles.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-md)', fontSize: '13px' }}>
                      <span className="material-icons" style={{ fontSize: '16px', color: 'var(--color-primary-container)' }}>insert_drive_file</span>
                      <span style={{ flex: 1 }}>{f}</span>
                      <span className="chip chip-success" style={{ fontSize: '11px' }}>Ready</span>
                    </div>
                  ))}
                </div>
              )}

              <button
                id="generate-btn"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '16px', justifyContent: 'center' }}
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <span className="material-icons animate-pulse" style={{ fontSize: '18px' }}>autorenew</span>
                    Generating…
                  </>
                ) : (
                  <>
                    <span className="material-icons" style={{ fontSize: '18px' }}>auto_awesome</span>
                    Generate Question Paper
                  </>
                )}
              </button>
            </div>
          </div>

          {/* OMR Progress */}
          <div className="card animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="card-header">
              <h2 className="card-title">OMR Batch Progress</h2>
              <Link href="/omr-evaluation">
                <button className="btn btn-sm btn-ghost">View All</button>
              </Link>
            </div>
            <div className="card-body">
              {omrBatches.map((batch) => (
                <div key={batch.id} style={{ marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)' }}>{batch.name}</p>
                      <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>
                        {batch.processed}/{batch.total} sheets processed
                      </p>
                    </div>
                    <span className="chip chip-primary">{Math.round(batch.processed/batch.total*100)}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${(batch.processed/batch.total)*100}%` }} />
                  </div>
                  <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)', marginTop: '6px' }}>
                    Avg score: <strong style={{ color: 'var(--color-success)' }}>{batch.score}%</strong>
                  </p>
                </div>
              ))}

              <div className="divider" />

              <Link href="/omr-evaluation" style={{ width: '100%', display: 'block' }}>
                <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                  <span className="material-icons" style={{ fontSize: '18px' }}>qr_code_scanner</span>
                  Upload New OMR Batch
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card animate-fade-in" style={{ animationDelay: '150ms' }}>
          <div className="card-header" style={{ paddingBottom: '16px' }}>
            <h2 className="card-title">Recent Papers</h2>
            <Link href="/create-paper">
              <button className="btn btn-sm btn-primary">
                <span className="material-icons" style={{ fontSize: '16px' }}>add</span>
                New Paper
              </button>
            </Link>
          </div>
          <div style={{ padding: '0 24px 16px' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Assessment Title</th>
                  <th>Subject</th>
                  <th>Questions</th>
                  <th>Total Marks</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentActivity.map((item) => (
                  <tr key={item.id}>
                    <td style={{ fontWeight: 600 }}>{item.title}</td>
                    <td style={{ color: 'var(--color-on-surface-variant)' }}>{item.subtitle.split(' • ')[1]}</td>
                    <td>{item.questions}</td>
                    <td>{item.marks}</td>
                    <td>
                      <span className={`chip chip-${item.statusType}`}>{item.status}</span>
                    </td>
                    <td style={{ color: 'var(--color-on-surface-variant)' }}>{item.time}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <Link href="/paper-preview">
                          <button className="btn btn-sm btn-ghost btn-icon" title="Preview">
                            <span className="material-icons" style={{ fontSize: '16px' }}>visibility</span>
                          </button>
                        </Link>
                        <button className="btn btn-sm btn-ghost btn-icon" title="Download">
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

      {toast && (
        <div className="toast toast-success">
          <span className="material-icons" style={{ fontSize: '18px' }}>check_circle</span>
          {toast}
        </div>
      )}
    </>
  );
}
