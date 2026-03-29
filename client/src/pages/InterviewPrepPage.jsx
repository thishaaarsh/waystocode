import { useState } from 'react';
import { generateInterviewPlan } from '../utils/api';

const ROLES = ['SDE', 'Frontend Engineer', 'Backend Engineer', 'Full Stack', 'Data Engineer', 'ML Engineer', 'DevOps Engineer'];

export default function InterviewPrepPage() {
  const [companies, setCompanies] = useState([]);
  const [companyInput, setCompanyInput] = useState('');
  const [role, setRole] = useState('SDE');
  const [timeRemaining, setTimeRemaining] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const addCompany = () => {
    const name = companyInput.trim();
    if (name && !companies.includes(name) && companies.length < 5) {
      setCompanies([...companies, name]);
      setCompanyInput('');
    }
  };

  const removeCompany = (name) => setCompanies(companies.filter((c) => c !== name));

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addCompany(); }
  };

  const handleSubmit = async () => {
    if (!companies.length) { setError('Add at least one company.'); return; }
    if (!timeRemaining.trim()) { setError('Enter time remaining.'); return; }
    setLoading(true); setResult(null); setError('');
    try {
      const { data } = await generateInterviewPlan({ companies, role, timeRemaining });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Interview Prep Helper</h1>
        <p className="page-subtitle">Get a personalized, AI-crafted preparation plan tailored to your target companies and timeline</p>
      </div>

      {!result ? (
        <div style={{ maxWidth: 640 }}>
          {/* Company Tags Input */}
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Target Companies</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                id="company-input"
                className="form-input"
                value={companyInput}
                onChange={(e) => setCompanyInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type company name & press Enter"
                style={{ flex: 1 }}
              />
              <button className="btn btn-secondary btn-sm" onClick={addCompany} disabled={!companyInput.trim()}>+ Add</button>
            </div>
            {companies.length > 0 && (
              <div className="flex gap-2" style={{ flexWrap: 'wrap', marginTop: 10 }}>
                {companies.map((c) => (
                  <span key={c} className="company-tag">
                    {c}
                    <button onClick={() => removeCompany(c)} className="company-tag-remove">✕</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Role Select */}
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Target Role</label>
            <select id="role-select" className="algo-select" style={{ width: '100%', padding: '12px 16px' }} value={role} onChange={(e) => setRole(e.target.value)}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          {/* Time Remaining */}
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label">Time Remaining</label>
            <input
              id="time-input"
              className="form-input"
              value={timeRemaining}
              onChange={(e) => setTimeRemaining(e.target.value)}
              placeholder="e.g. 2 weeks, 1 month, 45 days"
            />
          </div>

          {error && <p className="form-error" style={{ marginBottom: 16 }}>{error}</p>}

          <button id="generate-plan-btn" className="btn btn-primary btn-lg btn-full" onClick={handleSubmit} disabled={loading}>
            {loading ? <><span className="spinner" /> Generating Plan...</> : '🚀 Generate My Prep Plan'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Overview */}
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <div style={{ flex: 1 }}>
              <h3 className="font-bold mb-4">📋 Overview</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{result.overview}</p>
              <div className="flex gap-4 mt-4">
                <span className="company-tag" style={{ background: 'rgba(110,231,183,0.1)', borderColor: 'var(--border-accent)' }}>⏰ {result.dailyHours}h / day recommended</span>
              </div>
            </div>
            <button className="btn btn-secondary btn-sm" style={{ flexShrink: 0 }} onClick={() => setResult(null)}>← New Plan</button>
          </div>

          {/* Weekly Plan */}
          <div className="card">
            <h3 className="font-bold mb-4">🗓️ Weekly Roadmap</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
              {(result.weeklyPlan || []).map((w, i) => (
                <div key={i} className="prep-week-card">
                  <div className="prep-week-label">{w.week}</div>
                  <div className="prep-week-focus">{w.focus}</div>
                  <div className="prep-topics">
                    {(w.topics || []).map((t, j) => <span key={j} className="prep-topic-tag">{t}</span>)}
                  </div>
                  <ul className="prep-tasks">
                    {(w.tasks || []).map((t, j) => <li key={j}>{t}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Company Insights */}
          {result.companyInsights?.length > 0 && (
            <div className="card">
              <h3 className="font-bold mb-4">🏢 Company Insights</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                {result.companyInsights.map((c, i) => (
                  <div key={i} className="company-insight-card">
                    <h4 style={{ fontWeight: 700, fontSize: '1.05rem', marginBottom: 10, color: 'var(--accent-primary)' }}>{c.company}</h4>
                    <div style={{ marginBottom: 8 }}>
                      <span className="text-sm font-bold text-secondary" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>Focus Areas</span>
                      <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                        {(c.focusAreas || []).map((a, j) => <span key={j} className="prep-topic-tag">{a}</span>)}
                      </div>
                    </div>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 6 }}>
                      <strong style={{ color: 'var(--text-primary)' }}>Style: </strong>{c.interviewStyle}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--accent-warning)', fontWeight: 500 }}>💡 {c.tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DSA Priority + Resources */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {result.dsaTopics?.length > 0 && (
              <div className="card">
                <h3 className="font-bold mb-4">📚 DSA Priority Order</h3>
                <ol style={{ paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {result.dsaTopics.map((t, i) => (
                    <li key={i} style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{t}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <div className="card">
              <h3 className="font-bold mb-4">🎤 Mock Interviews</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8, marginBottom: 16 }}>{result.mockInterviewSchedule}</p>
              {result.resources?.length > 0 && (
                <>
                  <h4 className="font-bold" style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Resources</h4>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {result.resources.map((r, i) => (
                      <li key={i} style={{ padding: '8px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                        📎 {r}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
