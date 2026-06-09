import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../utils/hooks';
import { register, clearError } from '../../store/slices/authSlice';

const RegisterPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, token } = useAppSelector(s => s.auth);

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { if (token) navigate('/dashboard'); }, [token, navigate]);
  useEffect(() => { return () => { dispatch(clearError()); }; }, [dispatch]);

  const errors = {
    username: submitted && form.username.length < 3 ? 'Min 3 characters' : '',
    email: submitted && !/\S+@\S+\.\S+/.test(form.email) ? 'Valid email required' : '',
    password: submitted && form.password.length < 6 ? 'Min 6 characters' : '',
    confirm: submitted && form.password !== form.confirm ? 'Passwords do not match' : '',
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (Object.values(errors).some(Boolean)) return;
    if (form.username.length >= 3 && form.password.length >= 6 && form.password === form.confirm) {
      dispatch(register({ username: form.username, email: form.email, password: form.password }));
    }
  };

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

        <h2 style={styles.heading}>Create account</h2>
        <p style={styles.subheading}>Join thousands of learners today</p>

        {error && (
          <div className="alert alert-error animate-fade" style={{ marginBottom: 20 }}>
            <span>⚠️</span> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {[
            { key: 'username', label: 'Username', type: 'text', placeholder: 'Choose a username' },
            { key: 'email',    label: 'Email',    type: 'email', placeholder: 'your@email.com' },
            { key: 'password', label: 'Password', type: 'password', placeholder: 'Min 6 characters' },
            { key: 'confirm',  label: 'Confirm Password', type: 'password', placeholder: 'Repeat password' },
          ].map(({ key, label, type, placeholder }, i) => (
            <div className="form-group" style={{ marginTop: i > 0 ? 14 : 0 }} key={key}>
              <label className="form-label">{label}</label>
              <input
                className={`form-input ${errors[key as keyof typeof errors] ? 'error' : ''}`}
                type={type}
                placeholder={placeholder}
                value={form[key as keyof typeof form]}
                onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
              />
              {errors[key as keyof typeof errors] && (
                <span className="form-error">⚡ {errors[key as keyof typeof errors]}</span>
              )}
            </div>
          ))}

          <button
            type="submit"
            className="btn btn-primary btn-full btn-lg"
            style={{ marginTop: 28 }}
            disabled={loading}
          >
            {loading ? <><span className="spinner" />Creating account...</> : 'Create Account →'}
          </button>
        </form>

        <hr className="divider" />

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative', overflow: 'hidden' },
  bgOrbs: { position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 },
  orb: { position: 'absolute', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.12 },
  orb1: { width: 400, height: 400, background: '#6c63ff', top: '-10%', right: '-10%' },
  orb2: { width: 350, height: 350, background: '#4ecdc4', bottom: '-10%', left: '-5%' },
  container: { position: 'relative', zIndex: 1, width: '100%', maxWidth: 420, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '40px 36px', boxShadow: 'var(--shadow-card)' },
  logoArea: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 },
  logoIcon: { fontSize: '1.6rem' },
  logoText: { fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' },
  heading: { fontSize: '1.6rem', fontWeight: 700, marginBottom: 6 },
  subheading: { color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column' },
  footer: { textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-secondary)' },
  link: { color: 'var(--accent-primary)', textDecoration: 'none', fontWeight: 600 },
};

export default RegisterPage;
