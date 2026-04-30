'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    const result = await login(form.email, form.password);
    if (!result.ok) {
      setError(result.error || 'Login failed.');
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setForm({ email: 'admin@dps.edu', password: 'Admin@123' });
    setError('');
  };

  return (
    <div className="auth-page">
      {/* Left panel */}
      <div className="auth-left">
        <div className="auth-brand">
          <div className="auth-brand-logo">
            <span className="material-icons" style={{ fontSize: '32px', color: 'white' }}>school</span>
          </div>
          <h1>EduAssess AI</h1>
          <p>Intelligent Exam Generation &amp; Evaluation</p>
        </div>

        <div className="auth-features">
          {[
            { icon: 'auto_awesome', title: 'AI-Powered Generation', desc: 'Generate structured exam papers from any source material in minutes.' },
            { icon: 'qr_code_scanner', title: 'Automated OMR Grading', desc: 'Process hundreds of answer sheets instantly with 99.5% accuracy.' },
            { icon: 'analytics', title: 'Deep Analytics', desc: 'Understand student performance trends with actionable insights.' },
          ].map(({ icon, title, desc }) => (
            <div key={title} className="auth-feature-item">
              <div className="auth-feature-icon">
                <span className="material-icons">{icon}</span>
              </div>
              <div>
                <h4>{title}</h4>
                <p>{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="auth-left-footer">
          <p>Trusted by 500+ institutions across India</p>
          <div className="auth-stat-row">
            <div><strong>142K+</strong><span>Papers Generated</span></div>
            <div><strong>3M+</strong><span>OMR Sheets Graded</span></div>
            <div><strong>98%</strong><span>Satisfaction Rate</span></div>
          </div>
        </div>
      </div>

      {/* Right panel — Login form */}
      <div className="auth-right">
        <div className="auth-form-container animate-fade-in">
          <div className="auth-form-header">
            <h2>Welcome back</h2>
            <p>Sign in to your institution portal</p>
          </div>

          {/* Demo credentials hint */}
          <button type="button" className="demo-hint" onClick={fillDemo}>
            <span className="material-icons" style={{ fontSize: '16px' }}>bolt</span>
            Use demo credentials: admin@dps.edu / Admin@123
          </button>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="login-email">Email Address</label>
              <div className="input-wrapper">
                <span className="material-icons input-icon">email</span>
                <input
                  id="login-email"
                  type="email"
                  className={`form-control input-with-icon ${error ? 'input-error' : ''}`}
                  placeholder="admin@institution.edu"
                  value={form.email}
                  onChange={(e) => { setForm((f) => ({ ...f, email: e.target.value })); setError(''); }}
                  autoComplete="email"
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label" htmlFor="login-password">Password</label>
                <Link href="/signup" style={{ fontSize: '12px', color: 'var(--color-primary-container)', fontWeight: 500 }}>
                  Forgot password?
                </Link>
              </div>
              <div className="input-wrapper">
                <span className="material-icons input-icon">lock</span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-control input-with-icon input-with-action ${error ? 'input-error' : ''}`}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => { setForm((f) => ({ ...f, password: e.target.value })); setError(''); }}
                  autoComplete="current-password"
                />
                <button type="button" className="input-action" onClick={() => setShowPassword((v) => !v)} tabIndex={-1}>
                  <span className="material-icons" style={{ fontSize: '18px' }}>{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="auth-error animate-fade-in">
                <span className="material-icons" style={{ fontSize: '16px' }}>error_outline</span>
                {error}
              </div>
            )}

            <button
              id="login-submit-btn"
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="material-icons animate-pulse" style={{ fontSize: '18px' }}>autorenew</span>
                  Signing in…
                </>
              ) : (
                <>
                  <span className="material-icons" style={{ fontSize: '18px' }}>login</span>
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <p className="auth-switch">
            Don&apos;t have an account?{' '}
            <Link href="/signup" id="goto-signup-link">Create one for free →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
