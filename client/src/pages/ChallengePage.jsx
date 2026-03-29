import { useState, useEffect, useRef, useCallback } from 'react';
import { getRandomChallenge, solveChallengeQuestion } from '../utils/api';
import useAuthStore from '../stores/authStore';

const TWENTY_FIVE_MIN = 25 * 60; // seconds

export default function ChallengePage() {
  const [question, setQuestion] = useState(null);
  const [startedAt, setStartedAt] = useState(null);
  const [timeLeft, setTimeLeft] = useState(TWENTY_FIVE_MIN);
  const [loading, setLoading] = useState(false);
  const [solving, setSolving] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [allSolved, setAllSolved] = useState(false);
  const timerRef = useRef(null);
  const { user, updatePoints } = useAuthStore();

  // Countdown timer
  useEffect(() => {
    if (!startedAt || result) return;
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000);
      const remaining = Math.max(0, TWENTY_FIVE_MIN - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) clearInterval(timerRef.current);
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [startedAt, result]);

  const rollChallenge = useCallback(async () => {
    setLoading(true); setError(''); setResult(null); setQuestion(null); setAllSolved(false);
    try {
      const { data } = await getRandomChallenge();
      if (data.allSolved) { setAllSolved(true); return; }
      setQuestion(data.question);
      const now = new Date().toISOString();
      setStartedAt(now);
      setTimeLeft(TWENTY_FIVE_MIN);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to get challenge.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSolve = async () => {
    if (!question || !startedAt) return;
    setSolving(true); setError('');
    try {
      const { data } = await solveChallengeQuestion({ questionId: question.id, startedAt });
      setResult(data);
      if (!data.alreadySolved) {
        updatePoints((user?.points ?? 0) + data.pointsEarned);
      }
      clearInterval(timerRef.current);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit.');
    } finally {
      setSolving(false);
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = ((TWENTY_FIVE_MIN - timeLeft) / TWENTY_FIVE_MIN) * 100;
  const timerColor = timeLeft > 600 ? 'var(--diff-easy)' : timeLeft > 180 ? 'var(--diff-medium)' : 'var(--diff-hard)';

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Random DSA Challenge</h1>
        <p className="page-subtitle">Roll a random question, solve it in 25 minutes, earn 30 bonus points! 🎲</p>
      </div>

      <div style={{ maxWidth: 700, margin: '0 auto' }}>
        {!question && !allSolved && (
          <div className="challenge-idle">
            <div className="challenge-dice">🎲</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8 }}>Ready for a Challenge?</h2>
            <p className="text-secondary" style={{ marginBottom: 24 }}>A random unsolved DSA question will be picked for you. Solve it within 25 minutes to earn 30 bonus points!</p>
            <button id="roll-challenge-btn" className="btn btn-primary btn-lg" onClick={rollChallenge} disabled={loading}>
              {loading ? <><span className="spinner" /> Rolling...</> : '🎲 Roll Challenge'}
            </button>
          </div>
        )}

        {allSolved && (
          <div className="challenge-idle">
            <div className="challenge-dice">🏆</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 8, color: 'var(--accent-primary)' }}>All Questions Solved!</h2>
            <p className="text-secondary">You've completed every question in the tracker. Incredible work!</p>
          </div>
        )}

        {question && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Timer */}
            <div className="challenge-timer-card">
              <div className="challenge-timer-ring" style={{ '--timer-color': timerColor, '--timer-progress': `${progress}%` }}>
                <span className="challenge-timer-text" style={{ color: timerColor }}>
                  {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                </span>
              </div>
              <div style={{ flex: 1 }}>
                <div className="text-sm text-secondary" style={{ marginBottom: 4 }}>Time Remaining</div>
                <div className="challenge-timer-bar">
                  <div className="challenge-timer-bar-fill" style={{ width: `${100 - progress}%`, background: timerColor }} />
                </div>
                {timeLeft === 0 && !result && (
                  <p style={{ color: 'var(--diff-hard)', fontWeight: 600, marginTop: 8, fontSize: '0.85rem' }}>⏰ Time's up! You can still solve, but no bonus.</p>
                )}
              </div>
            </div>

            {/* Question Card */}
            <div className="card" style={{ borderLeft: `4px solid ${question.difficulty === 'Easy' ? 'var(--diff-easy)' : question.difficulty === 'Medium' ? 'var(--diff-medium)' : 'var(--diff-hard)'}` }}>
              <div className="flex items-center gap-4" style={{ marginBottom: 12 }}>
                <span className={`difficulty-badge ${question.difficulty}`}>{question.difficulty}</span>
                <span className="tag">{question.topic}</span>
                <span className="tag">+{question.points}pt base</span>
                <span className="tag" style={{ background: 'rgba(110,231,183,0.1)', color: 'var(--accent-primary)' }}>+30 bonus</span>
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>{question.title}</h3>
              <a
                href={question.leetcodeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ display: 'inline-flex', marginTop: 4 }}
              >
                🔗 Open on LeetCode
              </a>
            </div>

            {/* Actions */}
            {!result ? (
              <div className="flex gap-4">
                <button id="solve-challenge-btn" className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={handleSolve} disabled={solving}>
                  {solving ? <><span className="spinner" /> Submitting...</> : '✅ I Solved It!'}
                </button>
                <button className="btn btn-ghost btn-lg" onClick={rollChallenge} disabled={loading}>🔄 Skip</button>
              </div>
            ) : (
              <div className="challenge-result-card" style={{ borderColor: result.withinTime ? 'var(--diff-easy)' : 'var(--diff-hard)' }}>
                <div className="challenge-result-icon">{result.withinTime ? '🎉' : '⏰'}</div>
                <h3 style={{ fontWeight: 800, fontSize: '1.2rem', marginBottom: 4 }}>{result.withinTime ? 'Challenge Complete!' : 'Solved — But Time Exceeded'}</h3>
                <p className="text-secondary" style={{ marginBottom: 12 }}>{result.message}</p>
                <div className="flex gap-4 items-center justify-center">
                  <span className="challenge-pts">+{result.pointsEarned} pts</span>
                  {result.bonus > 0 && <span className="challenge-bonus">🏅 +{result.bonus} bonus!</span>}
                </div>
                <button className="btn btn-primary btn-lg mt-6" onClick={rollChallenge} style={{ width: '100%' }}>🎲 Next Challenge</button>
              </div>
            )}
          </div>
        )}

        {error && <p className="form-error mt-4">{error}</p>}
      </div>
    </div>
  );
}
