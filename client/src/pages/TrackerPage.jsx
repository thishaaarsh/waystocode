import { useState, useEffect, useCallback } from 'react';
import { getTopics, getMyProgress, solveQuestion, unsolveQuestion, getHint, getNote, saveNote } from '../utils/api';
import useAuthStore from '../stores/authStore';

function TopicCard({ topicName, questions, solvedIds, onClick }) {
  const solved = questions.filter((q) => solvedIds.has(q.id)).length;
  const total = questions.length;
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  const easy = questions.filter((q) => q.difficulty === 'Easy').length;
  const medium = questions.filter((q) => q.difficulty === 'Medium').length;
  const hard = questions.filter((q) => q.difficulty === 'Hard').length;

  return (
    <div className="topic-card" onClick={onClick} id={`topic-${topicName.replace(/\s/g, '-').toLowerCase()}`}>
      <div className="topic-card-header">
        <span className="topic-name">{topicName}</span>
        <span className="topic-solved">{solved}/{total}</span>
      </div>
      <div className="progress-bar-wrapper">
        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="topic-count">{pct}% complete</div>
      <div className="topic-stats">
        <span className="stat-pill stat-easy">E: {easy}</span>
        <span className="stat-pill stat-medium">M: {medium}</span>
        <span className="stat-pill stat-hard">H: {hard}</span>
      </div>
    </div>
  );
}

function QuestionRow({ question, solved, onToggle }) {
  const [hint, setHint] = useState('');
  const [hintLoading, setHintLoading] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Notes state
  const [showNotes, setShowNotes] = useState(false);
  const [noteData, setNoteData] = useState({ approach: '', timeComplexity: '', spaceComplexity: '', notes: '' });
  const [noteLoading, setNoteLoading] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);

  const handleHint = async (e) => {
    e.stopPropagation();
    if (hint) { setShowHint((s) => !s); return; }
    setHintLoading(true);
    try {
      const { data } = await getHint({ questionTitle: question.title, topic: question.topic, difficulty: question.difficulty });
      setHint(data.hint);
      setShowHint(true);
    } catch (err) {
      setHint(err.response?.data?.message || 'Could not load hint. Check your Gemini API key.');
      setShowHint(true);
    } finally {
      setHintLoading(false);
    }
  };

  const handleToggleNotes = async (e) => {
    e.stopPropagation();
    if (showNotes) { setShowNotes(false); return; }
    setNoteLoading(true);
    try {
      const { data } = await getNote(question.id);
      setNoteData({
        approach: data.approach || '',
        timeComplexity: data.timeComplexity || '',
        spaceComplexity: data.spaceComplexity || '',
        notes: data.notes || '',
      });
    } catch { /* empty note */ }
    setNoteLoading(false);
    setShowNotes(true);
  };

  const handleSaveNote = async () => {
    setNoteSaving(true);
    try {
      await saveNote(question.id, noteData);
      setNoteSaved(true);
      setTimeout(() => setNoteSaved(false), 2000);
    } catch (err) {
      console.error('Save note error:', err);
    }
    setNoteSaving(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div className={`question-row${solved ? ' solved' : ''}`} id={`q-${question.id}`}>
        <div
          className={`question-checkbox${solved ? ' checked' : ''}`}
          onClick={() => onToggle(question.id)}
          title={solved ? 'Mark unsolved' : 'Mark solved'}
        >
          {solved && '✓'}
        </div>

        <a
          className="question-title-link"
          href={question.leetcodeUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {question.title}
        </a>

        <span className={`difficulty-badge ${question.difficulty}`}>{question.difficulty}</span>
        <span className="tag">+{question.points}pt{question.points > 1 ? 's' : ''}</span>

        <button className="notes-btn" onClick={handleToggleNotes} disabled={noteLoading} title="Notes">
          {noteLoading ? <span className="spinner" style={{ width: 12, height: 12 }} /> : '📝'}
        </button>

        <button className="hint-btn" onClick={handleHint} disabled={hintLoading} title="Get AI hint">
          {hintLoading ? <span className="spinner" style={{ width: 12, height: 12 }} /> : '💡'}
          {hint && !showHint ? 'Show hint' : 'Hint'}
        </button>
      </div>

      {showHint && hint && (
        <div className="hint-box">
          <div className="hint-label">🤖 AI Hint</div>
          {hint}
        </div>
      )}

      {showNotes && (
        <div className="notes-panel">
          <div className="notes-panel-header">
            <span className="notes-panel-title">📝 Your Notes</span>
            <button className={`btn btn-sm ${noteSaved ? 'btn-ghost' : 'btn-primary'}`} onClick={handleSaveNote} disabled={noteSaving} style={{ padding: '4px 12px', fontSize: '0.75rem' }}>
              {noteSaving ? <><span className="spinner" style={{ width: 10, height: 10 }} /> Saving...</> : noteSaved ? '✓ Saved!' : 'Save'}
            </button>
          </div>
          <div className="notes-fields">
            <div className="notes-field-row">
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Time Complexity</label>
                <input
                  className="form-input"
                  style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                  placeholder="e.g. O(n log n)"
                  value={noteData.timeComplexity}
                  onChange={(e) => setNoteData({ ...noteData, timeComplexity: e.target.value })}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label" style={{ fontSize: '0.7rem' }}>Space Complexity</label>
                <input
                  className="form-input"
                  style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                  placeholder="e.g. O(n)"
                  value={noteData.spaceComplexity}
                  onChange={(e) => setNoteData({ ...noteData, spaceComplexity: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Approach</label>
              <textarea
                className="form-input"
                style={{ padding: '8px 10px', fontSize: '0.8rem', minHeight: 60, resize: 'vertical' }}
                placeholder="Describe your approach (e.g. Two-pointer technique, sliding window...)"
                value={noteData.approach}
                onChange={(e) => setNoteData({ ...noteData, approach: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Additional Notes</label>
              <textarea
                className="form-input"
                style={{ padding: '8px 10px', fontSize: '0.8rem', minHeight: 50, resize: 'vertical' }}
                placeholder="Edge cases, gotchas, key insights..."
                value={noteData.notes}
                onChange={(e) => setNoteData({ ...noteData, notes: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackerPage() {
  const [topics, setTopics] = useState({});
  const [solvedIds, setSolvedIds] = useState(new Set());
  const [activeTopicName, setActiveTopicName] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, updatePoints } = useAuthStore();

  const loadData = useCallback(async () => {
    try {
      const [topicsRes, progressRes] = await Promise.all([getTopics(), getMyProgress()]);
      setTopics(topicsRes.data);
      setSolvedIds(new Set(progressRes.data.map((p) => p.questionId)));
    } catch (err) {
      console.error('Failed to load tracker data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleToggle = async (questionId) => {
    const wasSolved = solvedIds.has(questionId);
    // Optimistic update
    setSolvedIds((prev) => {
      const next = new Set(prev);
      wasSolved ? next.delete(questionId) : next.add(questionId);
      return next;
    });

    try {
      if (wasSolved) {
        const { data } = await unsolveQuestion(questionId);
        updatePoints((user?.points ?? 0) - data.pointsDeducted);
      } else {
        const { data } = await solveQuestion(questionId);
        if (!data.alreadySolved) updatePoints((user?.points ?? 0) + data.pointsEarned);
      }
    } catch (err) {
      // Revert on error
      setSolvedIds((prev) => {
        const next = new Set(prev);
        wasSolved ? next.add(questionId) : next.delete(questionId);
        return next;
      });
      console.error('Toggle error:', err);
    }
  };

  const totalSolved = solvedIds.size;
  const totalQ = Object.values(topics).flat().length;
  const activeTopicQuestions = activeTopicName ? topics[activeTopicName] : null;

  return (
    <>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">DSA Practice Tracker</h1>
          <p className="page-subtitle">
            {loading ? 'Loading...' : `${totalSolved} / ${totalQ} questions solved · ${user?.points ?? 0} points earned`}
          </p>
        </div>

        {loading ? (
          <div className="loading-center"><div className="spinner spinner-lg" /></div>
        ) : (
          <div className="tracker-grid">
            {Object.entries(topics).map(([topicName, qs]) => (
              <TopicCard
                key={topicName}
                topicName={topicName}
                questions={qs}
                solvedIds={solvedIds}
                onClick={() => setActiveTopicName(topicName)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Question Modal */}
      {activeTopicName && activeTopicQuestions && (
        <div className="modal-overlay" onClick={() => setActiveTopicName(null)} id="question-modal">
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2 className="modal-title">{activeTopicName}</h2>
                <p className="text-sm text-secondary" style={{ marginTop: 4 }}>
                  {activeTopicQuestions.filter((q) => solvedIds.has(q.id)).length}/{activeTopicQuestions.length} solved
                </p>
              </div>
              <button className="modal-close" onClick={() => setActiveTopicName(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="question-list">
                {activeTopicQuestions.map((q) => (
                  <QuestionRow
                    key={q.id}
                    question={q}
                    solved={solvedIds.has(q.id)}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
