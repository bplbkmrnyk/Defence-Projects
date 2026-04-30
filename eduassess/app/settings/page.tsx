'use client';

import { useState } from 'react';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    institutionName: 'Delhi Public School',
    adminEmail: 'admin@dps.edu',
    timezone: 'Asia/Kolkata',
    language: 'English',
    aiModel: 'GPT-4o',
    autoSave: true,
    emailNotifications: true,
    paperWatermark: true,
    defaultDuration: '60',
    defaultMarks: '100',
    passingMarks: '40',
    negativeMarking: false,
    negativeFraction: '0.25',
  });

  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <label style={{ position: 'relative', display: 'inline-block', width: '44px', height: '24px', cursor: 'pointer' }}>
      <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} style={{ opacity: 0, width: 0, height: 0 }} />
      <span style={{ position: 'absolute', inset: 0, background: value ? 'var(--color-primary-container)' : 'var(--color-outline)', borderRadius: '12px', transition: 'background 200ms' }}>
        <span style={{ position: 'absolute', width: '18px', height: '18px', borderRadius: '50%', background: 'white', top: '3px', left: value ? '23px' : '3px', transition: 'left 200ms', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }} />
      </span>
    </label>
  );

  return (
    <>
      <div className="page-header">
        <h1>Settings</h1>
        <p>Configure your institution profile, AI preferences, and assessment defaults.</p>
      </div>

      <div className="page-body" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '24px' }}>
        {/* Settings Nav */}
        <div style={{ position: 'sticky', top: '80px', height: 'fit-content' }}>
          {[
            { icon: 'business', label: 'Institution' },
            { icon: 'psychology', label: 'AI Settings' },
            { icon: 'quiz', label: 'Assessment Defaults' },
            { icon: 'notifications', label: 'Notifications' },
            { icon: 'security', label: 'Security' },
          ].map(({ icon, label }) => (
            <div key={label} className="nav-item" style={{ marginBottom: '4px' }}>
              <span className="material-icons">{icon}</span>
              {label}
            </div>
          ))}
        </div>

        {/* Settings Panels */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Institution */}
          <div className="card animate-fade-in">
            <div className="card-header">
              <h2 className="card-title">Institution Profile</h2>
              <span className="chip chip-primary">General</span>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label" htmlFor="institution-name">Institution Name</label>
                <input id="institution-name" className="form-control" value={settings.institutionName} onChange={e => setSettings(s => ({ ...s, institutionName: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="admin-email">Admin Email</label>
                <input id="admin-email" className="form-control" type="email" value={settings.adminEmail} onChange={e => setSettings(s => ({ ...s, adminEmail: e.target.value }))} />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="timezone-select">Timezone</label>
                  <select id="timezone-select" className="form-control" value={settings.timezone} onChange={e => setSettings(s => ({ ...s, timezone: e.target.value }))}>
                    {['Asia/Kolkata', 'UTC', 'America/New_York', 'Europe/London', 'Asia/Tokyo'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="ui-language">Interface Language</label>
                  <select id="ui-language" className="form-control" value={settings.language} onChange={e => setSettings(s => ({ ...s, language: e.target.value }))}>
                    {['English', 'Hindi', 'French', 'German'].map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* AI Settings */}
          <div className="card animate-fade-in" style={{ animationDelay: '50ms' }}>
            <div className="card-header">
              <h2 className="card-title">AI Engine Settings</h2>
              <span className="chip chip-success">Active</span>
            </div>
            <div className="card-body">
              <div className="form-group">
                <label className="form-label" htmlFor="ai-model">AI Model</label>
                <select id="ai-model" className="form-control" value={settings.aiModel} onChange={e => setSettings(s => ({ ...s, aiModel: e.target.value }))}>
                  {['GPT-4o', 'GPT-4 Turbo', 'Claude 3.5 Sonnet', 'Gemini 1.5 Pro'].map(m => <option key={m}>{m}</option>)}
                </select>
                <span className="form-hint">The AI model used for question generation and answer evaluation.</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)', marginBottom: '12px' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '14px' }}>Auto-save Drafts</p>
                  <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>Automatically save paper drafts every 5 minutes</p>
                </div>
                <Toggle value={settings.autoSave} onChange={v => setSettings(s => ({ ...s, autoSave: v }))} />
              </div>

              <div style={{ padding: '14px', background: '#eef2ff', borderRadius: 'var(--radius-lg)', border: '1px solid #c5c5d3' }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                  <span className="material-icons" style={{ color: 'var(--color-primary-container)', fontSize: '20px', flexShrink: 0 }}>info</span>
                  <p style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', lineHeight: 1.5 }}>
                    Your documents are processed securely. AI models do not retain your content after generating questions.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Assessment Defaults */}
          <div className="card animate-fade-in" style={{ animationDelay: '100ms' }}>
            <div className="card-header">
              <h2 className="card-title">Assessment Defaults</h2>
            </div>
            <div className="card-body">
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label" htmlFor="default-duration">Default Duration (min)</label>
                  <input id="default-duration" className="form-control" type="number" value={settings.defaultDuration} onChange={e => setSettings(s => ({ ...s, defaultDuration: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="default-marks">Default Total Marks</label>
                  <input id="default-marks" className="form-control" type="number" value={settings.defaultMarks} onChange={e => setSettings(s => ({ ...s, defaultMarks: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="passing-marks">Passing Marks (%)</label>
                  <input id="passing-marks" className="form-control" type="number" value={settings.passingMarks} onChange={e => setSettings(s => ({ ...s, passingMarks: e.target.value }))} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)', marginBottom: '12px' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '14px' }}>Paper Watermark</p>
                  <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>Add institution watermark to printed papers</p>
                </div>
                <Toggle value={settings.paperWatermark} onChange={v => setSettings(s => ({ ...s, paperWatermark: v }))} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)' }}>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '14px' }}>Negative Marking</p>
                  <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>Deduct marks for incorrect MCQ answers</p>
                </div>
                <Toggle value={settings.negativeMarking} onChange={v => setSettings(s => ({ ...s, negativeMarking: v }))} />
              </div>

              {settings.negativeMarking && (
                <div className="form-group" style={{ marginTop: '12px', marginBottom: 0 }}>
                  <label className="form-label" htmlFor="negative-fraction">Deduction per Wrong Answer</label>
                  <select id="negative-fraction" className="form-control" value={settings.negativeFraction} onChange={e => setSettings(s => ({ ...s, negativeFraction: e.target.value }))}>
                    {['0.25', '0.33', '0.5', '1'].map(v => <option key={v}>−{v} marks</option>)}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* Notifications */}
          <div className="card animate-fade-in" style={{ animationDelay: '150ms' }}>
            <div className="card-header">
              <h2 className="card-title">Notifications</h2>
            </div>
            <div className="card-body">
              {[
                { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive email when OMR batches finish processing' },
              ].map(({ key, label, desc }) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', background: 'var(--color-surface-container-low)', borderRadius: 'var(--radius-lg)' }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '14px' }}>{label}</p>
                    <p style={{ fontSize: '12px', color: 'var(--color-on-surface-variant)' }}>{desc}</p>
                  </div>
                  <Toggle value={(settings as Record<string, boolean|string>)[key] as boolean} onChange={v => setSettings(s => ({ ...s, [key]: v }))} />
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button className="btn btn-ghost" onClick={() => showToast('Changes discarded')}>Discard</button>
            <button id="save-settings-btn" className="btn btn-primary" onClick={() => showToast('Settings saved successfully!')}>
              <span className="material-icons" style={{ fontSize: '18px' }}>save</span>
              Save Settings
            </button>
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
