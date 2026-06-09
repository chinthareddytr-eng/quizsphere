import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../utils/hooks';
import { fetchQuizzes, fetchCategories } from '../../store/slices/quizSlice';
import Navbar from '../../components/layout/Navbar';

const Dashboard: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { username } = useAppSelector(s => s.auth);
  const { quizzes, categories, loading } = useAppSelector(s => s.quiz);

  useEffect(() => {
    dispatch(fetchQuizzes(undefined));
    dispatch(fetchCategories());
  }, [dispatch]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div style={styles.page}>
      <Navbar />
      <main style={styles.main}>

        {/* Hero greeting */}
        <div style={styles.hero} className="animate-fade">
          <div style={styles.heroLeft}>
            <p style={styles.greeting}>{greeting()}, <span className="gradient-text">{username}</span> 👋</p>
            <h1 style={styles.heroTitle}>Ready to test your knowledge?</h1>
            <p style={styles.heroSub}>Pick a category below and challenge yourself with a timed quiz.</p>
            <button className="btn btn-primary btn-lg" style={{ marginTop: 24 }} onClick={() => navigate('/quizzes')}>
              Browse Quizzes →
            </button>
          </div>
          <div style={styles.heroStats}>
            {[
              { label: 'Quizzes Available', value: quizzes.length, icon: '📚' },
              { label: 'Categories', value: categories.length, icon: '🗂️' },
              { label: 'Avg. Questions', value: quizzes.length > 0 ? Math.round(quizzes.reduce((a, q) => a + q.questionCount, 0) / quizzes.length) : 0, icon: '❓' },
            ].map(({ label, value, icon }) => (
              <div key={label} style={styles.statCard} className="card">
                <div style={styles.statIcon}>{icon}</div>
                <div style={styles.statValue}>{loading ? '—' : value}</div>
                <div style={styles.statLabel}>{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <section style={{ marginTop: 48 }}>
          <h2 style={styles.sectionTitle}>Browse by Category</h2>
          <div style={styles.categoryGrid}>
            {loading
              ? Array(3).fill(0).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 100, borderRadius: 16 }} />
                ))
              : categories.map((cat, i) => (
                  <div
                      key={cat.id}
                      className="card card-hover animate-fade"
                      style={{ ...styles.categoryCard, animationDelay: `${i * 0.08}s` }}
                      onClick={() => navigate(`/quizzes?category=${cat.id}`)}
                    >
                    <div style={styles.catIcon}>{['☕', '🌐', '☁️'][i] || '📖'}</div>
                    <div style={styles.catName}>{cat.name}</div>
                    <div style={styles.catDesc}>{cat.description}</div>
                    <div style={styles.catCount}>
                      {quizzes.filter(q => q.categoryName === cat.name).length} quiz
                      {quizzes.filter(q => q.categoryName === cat.name).length !== 1 ? 'zes' : ''}
                    </div>
                  </div>
                ))
            }
          </div>
        </section>

        {/* Recent quizzes */}
        <section style={{ marginTop: 48 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h2 style={styles.sectionTitle}>All Quizzes</h2>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/quizzes')}>View all</button>
          </div>
          <div style={styles.quizGrid}>
            {loading
              ? Array(3).fill(0).map((_, i) => (
                  <div key={i} className="skeleton" style={{ height: 160, borderRadius: 16 }} />
                ))
              : quizzes.slice(0, 3).map((quiz, i) => (
                  <div
                    key={quiz.id}
                    style={{ ...styles.quizCard, animationDelay: `${i * 0.1}s` }}
                    onClick={() => navigate(`/quiz/${quiz.id}`)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="badge badge-purple">{quiz.categoryName}</span>
                      <span style={styles.timeChip}>⏱ {Math.floor(quiz.timeLimitSeconds / 60)}m</span>
                    </div>
                    <h3 style={styles.quizTitle}>{quiz.title}</h3>
                    <p style={styles.quizDesc}>{quiz.description}</p>
                    <div style={styles.quizMeta}>
                      <span>❓ {quiz.questionCount} questions</span>
                      <span className="btn btn-primary btn-sm">Start Quiz</span>
                    </div>
                  </div>
                ))
            }
          </div>
        </section>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'var(--bg-primary)' },
  main: { maxWidth: 1100, margin: '0 auto', padding: '40px 24px 80px' },
  hero: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' },
  heroLeft: {},
  greeting: { fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: 8 },
  heroTitle: { fontSize: '2.2rem', fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.02em' },
  heroSub: { color: 'var(--text-secondary)', marginTop: 12, fontSize: '1rem', lineHeight: 1.6 },
  heroStats: { display: 'flex', flexDirection: 'column', gap: 14 },
  statCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '18px 24px' },
  statIcon: { fontSize: '1.5rem', width: 40, textAlign: 'center' },
  statValue: { fontSize: '1.6rem', fontWeight: 800, lineHeight: 1, color: 'var(--accent-primary)' },
  statLabel: { fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 },
  sectionTitle: { fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 },
  categoryGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 },
  categoryCard: { cursor: 'pointer', padding: 24 },
  catIcon: { fontSize: '2rem', marginBottom: 12 },
  catName: { fontWeight: 700, fontSize: '1rem', marginBottom: 6 },
  catDesc: { fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 12, lineHeight: 1.5 },
  catCount: { fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600 },
  quizGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 },
  quizCard: { cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 12 },
  timeChip: { fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '3px 8px', borderRadius: 6 },
  quizTitle: { fontSize: '1rem', fontWeight: 700, lineHeight: 1.3 },
  quizDesc: { fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5, flex: 1 },
  quizMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 },
};

export default Dashboard;
