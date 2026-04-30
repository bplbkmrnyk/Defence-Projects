'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth';

const roles = ['Institution Admin', 'Teacher / Examiner', 'Department Head', 'Principal'];

const passwordRules = [
  { label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { label: 'One uppercase letter', test: (p: string) => /[A-Z]/.test(p) },
  { label: 'One number', test: (p: string) => /\d/.test(p) },
  { label: 'One special character', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

export default function SignupPage() {
  const { signup } = useAuth();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'Institution Admin',
    agree: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const strength = passwordRules.filter((r) => r.test(form.password)).length;
  const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const strengthColor = ['', '#ba1a1a', '#f59e0b', '#3b82f6', '#1a6b3c'][strength];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password || !form.confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }
    if (strength < 2) {
      setError('Please choose a stronger password.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.agree) {
      setError('Please accept the Terms of Service to continue.');
      return;
    }

    setLoading(true);
    const result = await signup(form.name, form.email, form.password, form.role);
    if (!result.ok) {
      setError(result.error || 'Signup failed.');
      setLoading(false);
    }
  };

  const update = (field: string, value: string | boolean) => {
    setForm((f) => ({ ...f, [field]: value }));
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
            { icon: 'verified', title: 'Instant Setup', desc: 'Get started in under 2 minutes. No credit card required for the free tier.' },
            { icon: 'cloud_upload', title: 'Upload Any Format', desc: 'PDFs, Word docs, images — our AI understands it all.' },
            { icon: 'security', title: 'Secure & Private', desc: 'Your content is encrypted and never used to train AI models.' },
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
          <p>Join 500+ institutions already using EduAssess AI</p>
          <div className="auth-stat-row">
            <div><strong>Free</strong><span>to get started</span></div>
            <div><strong>5 min</strong><span>avg. setup time</span></div>
            <div><strong>24/7</strong><span>support</span></div>
          </div>
        </div>
      </div>

      {/* Right panel — Signup form */}
      <div className="auth-right">
        <div className="auth-form-container auth-form-wide animate-fade-in">
          <div className="auth-form-header">
            <h2>Create your account</h2>
            <p>Set up your institution portal in minutes</p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="grid-2" style={{ gap: '16px' }}>
              {/* Full name */}
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label" htmlFor="signup-name">Full Name <span style={{ color: 'var(--color-error)' }}>*</span></label>
                <div className="input-wrapper">
                  <span className="material-icons input-icon">person</span>
                  <input
                    id="signup-name"
                    type="text"
                    className="form-control input-with-icon"
                    placeholder="Dr. Ravi Sharma"
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    autoFocus
                  />
                </div>
              </div>

              {/* Email */}
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label" htmlFor="signup-email">Email Address <span style={{ color: 'var(--color-error)' }}>*</span></label>
                <div className="input-wrapper">
                  <span className="material-icons input-icon">email</span>
                  <input
                    id="signup-email"
                    type="email"
                    className="form-control input-with-icon"
                    placeholder="you@institution.edu"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Role */}
              <div className="form-group" style={{ gridColumn: '1/-1' }}>
                <label className="form-label" htmlFor="signup-role">Your Role <span style={{ color: 'var(--color-error)' }}>*</span></label>
                <div className="input-wrapper">
                  <span className="material-icons input-icon">badge</span>
                  <select
                    id="signup-role"
                    className="form-control input-with-icon"
                    value={form.role}
                    onChange={(e) => update('role', e.target.value)}
                    style={{ paddingLeft: '44px' }}
                  >
                    {roles.map((r) => <option key={r}>{r}</option>)}
                  </select>
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="signup-password">Password <span style={{ color: 'var(--color-error)' }}>*</span></label>
                <div className="input-wrapper">
                  <span className="material-icons input-icon">lock</span>
                  <input
                    id="signup-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control input-with-icon input-with-action"
                    placeholder="Create a strong password"
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    autoComplete="new-password"
                  />
                  <button type="button" className="input-action" onClick={() => setShowPassword((v) => !v)} tabIndex={-1}>
                    <span className="material-icons" style={{ fontSize: '18px' }}>{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>

                {/* Password strength meter */}
                {form.password && (
                  <div style={{ marginTop: '8px' }}>
                    <div style={{ display: 'flex', gap: '4px', marginBottom: '6px' }}>
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} style={{ flex: 1, height: '4px', borderRadius: '2px', background: i <= strength ? strengthColor : 'var(--color-outline-variant)', transition: 'background 200ms' }} />
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      {passwordRules.map(({ label, test }) => (
                        <span key={label} style={{ fontSize: '11px', color: test(form.password) ? 'var(--color-success)' : 'var(--color-on-surface-variant)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <span className="material-icons" style={{ fontSize: '13px' }}>{test(form.password) ? 'check_circle' : 'radio_button_unchecked'}</span>
                          {label}
                        </span>
                      ))}
                    </div>
                    {strengthLabel && (
                      <p style={{ fontSize: '12px', fontWeight: 600, color: strengthColor, marginTop: '4px' }}>
                        Password strength: {strengthLabel}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="form-group">
                <label className="form-label" htmlFor="signup-confirm">Confirm Password <span style={{ color: 'var(--color-error)' }}>*</span></label>
                <div className="input-wrapper">
                  <span className="material-icons input-icon">lock_reset</span>
                  <input
                    id="signup-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className={`form-control input-with-icon input-with-action ${form.confirmPassword && form.password !== form.confirmPassword ? 'input-error' : ''}`}
                    placeholder="Repeat your password"
                    value={form.confirmPassword}
                    onChange={(e) => update('confirmPassword', e.target.value)}
                    autoComplete="new-password"
                  />
                  <button type="button" className="input-action" onClick={() => setShowConfirm((v) => !v)} tabIndex={-1}>
                    <span className="material-icons" style={{ fontSize: '18px' }}>{showConfirm ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <span style={{ fontSize: '12px', color: 'var(--color-error)', marginTop: '4px', display: 'block' }}>Passwords do not match</span>
                )}
                {form.confirmPassword && form.password === form.confirmPassword && (
                  <span style={{ fontSize: '12px', color: 'var(--color-success)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' } as React.CSSProperties}>
                    <span className="material-icons" style={{ fontSize: '14px' }}>check_circle</span>
                    Passwords match
                  </span>
                )}
              </div>
            </div>

            {/* Terms */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', margin: '16px 0' }}>
              <input
                id="agree-terms"
                type="checkbox"
                checked={form.agree}
                onChange={(e) => update('agree', e.target.checked)}
                style={{ marginTop: '2px', accentColor: 'var(--color-primary-container)', width: '16px', height: '16px', flexShrink: 0, cursor: 'pointer' }}
              />
              <label htmlFor="agree-terms" style={{ fontSize: '13px', color: 'var(--color-on-surface-variant)', cursor: 'pointer', lineHeight: 1.5 }}>
                I agree to the{' '}
                <a href="#" style={{ color: 'var(--color-primary-container)', fontWeight: 500 }}>Terms of Service</a>
                {' '}and{' '}
                <a href="#" style={{ color: 'var(--color-primary-container)', fontWeight: 500 }}>Privacy Policy</a>
              </label>
            </div>

            {error && (
              <div className="auth-error animate-fade-in">
                <span className="material-icons" style={{ fontSize: '16px' }}>error_outline</span>
                {error}
              </div>
            )}

            <button
              id="signup-submit-btn"
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="material-icons animate-pulse" style={{ fontSize: '18px' }}>autorenew</span>
                  Creating account…
                </>
              ) : (
                <>
                  <span className="material-icons" style={{ fontSize: '18px' }}>person_add</span>
                  Create Account
                </>
              )}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link href="/login" id="goto-login-link">Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
