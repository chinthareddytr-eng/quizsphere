import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../utils/hooks';
import { logout } from '../../store/slices/authSlice';

const Navbar: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { username, role } = useAppSelector(s => s.auth);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/quizzes', label: 'Quizzes', icon: '📚' },
  ];

  return (
    <nav style={styles.nav}>
      <div style={styles.inner}>
        <Link to="/dashboard" style={styles.logo}>
          <span style={styles.logoIcon}>⚡</span>
          <span style={styles.logoText}>Quiz<span className="gradient-text">Sphere</span></span>
        </Link>

        <div style={styles.links}>
          {navLinks.map(({ to, label, icon }) => (
            <Link
              key={to}
              to={to}
              style={{
                ...styles.link,
                ...(location.pathname === to ? styles.linkActive : {}),
              }}
            >
              <span>{icon}</span> {label}
            </Link>
          ))}
        </div>

        <div style={styles.right}>
          <div style={styles.userChip} onClick={() => setMenuOpen(!menuOpen)}>
            <div style={styles.avatar}>{username?.[0]?.toUpperCase()}</div>
            <div>
              <div style={{ fontSize: '0.875rem', fontWeight: 600 }}>{username}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                {role === 'ADMIN' ? '👑 Admin' : '🎓 Learner'}
              </div>
            </div>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>▼</span>
          </div>

          {menuOpen && (
            <div style={styles.dropdown} className="animate-fade">
              <div style={styles.dropdownItem} onClick={handleLogout}>
                <span>🚪</span> Sign out
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles: Record<string, React.CSSProperties> = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    background: 'rgba(15, 15, 26, 0.85)',
    backdropFilter: 'blur(12px)',
    borderBottom: '1px solid var(--border)',
  },
  inner: {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '0 24px',
    height: 64,
    display: 'flex',
    alignItems: 'center',
    gap: 32,
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    textDecoration: 'none',
    color: 'var(--text-primary)',
  },
  logoIcon: { fontSize: '1.3rem' },
  logoText: { fontSize: '1.2rem', fontWeight: 800, letterSpacing: '-0.02em' },
  links: { display: 'flex', gap: 4, flex: 1 },
  link: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    padding: '6px 14px',
    borderRadius: 'var(--radius-md)',
    textDecoration: 'none',
    color: 'var(--text-secondary)',
    fontSize: '0.875rem',
    fontWeight: 500,
    transition: 'var(--transition)',
  },
  linkActive: {
    background: 'rgba(108, 99, 255, 0.15)',
    color: 'var(--accent-primary)',
  },
  right: { position: 'relative', marginLeft: 'auto' },
  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '6px 12px',
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    border: '1px solid var(--border)',
    background: 'var(--bg-card)',
    transition: 'var(--transition)',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, var(--accent-primary), #8b5cf6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.875rem',
    fontWeight: 700,
    color: 'white',
    flexShrink: 0,
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '6px',
    minWidth: 160,
    boxShadow: 'var(--shadow-card)',
    zIndex: 200,
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '10px 14px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: '0.875rem',
    color: 'var(--accent-danger)',
    transition: 'var(--transition)',
  },
};

export default Navbar;
