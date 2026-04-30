'use client';

import { useState, useRef } from 'react';

const subjectColors: Record<string, string> = {
  Mathematics: '#dce1ff',
  History: '#ffecd1',
  Biology: '#d1f0e0',
  Physics: '#e0e3ff',
  'Computer Science': '#f0e6ff',
};

const subjectText: Record<string, string> = {
  Mathematics: 'var(--color-primary-container)',
  History: 'var(--color-warning)',
  Biology: 'var(--color-success)',
  Physics: 'var(--color-primary)',
  'Computer Science': '#7c3aed',
};

const resources = [
  { id: 1, title: 'Advanced Calculus 4th Edition.pdf', subject: 'Mathematics', type: 'PDF', size: '45 MB', pages: 892, uploaded: '2 days ago', status: 'Indexed', questions: 340 },
  { id: 2, title: 'European History Chapter 4–6 Notes', subject: 'History', type: 'DOCX', size: '2.1 MB', pages: 48, uploaded: '5 days ago', status: 'Indexed', questions: 95 },
  { id: 3, title: 'Cellular Biology Diagrams_Scan.png', subject: 'Biology', type: 'Image', size: '8.4 MB', pages: 1, uploaded: '1 week ago', status: 'Processing', questions: 0 },
  { id: 4, title: 'Quantum Mechanics Intro.pdf', subject: 'Physics', type: 'PDF', size: '12 MB', pages: 210, uploaded: '2 weeks ago', status: 'Indexed', questions: 188 },
  { id: 5, title: 'Data Structures & Algorithms.pdf', subject: 'Computer Science', type: 'PDF', size: '18 MB', pages: 450, uploaded: '3 weeks ago', status: 'Indexed', questions: 420 },
  { id: 6, title: 'World History Timeline.docx', subject: 'History', type: 'DOCX', size: '780 KB', pages: 22, uploaded: '1 month ago', status: 'Indexed', questions: 67 },
];

const typeIcon: Record<string, string> = {
  PDF: 'picture_as_pdf',
  DOCX: 'description',
  Image: 'image',
};

const typeBg: Record<string, string> = {
  PDF: '#ffdad6',
  DOCX: '#dce1ff',
  Image: '#d1f0e0',
};

const typeColor: Record<string, string> = {
  PDF: 'var(--color-error)',
  DOCX: 'var(--color-primary-container)',
  Image: 'var(--color-success)',
};

export default function ResourceLibraryPage() {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [dragOver, setDragOver] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = resources.filter((r) => {
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase()) || r.subject.toLowerCase().includes(search.toLowerCase());
    const matchSubject = subjectFilter === 'All' || r.subject === subjectFilter;
    return matchSearch && matchSubject;
  });

  const subjects = ['All', ...Array.from(new Set(resources.map((r) => r.subject)))];

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const count = e.dataTransfer.files.length;
    showToast(`${count} file(s) uploaded to library`);
  };

  return (
    <>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1>Resource Library</h1>
            <p>Manage source materials and reference books used for AI question generation.</p>
          </div>
          <button id="upload-resource-btn" className="btn btn-primary" onClick={() => fileRef.current?.click()}>
            <span className="material-icons" style={{ fontSize: '18px' }}>upload_file</span>
            Upload Resource
            <input ref={fileRef} type="file" multiple accept=".pdf,.docx,.txt,.png,.jpg" style={{ display: 'none' }} onChange={(e) => {
              if (e.target.files) showToast(`${e.target.files.length} file(s) added to library`);
            }} />
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stat-grid animate-fade-in" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: '24px' }}>
          <div className="stat-card">
            <p className="label">Total Resources</p>
            <p className="value" style={{ fontSize: '28px' }}>{resources.length}</p>
            <p className="change">Across {subjects.length - 1} subjects</p>
          </div>
          <div className="stat-card">
            <p className="label">Questions Indexed</p>
            <p className="value" style={{ fontSize: '28px' }}>1,110</p>
            <p className="change">Ready to use</p>
          </div>
          <div className="stat-card">
            <p className="label">Storage Used</p>
            <p className="value" style={{ fontSize: '28px' }}>86 MB</p>
            <p className="change">of 2 GB limit</p>
          </div>
          <div className="stat-card">
            <p className="label">Processing</p>
            <p className="value" style={{ fontSize: '28px', color: '#f59e0b' }}>1</p>
            <p className="change" style={{ color: '#f59e0b' }}>In progress</p>
          </div>
        </div>

        {/* Upload Drop Zone */}
        <div
          className={`upload-zone animate-fade-in ${dragOver ? 'drag-over' : ''}`}
          style={{ marginBottom: '24px', padding: '24px' }}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
        >
          <span className="material-icons upload-icon" style={{ fontSize: '36px' }}>cloud_upload</span>
          <h3>Upload New Resource</h3>
          <p>Drag and drop files here, or click to browse from your computer.</p>
          <div className="file-types" style={{ marginTop: '10px' }}>
            {['PDF', 'DOCX', 'TXT', 'PNG', 'JPG'].map((t) => <span key={t} className="file-type-chip">{t}</span>)}
          </div>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, position: 'relative', minWidth: '200px' }}>
            <span className="material-icons" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', color: 'var(--color-on-surface-variant)' }}>search</span>
            <input
              id="resource-search"
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources…"
              style={{ paddingLeft: '40px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {subjects.map((s) => (
              <button
                key={s}
                id={`filter-${s.toLowerCase().replace(' ', '-')}`}
                onClick={() => setSubjectFilter(s)}
                className={`btn btn-sm ${subjectFilter === s ? 'btn-primary' : 'btn-ghost'}`}
              >
                {s}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '4px', background: 'var(--color-surface-container)', padding: '4px', borderRadius: 'var(--radius-md)' }}>
            <button
              id="grid-view-btn"
              onClick={() => setViewMode('grid')}
              className={`btn btn-icon btn-sm ${viewMode === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px' }}
            >
              <span className="material-icons" style={{ fontSize: '18px' }}>grid_view</span>
            </button>
            <button
              id="list-view-btn"
              onClick={() => setViewMode('list')}
              className={`btn btn-icon btn-sm ${viewMode === 'list' ? 'btn-primary' : 'btn-ghost'}`}
              style={{ padding: '6px' }}
            >
              <span className="material-icons" style={{ fontSize: '18px' }}>list</span>
            </button>
          </div>
        </div>

        {/* Resource Grid/List */}
        {viewMode === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
            {filtered.map((r, i) => (
              <div
                key={r.id}
                className="card animate-fade-in"
                style={{ animationDelay: `${i * 40}ms`, cursor: 'pointer' }}
                onClick={() => showToast(`Opening ${r.title}…`)}
              >
                <div style={{ padding: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px', marginBottom: '14px' }}>
                    <div className="resource-icon" style={{ background: typeBg[r.type] }}>
                      <span className="material-icons" style={{ color: typeColor[r.type] }}>{typeIcon[r.type]}</span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--color-on-surface)', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.title}</p>
                      <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                        <span className="chip" style={{ fontSize: '11px', background: subjectColors[r.subject], color: subjectText[r.subject] }}>{r.subject}</span>
                        <span className={`chip ${r.status === 'Indexed' ? 'chip-success' : 'chip-warning'}`} style={{ fontSize: '11px' }}>
                          {r.status === 'Processing' && <span className="animate-pulse">● </span>}
                          {r.status}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--color-on-surface-variant)', marginBottom: '14px' }}>
                    <span><strong>{r.size}</strong></span>
                    <span>{r.pages} pages</span>
                    <span>{r.uploaded}</span>
                  </div>

                  {r.questions > 0 && (
                    <div style={{ padding: '8px 12px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                      <span style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>Questions indexed</span>
                      <span style={{ fontSize: '14px', fontWeight: 700, color: 'var(--color-primary-container)' }}>{r.questions}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      className="btn btn-sm btn-primary"
                      style={{ flex: 1, justifyContent: 'center' }}
                      onClick={(e) => { e.stopPropagation(); showToast(`Using ${r.title} for generation`); }}
                    >
                      <span className="material-icons" style={{ fontSize: '15px' }}>auto_awesome</span>
                      Use
                    </button>
                    <button
                      className="btn btn-sm btn-ghost btn-icon"
                      title="Download"
                      onClick={(e) => { e.stopPropagation(); showToast('Downloading…'); }}
                    >
                      <span className="material-icons" style={{ fontSize: '16px' }}>download</span>
                    </button>
                    <button
                      className="btn btn-sm btn-ghost btn-icon"
                      title="Delete"
                      onClick={(e) => { e.stopPropagation(); showToast(`Deleted ${r.title}`); }}
                    >
                      <span className="material-icons" style={{ fontSize: '16px' }}>delete_outline</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card animate-fade-in">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Resource</th>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Questions</th>
                  <th>Status</th>
                  <th>Uploaded</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 500 }}>{r.title}</td>
                    <td>
                      <span className="chip" style={{ fontSize: '11px', background: subjectColors[r.subject], color: subjectText[r.subject] }}>{r.subject}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className="material-icons" style={{ fontSize: '16px', color: typeColor[r.type] }}>{typeIcon[r.type]}</span>
                        {r.type}
                      </div>
                    </td>
                    <td style={{ color: 'var(--color-on-surface-variant)' }}>{r.size}</td>
                    <td style={{ fontWeight: 600, color: 'var(--color-primary-container)' }}>{r.questions || '—'}</td>
                    <td><span className={`chip ${r.status === 'Indexed' ? 'chip-success' : 'chip-warning'}`} style={{ fontSize: '11px' }}>{r.status}</span></td>
                    <td style={{ color: 'var(--color-on-surface-variant)' }}>{r.uploaded}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="btn btn-sm btn-ghost btn-icon" onClick={() => showToast(`Using ${r.title}`)}>
                          <span className="material-icons" style={{ fontSize: '16px' }}>auto_awesome</span>
                        </button>
                        <button className="btn btn-sm btn-ghost btn-icon" onClick={() => showToast('Downloading…')}>
                          <span className="material-icons" style={{ fontSize: '16px' }}>download</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '48px', color: 'var(--color-on-surface-variant)' }}>
            <span className="material-icons" style={{ fontSize: '48px', marginBottom: '12px', display: 'block' }}>search_off</span>
            <p style={{ fontWeight: 600 }}>No resources match your search</p>
            <p style={{ fontSize: '14px', marginTop: '4px' }}>Try adjusting your filters or upload new materials.</p>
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
