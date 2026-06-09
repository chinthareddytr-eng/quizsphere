import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../../utils/hooks';
import Navbar from '../../components/layout/Navbar';

const ResultPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { result, currentQuiz } = useAppSelector(s => s.quiz);

  useEffect(() => {
    if (!result) navigate(`/quiz/${id}`);
  }, [result, navigate, id]);

  if (!result) return null;

  const pct = result.percentage;
  const grade = pct >= 80 ? { label: 'Excellent!', color: 'var(--accent-success)', icon: '🏆' }
              : pct >= 60 ? { label: 'Good job!', color: 'var(--accent-secondary)', icon: '🎯' }
              : pct >= 40 ? { label: 'Keep going!', color: 'var(--accent-warning)', icon: '💪' }
              : { label: 'Keep practicing!', color: 'var(--accent-danger)', icon: '📖' };

  // SVG ring for score
  const r = 54;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div style={styles.page}>
      <Navbar />
      <main style={styles.main}>

        {/* Score card */}
        <div style={styles.scoreSection} className="animate-scale">
          <div className="card" style={styles.scoreCard}>
            <div style={styles.ringWrapper}>
              <svg width="140" height="140" viewBox="0 0 140 140">
                <circle cx="70" cy="70" r={r} fill="none" stroke="var(--border)" strokeWidth="10" />
                <circle
                  cx="70" cy="70" r={r}
                  fill="none"
                  stroke={grade.color}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${dash} ${circ - dash}`}
                  strokeDashoffset={circ / 4}
                  style={{ transition: 'stroke-dasharray 1s ease', filter: `drop-shadow(0 0 8px ${grade.color}66)` }}
                />
              </svg>
              <div style={styles.ringCenter}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: grade.color }}>{pct}%</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>score</div>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: 6 }}>{grade.icon}</div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: grade.color }}>{grade.label}</h2>
              {currentQuiz && <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>{currentQuiz.title}</p>}
            </div>

            <div style={styles.scoreStats}>
              {[
                { label: 'Correct', value: result.score, color: 'var(--accent-success)' },
                { label: 'Wrong', value: result.totalQuestions - result.score, color: 'var(--accent-danger)' },
                { label: 'Total', value: result.totalQuestions, color: 'var(--accent-primary)' },
              ].map(({ label, value, color }) => (
                <div key={label} style={styles.statBox}>
                  <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{value}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => navigate('/quizzes')}>
                All Quizzes
              </button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => navigate(`/quiz/${id}`)}>
                Retry Quiz ↺
              </button>
            </div>
          </div>
        </div>

        {/* Answer review */}
        <section style={{ marginTop: 48 }}>
          <h2 style={styles.sectionTitle}>Answer Review</h2>
          <div style={styles.answerList}>
            {result.answerResults.map((r, i) => (
              <div
                key={r.questionId}
                className="card animate-fade"
                style={{ ...styles.answerCard, animationDelay: `${i * 0.05}s` }}
              >
                <div style={styles.answerHeader}>
                  <span style={styles.answerNum}>Q{i + 1}</span>
                  <span style={{
                    ...styles.answerBadge,
                    background: r.isCorrect ? 'rgba(107,203,119,0.1)' : 'rgba(255,107,107,0.1)',
                    color: r.isCorrect ? 'var(--accent-success)' : 'var(--accent-danger)',
                    border: `1px solid ${r.isCorrect ? 'rgba(107,203,119,0.3)' : 'rgba(255,107,107,0.3)'}`,
                  }}>
                    {r.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                  </span>
                </div>
                <p style={styles.answerQuestion}>{r.questionText}</p>
                {!r.isCorrect && r.selectedOptionId && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--accent-danger)', marginTop: 6 }}>
                    Your answer was incorrect
                  </p>
                )}
                {!r.selectedOptionId && (
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    Not answered
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'var(--bg-primary)' },
  main: { maxWidth: 900, margin: '0 auto', padding: '40px 24px 80px' },
  scoreSection: { display: 'flex', justifyContent: 'center' },
  scoreCard: { maxWidth: 440, width: '100%', display: 'flex', flexDirection: 'column', gap: 24, alignItems: 'center', padding: '40px 36px' },
  ringWrapper: { position: 'relative', width: 140, height: 140 },
  ringCenter: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },
  scoreStats: { display: 'flex', gap: 0, width: '100%', borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' },
  statBox: { flex: 1, textAlign: 'center', padding: '16px 8px', borderRight: '1px solid var(--border)' },
  sectionTitle: { fontSize: '1.2rem', fontWeight: 700, marginBottom: 20 },
  answerList: { display: 'flex', flexDirection: 'column', gap: 12 },
  answerCard: { padding: '18px 22px' },
  answerHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  answerNum: { fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em', textTransform: 'uppercase' },
  answerBadge: { padding: '3px 10px', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600 },
  answerQuestion: { fontSize: '0.95rem', lineHeight: 1.5, fontWeight: 500 },
};

export default ResultPage;
