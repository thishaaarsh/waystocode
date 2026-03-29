import { useState, useRef } from 'react';
import { uploadResume } from '../utils/api';

export default function ResumePage() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const handleFile = (f) => {
    if (f && f.type === 'application/pdf') { setFile(f); setError(''); }
    else setError('Please select a valid PDF file.');
  };

  const handleSubmit = async () => {
    if (!file) { setError('Please upload your resume first.'); return; }
    setLoading(true); setResult(null); setError('');
    const fd = new FormData();
    fd.append('resume', file);
    try {
      const { data } = await uploadResume(fd);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">AI Resume Reviewer</h1>
        <p className="page-subtitle">Upload your resume and get an AI-powered score with actionable feedback</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: result ? '1fr 1.4fr' : '1fr', gap: 28, maxWidth: result ? '100%' : 560 }}>
        {/* Upload panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div
            id="upload-zone"
            className={`upload-zone${dragOver ? ' drag-over' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]); }}
            onClick={() => fileRef.current.click()}
          >
            <div className="upload-icon">📄</div>
            {file ? (
              <div>
                <p style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{file.name}</p>
                <p className="upload-text" style={{ marginTop: 4 }}>Click to change file</p>
              </div>
            ) : (
              <div className="upload-text">
                <p>Drop your resume PDF here or <span>browse</span></p>
                <p style={{ marginTop: 4, fontSize: '0.8rem' }}>PDF only, max 5MB</p>
              </div>
            )}
            <input ref={fileRef} type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => handleFile(e.target.files[0])} id="resume-file-input" />
          </div>

          {error && <p className="form-error">{error}</p>}

          <button id="analyze-resume-btn" className="btn btn-primary btn-full btn-lg" onClick={handleSubmit} disabled={loading || !file}>
            {loading ? <><span className="spinner" /> Analyzing...</> : '🤖 Analyze Resume'}
          </button>
        </div>

        {/* Results panel */}
        {result && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <div className="score-ring-wrapper">
                <div className="score-ring">
                  <span className="score-number">{result.score}</span>
                  <span className="score-label">/ 100</span>
                </div>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>{result.summary}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div className="result-section">
                <h3>✅ Strengths</h3>
                <ul className="result-list strengths">
                  {(result.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
              <div className="result-section">
                <h3>⚠️ Weaknesses</h3>
                <ul className="result-list weaknesses">
                  {(result.weaknesses || []).map((w, i) => <li key={i}>{w}</li>)}
                </ul>
              </div>
            </div>

            {result.recommendations?.length > 0 && (
              <div className="result-section">
                <h3>💡 Recommendations</h3>
                <ul className="result-list">
                  {result.recommendations.map((r, i) => <li key={i}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
