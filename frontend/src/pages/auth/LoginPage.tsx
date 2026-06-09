import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../utils/hooks';
import { login, clearError } from '../../store/slices/authSlice';

const LoginPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, token } = useAppSelector(s => s.auth);

  const [form, setForm] = useState({ username: '', password: '' });
  const [touched, setTouched] = useState({ username: false, password: false });

  useEffect(() => { if (token) navigate('/dashboard'); }, [token, navigate]);
  useEffect(() => { return () => { dispatch(clearError()); }; }, [dispatch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ username: true, password: true });
    if (form.username && form.password) dispatch(login(form));
  };

  const fieldError = (field: keyof typeof form) =>
    touched[field] && !form[field] ? `${field.charAt(0).toUpperCase() + field.slice(1)} is required` : '';

  return (
    <div style={styles.page}>
      <div style={styles.bgOrbs}>
        <div style={{ ...styles.orb, ...styles.orb1 }} />
        <div style={{ ...styles.orb, ...styles.orb2 }} />
      </div>

      <div style={styles.container} className="animate-scale">
        <div style={styles.logoArea}>
          <div style={styles.logoIcon}>⚡</div>
          <h1 style={styles.logoText}>Quiz<span className="gradient-text">Sphere</span></h1>
        </div>

        <h2 style={styles.heading}>Welcome back</h2>
        <p style={styles.subheading}>Sign in to continue your learning journey</p>

        {error && (
          <div className="alert alert-error animate-fade" style={{ marginBottom: 20 }}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className={`form-input ${fieldError('username') ? 'error' : ''}`}
              type="text"
              placeholder="Enter your username"
              value={form.username}
              onChange={e => setForm(p => ({ ...p, username: e.target.value }))}
              onBlur={() => setTouched(p => ({ ...p, username: true }))}
              autoFocus
            />
            {fieldError('username') && <span className="form-error">⚡ {fieldError('username')}</span>}
          </div>

          <div className="form-group" style={{ marginTop: 16 }}>
            <label className="form-label">Password</label>
            <input
              className={`form-input ${fieldError('password') ? 'error' : ''}`}
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              onBlur={() => setTouched(p => ({ ...p, password: true }))}
            />
            {fieldError('password') && <span className="form-error">⚡ {fieldError('password')}</span>}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: 28 }}
            disabled={loading}
          >
            {loading ? <><span className="spinner" />Signing in...</> : 'Sign In →'}
          </button>
        </form>

        <hr className="divider" />

        <p style={styles.footer}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.link}>Create one free</Link>
        </p>

        <p style={{ ...styles.footer, marginTop: 8, fontSize: '0.78rem', opacity: 0.5 }}>
          Demo — admin / admin123
        </p>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    position: 'relative',
    overflow: 'hidden',
  },
  bgOrbs: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 },
  orb: {
    position: 'absolute',
    borderRadius: '50%',
    filter: 'blur(80px)',
    opacity: 0.12,
  },
  orb1: { width: 400, height: 400, background: '#6c63ff', top: '-10%', left: '-10%' },
  orb2: { width: 350, height: 350, background: '#4ecdc4', bottom: '-10%', right: '-5%' },
  container: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: 420,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-xl)',
    padding: '40px 36px',
    boxShadow: 'var(--shadow-card)',
  },
  logoArea: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoIcon: { fontSize: '1.6rem' },
  logoText: { fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' },
  heading: { fontSize: '1.6rem', fontWeight: 700, marginBottom: 6 },
  subheading: { color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column' },
  footer: { textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' },
  link: { color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 },
};

export default LoginPage;
