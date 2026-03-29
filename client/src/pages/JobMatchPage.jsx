import { useState, useRef } from 'react';
import { jobMatch, extractResumeText } from '../utils/api';

export default function JobMatchPage() {
  const [resume, setResume] = useState(null);
  const [jd, setJd] = useState('');
  const [jdFile, setJdFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef();
  const jdFileRef = useRef();

  // Resume input mode: 'upload' for PDF, 'paste' for text
  const [resumeMode, setResumeMode] = useState('upload'); // 'upload' | 'paste'
  const [resumeText, setResumeText] = useState('');

  // JD input mode: 'paste' for text, 'upload' for PDF
  const [jdMode, setJdMode] = useState('paste'); // 'paste' | 'upload'

  const handleFile = (f) => {
    if (f && f.type === 'application/pdf') { setResume(f); setError(''); }
    else setError('Please select a valid PDF file.');
  };

  const handleJdFile = (f) => {
    if (f && f.type === 'application/pdf') { setJdFile(f); setError(''); }
    else setError('Please select a valid PDF file.');
  };

  const handleSubmit = async () => {
    // Validate resume
    if (resumeMode === 'upload' && !resume) { setError('Please upload your resume.'); return; }
    if (resumeMode === 'paste' && !resumeText.trim()) { setError('Please paste your resume text.'); return; }
    // Validate JD
    if (jdMode === 'paste' && !jd.trim()) { setError('Please paste the job description.'); return; }
    if (jdMode === 'upload' && !jdFile) { setError('Please upload the job description PDF.'); return; }

    setLoading(true); setResult(null); setError('');
    try {
      let finalResumeText = resumeText;
      let finalJdText = jd;

      if (resumeMode === 'upload') {
        const fd = new FormData();
        fd.append('resume', resume);
        const { data: extractData } = await extractResumeText(fd);
        finalResumeText = extractData.text;
      }

      if (jdMode === 'upload') {
        const fd = new FormData();
        fd.append('resume', jdFile); // reuse the same extract-text endpoint
        const { data: extractData } = await extractResumeText(fd);
        finalJdText = extractData.text;
      }

      const { data } = await jobMatch({ resumeText: finalResumeText, jobDescription: finalJdText });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  const scoreColor = result
    ? result.relevanceScore >= 70 ? 'var(--diff-easy)' : result.relevanceScore >= 40 ? 'var(--diff-medium)' : 'var(--diff-hard)'
    : 'var(--accent-primary)';

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">AI Job Matcher</h1>
        <p className="page-subtitle">Upload or paste your resume & job description to get a match score, gap analysis, and a prep roadmap</p>
      </div>

      {!result ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {/* Resume Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="tabs">
              <button id="resume-upload-tab" className={`tab-btn${resumeMode === 'upload' ? ' active' : ''}`} onClick={() => setResumeMode('upload')}>📁 Upload PDF</button>
              <button id="resume-paste-tab" className={`tab-btn${resumeMode === 'paste' ? ' active' : ''}`} onClick={() => setResumeMode('paste')}>📋 Paste Text</button>
            </div>

            {resumeMode === 'upload' ? (
              <div
                id="jm-upload-zone"
                className="upload-zone"
                onClick={() => fileRef.current.click()}
                style={{ padding: 32 }}
              >
                <div className="upload-icon">📄</div>
                <div className="upload-text">
                  {resume ? <p style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{resume.name}</p>
                    : <p>Click to upload resume PDF</p>}
                </div>
                <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files[0])} />
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">Resume Text</label>
                <textarea
                  id="resume-text-input"
                  className="form-input"
                  style={{ minHeight: 200, resize: 'vertical', lineHeight: 1.6 }}
                  placeholder="Paste your resume text here..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* JD Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="tabs">
              <button id="jd-paste-tab" className={`tab-btn${jdMode === 'paste' ? ' active' : ''}`} onClick={() => setJdMode('paste')}>📋 Paste Text</button>
              <button id="jd-upload-tab" className={`tab-btn${jdMode === 'upload' ? ' active' : ''}`} onClick={() => setJdMode('upload')}>📁 Upload PDF</button>
            </div>

            {jdMode === 'paste' ? (
              <div className="form-group">
                <label className="form-label">Job Description</label>
                <textarea
                  id="jd-input"
                  className="form-input"
                  style={{ minHeight: 240, resize: 'vertical', lineHeight: 1.6 }}
                  placeholder="Paste the full job description here..."
                  value={jd}
                  onChange={(e) => setJd(e.target.value)}
                />
              </div>
            ) : (
              <div
                id="jd-upload-zone"
                className="upload-zone"
                onClick={() => jdFileRef.current.click()}
                style={{ padding: 32 }}
              >
                <div className="upload-icon">📋</div>
                <div className="upload-text">
                  {jdFile ? <p style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{jdFile.name}</p>
                    : <p>Click to upload job description PDF</p>}
                </div>
                <input ref={jdFileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => handleJdFile(e.target.files[0])} />
              </div>
            )}
          </div>

          {error && <p className="form-error" style={{ gridColumn: '1/-1' }}>{error}</p>}

          <button
            id="analyze-match-btn"
            className="btn btn-primary btn-lg"
            style={{ gridColumn: '1/-1', maxWidth: 300, margin: '0 auto' }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? <><span className="spinner" /> Analyzing...</> : '🎯 Analyze Match'}
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Score Header */}
          <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <div style={{ textAlign: 'center', flexShrink: 0 }}>
              <div style={{ fontSize: '3.5rem', fontWeight: 900, color: scoreColor, fontFamily: 'var(--font-mono)' }}>{result.relevanceScore}<span style={{ fontSize: '1.5rem' }}>/100</span></div>
              <div className="text-sm text-secondary">Match Score</div>
            </div>
            <div>
              <h3 className="font-bold mb-4" style={{ fontSize: '1rem' }}>Summary</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{result.relevanceSummary}</p>
            </div>
            <button className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto', flexShrink: 0 }} onClick={() => setResult(null)}>← New Analysis</button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="result-section">
              <h3>✅ Matched Skills</h3>
              <ul className="result-list strengths">{(result.matchedSkills || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
            <div className="result-section">
              <h3>❌ Missing Skills</h3>
              <ul className="result-list weaknesses">{(result.missingSkills || []).map((s, i) => <li key={i}>{s}</li>)}</ul>
            </div>
          </div>

          <div className="card">
            <h3 className="font-bold mb-4">🔍 Gap Analysis</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.8 }}>{result.gapAnalysis}</p>
          </div>

          {result.prepPlan && (
            <div className="card">
              <h3 className="font-bold mb-4">🗓️ 4-Week Preparation Roadmap</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 14 }}>
                {Object.entries(result.prepPlan).map(([week, plan]) => (
                  <div key={week} style={{ padding: '14px 16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', borderTop: '3px solid var(--accent-primary)' }}>
                    <div className="text-sm font-bold" style={{ color: 'var(--accent-primary)', textTransform: 'capitalize', marginBottom: 6 }}>{week.replace(/([0-9]+)/, ' $1')}</div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.83rem', lineHeight: 1.6 }}>{plan}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.topInterviewTopics?.length > 0 && (
            <div className="card">
              <h3 className="font-bold mb-4">🎤 Top Interview Topics to Prepare</h3>
              <div className="flex gap-2" style={{ flexWrap: 'wrap' }}>
                {result.topInterviewTopics.map((t, i) => (
                  <span key={i} style={{ padding: '6px 14px', background: 'rgba(110, 231, 183, 0.08)', border: '1px solid var(--border-accent)', borderRadius: 20, fontSize: '0.82rem', color: 'var(--accent-primary)', fontWeight: 500 }}>{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
