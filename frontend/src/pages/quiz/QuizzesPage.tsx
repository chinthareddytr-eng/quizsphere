import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../utils/hooks';
import { fetchQuizzes, fetchCategories } from '../../store/slices/quizSlice';
import Navbar from '../../components/layout/Navbar';

const QuizzesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { quizzes, categories, loading } = useAppSelector(s => s.quiz);
  const [activeCategory, setActiveCategory] = useState<number | undefined>(
    searchParams.get('category') ? Number(searchParams.get('category')) : undefined
  );
  const [search, setSearch] = useState('');

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);
  useEffect(() => { dispatch(fetchQuizzes(activeCategory)); }, [dispatch, activeCategory]);

  const filtered = quizzes.filter(q =>
    q.title.toLowerCase().includes(search.toLowerCase()) ||
    q.description?.toLowerCase().includes(search.toLowerCase())
  );

  const catIcons: Record<string, string> = { Java: '☕', 'Web Development': '🌐', 'Cloud & DevOps': '☁️' };

  return (
    <div style={styles.page}>
      <Navbar />
      <main style={styles.main}>
        <div className="animate-fade">
          <h1 style={styles.title}>All Quizzes</h1>
          <p style={styles.sub}>Choose a quiz and test your knowledge with a countdown timer</p>
        </div>

        {/* Search + filters */}
        <div style={styles.controls} className="animate-fade">
          <input
            className="form-input"
            style={{ maxWidth: 320 }}
            placeholder="🔍  Search quizzes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div style={styles.filters}>
            <button
              className={`btn ${activeCategory === undefined ? 'btn-primary' : 'btn-ghost'} btn-sm`}
              onClick={() => setActiveCategory(undefined)}
            >
              All
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`btn ${activeCategory === cat.id ? 'btn-primary' : 'btn-ghost'} btn-sm`}
                onClick={() => setActiveCategory(activeCategory === cat.id ? undefined : cat.id)}
              >
                {catIcons[cat.name] || '📖'} {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div style={styles.grid}>
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 200, borderRadius: 16 }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: '3rem' }}>🔍</div>
            <p style={{ color: 'var(--text-secondary)', marginTop: 12 }}>No quizzes found</p>
          </div>
        ) : (
          <div style={styles.grid}>
            {filtered.map((quiz, i) => (
              <div
                key={quiz.id}
                className="card card-hover animate-fade"
                style={{ ...styles.quizCard, animationDelay: `${i * 0.06}s`, cursor: 'pointer' }}
                onClick={() => navigate(`/quiz/${quiz.id}`)}
              >
                <div style={styles.cardTop}>
                  <span className="badge badge-purple">{quiz.categoryName}</span>
                  <span style={styles.timeTag}>⏱ {Math.floor(quiz.timeLimitSeconds / 60)}m {quiz.timeLimitSeconds % 60 > 0 ? `${quiz.timeLimitSeconds % 60}s` : ''}</span>
                </div>
                <h3 style={styles.quizTitle}>{quiz.title}</h3>
                <p style={styles.quizDesc}>{quiz.description}</p>
                <div style={styles.cardFooter}>
                  <span style={styles.questionCount}>❓ {quiz.questionCount} questions</span>
                  <span style={styles.startBtn}>Start →</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'var(--bg-primary)' },
  main: { maxWidth: 1100, margin: '0 auto', padding: '40px 24px 80px' },
  title: { fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em' },
  sub: { color: 'var(--text-secondary)', marginTop: 8, marginBottom: 32 },
  controls: { display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 32 },
  filters: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  empty: { textAlign: 'center', padding: '80px 0' },
  quizCard: { display: 'flex', flexDirection: 'column', gap: 14 },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  timeTag: { fontSize: '0.75rem', color: 'var(--text-muted)', background: 'var(--bg-input)', padding: '3px 8px', borderRadius: 6 },
  quizTitle: { fontSize: '1.05rem', fontWeight: 700, lineHeight: 1.3 },
  quizDesc: { fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.6, flex: 1 },
  cardFooter: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4, paddingTop: 14, borderTop: '1px solid var(--border)' },
  questionCount: { fontSize: '0.8rem', color: 'var(--text-muted)' },
  startBtn: { fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-primary)' },
};

export default QuizzesPage;
