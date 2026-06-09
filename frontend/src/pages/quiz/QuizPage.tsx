import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../utils/hooks';
import { fetchQuizDetail, submitQuiz, clearResult } from '../../store/slices/quizSlice';
import { AnswerRequest } from '../../types';
import Navbar from '../../components/layout/Navbar';

type Phase = 'loading' | 'preview' | 'playing' | 'submitting';

const QuizPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { currentQuiz, loading } = useAppSelector(s => s.quiz);

  const [phase, setPhase] = useState<Phase>('loading');
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    dispatch(clearResult());
    dispatch(fetchQuizDetail(Number(id)));
  }, [dispatch, id]);

  useEffect(() => {
    if (currentQuiz && phase === 'loading') {
      setTimeLeft(currentQuiz.timeLimitSeconds);
      setPhase('preview');
    }
  }, [currentQuiz, phase]);

  // Timer countdown
  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

  const handleOptionSelect = (optionId: number) => {
    if (answered) return;
    setSelected(optionId);
    setAnswered(true);
    setAnswers(prev => ({ ...prev, [currentQuiz!.questions[current].id]: optionId }));
  };

  const handleNext = () => {
    if (current < currentQuiz!.questions.length - 1) {
      setCurrent(p => p + 1);
      const nextQ = currentQuiz!.questions[current + 1];
      setSelected(answers[nextQ.id] ?? null);
      setAnswered(answers[nextQ.id] !== undefined);
    }
  };

  const handlePrev = () => {
    if (current > 0) {
      setCurrent(p => p - 1);
      const prevQ = currentQuiz!.questions[current - 1];
      setSelected(answers[prevQ.id] ?? null);
      setAnswered(answers[prevQ.id] !== undefined);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!currentQuiz) return;
    setPhase('submitting');
    const payload: AnswerRequest[] = currentQuiz.questions.map(q => ({
      questionId: q.id,
      selectedOptionId: answers[q.id] ?? null,
    }));
    await dispatch(submitQuiz({ quizId: currentQuiz.id, answers: payload }));
    navigate(`/result/${id}`);
  }, [currentQuiz, answers, dispatch, navigate, id]);

  const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const timerPct = currentQuiz ? (timeLeft / currentQuiz.timeLimitSeconds) * 100 : 100;
  const timerColor = timeLeft > 60 ? 'var(--accent-secondary)' : timeLeft > 20 ? 'var(--accent-warning)' : 'var(--accent-danger)';
  const answeredCount = Object.keys(answers).length;

  // ── LOADING ──
  if (phase === 'loading' || loading) {
    return (
      <div style={styles.page}><Navbar />
        <div style={styles.center}>
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3 }} />
          <p style={{ marginTop: 16, color: 'var(--text-secondary)' }}>Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!currentQuiz) return null;

  // ── PREVIEW ──
  if (phase === 'preview') {
    return (
      <div style={styles.page}><Navbar />
        <div style={styles.center}>
          <div style={styles.previewCard} className="card animate-scale">
            <div style={styles.previewIcon}>📋</div>
            <h1 style={styles.previewTitle}>{currentQuiz.title}</h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 28, lineHeight: 1.6 }}>{currentQuiz.description}</p>
            <div style={styles.previewMeta}>
              {[
                { icon: '❓', label: `${currentQuiz.questions.length} Questions` },
                { icon: '⏱', label: `${Math.floor(currentQuiz.timeLimitSeconds / 60)} min time limit` },
                { icon: '🎯', label: `${currentQuiz.categoryName}` },
              ].map(({ icon, label }) => (
                <div key={label} style={styles.metaItem}>
                  <span style={{ fontSize: '1.3rem' }}>{icon}</span>
                  <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{label}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
              <button className="btn btn-ghost" onClick={() => navigate('/quizzes')}>← Back</button>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => setPhase('playing')}>
                Start Quiz ⚡
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── SUBMITTING ──
  if (phase === 'submitting') {
    return (
      <div style={styles.page}><Navbar />
        <div style={styles.center}>
          <div style={styles.previewCard} className="card animate-scale">
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>⚡</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Calculating your score...</h2>
            <div className="spinner" style={{ width: 32, height: 32, borderWidth: 3, margin: '24px auto 0' }} />
          </div>
        </div>
      </div>
    );
  }

  // ── PLAYING ──
  const question = currentQuiz.questions[current];
  const totalQ = currentQuiz.questions.length;

  return (
    <div style={styles.page}>
      <Navbar />
      <main style={styles.main}>

        {/* Top bar */}
        <div style={styles.topBar} className="animate-fade">
          <div style={styles.progressInfo}>
            <span style={{ fontWeight: 600 }}>{currentQuiz.title}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {answeredCount} / {totalQ} answered
            </span>
          </div>
          <div
            style={{
              ...styles.timer,
              color: timerColor,
              borderColor: timerColor,
              animation: timeLeft <= 10 ? 'timerPulse 0.8s ease infinite' : 'none',
            }}
          >
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Overall progress */}
        <div className="progress-bar-track" style={{ marginBottom: 28 }}>
          <div
            className="progress-bar-fill"
            style={{ width: `${(answeredCount / totalQ) * 100}%` }}
          />
        </div>

        {/* Timer bar */}
        <div className="progress-bar-track" style={{ marginBottom: 36, height: 4 }}>
          <div style={{
            height: '100%',
            borderRadius: 3,
            background: timerColor,
            width: `${timerPct}%`,
            transition: 'width 1s linear, background 0.5s ease',
          }} />
        </div>

        <div style={styles.quizLayout}>
          {/* Question panel */}
          <div style={styles.questionPanel} className="animate-fade" key={current}>
            <div style={styles.questionNum}>
              Question {current + 1} <span style={{ color: 'var(--text-muted)' }}>/ {totalQ}</span>
            </div>
            <h2 style={styles.questionText}>{question.text}</h2>

            <div style={styles.options}>
              {question.options.map((opt, idx) => {
                const isSelected = selected === opt.id;
                return (
                  <button
                    key={opt.id}
                    style={{
                      ...styles.option,
                      ...(isSelected ? styles.optionSelected : {}),
                    }}
                    onClick={() => handleOptionSelect(opt.id)}
                    disabled={answered && !isSelected}
                  >
                    <span style={{
                      ...styles.optionLetter,
                      ...(isSelected ? styles.optionLetterSelected : {}),
                    }}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span style={styles.optionText}>{opt.text}</span>
                    {isSelected && <span style={{ marginLeft: 'auto', fontSize: '1.1rem' }}>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side panel */}
          <div style={styles.sidePanel}>
            <div className="card" style={{ padding: 20 }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 14, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Question Map
              </p>
              <div style={styles.questionMap}>
                {currentQuiz.questions.map((q, i) => (
                  <button
                    key={q.id}
                    style={{
                      ...styles.mapDot,
                      ...(i === current ? styles.mapDotActive : {}),
                      ...(answers[q.id] !== undefined && i !== current ? styles.mapDotAnswered : {}),
                    }}
                    onClick={() => {
                      setCurrent(i);
                      setSelected(answers[currentQuiz.questions[i].id] ?? null);
                      setAnswered(answers[currentQuiz.questions[i].id] !== undefined);
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <div style={styles.mapLegend}>
                <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: 'var(--accent-primary)' }} /> Current</span>
                <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: 'var(--accent-success)' }} /> Answered</span>
                <span style={styles.legendItem}><span style={{ ...styles.legendDot, background: 'var(--border)' }} /> Skipped</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div style={styles.nav}>
          <button className="btn btn-ghost" onClick={handlePrev} disabled={current === 0}>← Previous</button>
          <div style={{ display: 'flex', gap: 10 }}>
            {current < totalQ - 1 ? (
              <button className="btn btn-secondary" onClick={handleNext}>Next →</button>
            ) : (
              <button className="btn btn-primary" onClick={handleSubmit}>
                Submit Quiz ✓
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', background: 'var(--bg-primary)' },
  center: { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 64px)', padding: 24 },
  main: { maxWidth: 1000, margin: '0 auto', padding: '32px 24px 80px' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  progressInfo: { display: 'flex', flexDirection: 'column', gap: 3 },
  timer: { fontSize: '1.5rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', padding: '6px 18px', border: '2px solid', borderRadius: 12, minWidth: 90, textAlign: 'center', transition: 'color 0.5s, border-color 0.5s' },
  quizLayout: { display: 'grid', gridTemplateColumns: '1fr 240px', gap: 24 },
  questionPanel: {},
  questionNum: { fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-primary)', letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 12 },
  questionText: { fontSize: '1.25rem', fontWeight: 700, lineHeight: 1.5, marginBottom: 28 },
  options: { display: 'flex', flexDirection: 'column', gap: 12 },
  option: {
    display: 'flex', alignItems: 'center', gap: 14,
    padding: '16px 20px', borderRadius: 'var(--radius-md)',
    background: 'var(--bg-card)', border: '1.5px solid var(--border)',
    cursor: 'pointer', transition: 'all 0.2s ease', textAlign: 'left',
    color: 'var(--text-primary)', fontFamily: 'Inter, sans-serif', fontSize: '0.95rem',
    width: '100%',
  },
  optionSelected: {
    background: 'rgba(108, 99, 255, 0.12)',
    borderColor: 'var(--accent-primary)',
    boxShadow: '0 0 0 3px rgba(108, 99, 255, 0.15)',
  },
  optionLetter: {
    width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0,
    background: 'var(--bg-input)', color: 'var(--text-secondary)', border: '1px solid var(--border)',
  },
  optionLetterSelected: { background: 'var(--accent-primary)', color: 'white', border: 'none' },
  optionText: { flex: 1 },
  sidePanel: {},
  questionMap: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6, marginBottom: 16 },
  mapDot: {
    width: '100%', aspectRatio: '1', borderRadius: 6, border: '1px solid var(--border)',
    background: 'var(--bg-input)', color: 'var(--text-muted)', fontSize: '0.75rem',
    fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s ease', fontFamily: 'Inter, sans-serif',
  },
  mapDotActive: { background: 'var(--accent-primary)', borderColor: 'var(--accent-primary)', color: 'white' },
  mapDotAnswered: { background: 'rgba(107,203,119,0.2)', borderColor: 'var(--accent-success)', color: 'var(--accent-success)' },
  mapLegend: { display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 },
  legendItem: { display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-muted)' },
  legendDot: { width: 10, height: 10, borderRadius: 3, display: 'inline-block', flexShrink: 0 },
  nav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, paddingTop: 24, borderTop: '1px solid var(--border)' },
  previewCard: { maxWidth: 480, width: '100%', textAlign: 'center', padding: '48px 40px' },
  previewIcon: { fontSize: '3rem', marginBottom: 16 },
  previewTitle: { fontSize: '1.8rem', fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' },
  previewMeta: { display: 'flex', flexDirection: 'column', gap: 12, background: 'var(--bg-input)', borderRadius: 12, padding: '20px 24px' },
  metaItem: { display: 'flex', alignItems: 'center', gap: 12 },
};

export default QuizPage;
