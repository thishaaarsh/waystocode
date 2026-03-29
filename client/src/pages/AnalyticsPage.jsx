import { useState, useEffect, useRef } from 'react';
import { getAnalytics } from '../utils/api';
import useAuthStore from '../stores/authStore';

/* =========== Tiny Canvas Chart Components =========== */

function DifficultyDonut({ data }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!canvasRef.current || !data.length) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, r = 70;
    ctx.clearRect(0, 0, W, H);

    const colors = { Easy: '#3fb950', Medium: '#d29922', Hard: '#f85149' };
    const total = data.reduce((s, d) => s + d.solved, 0) || 1;
    let startAngle = -Math.PI / 2;

    data.forEach((d) => {
      const slice = (d.solved / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, startAngle, startAngle + slice);
      ctx.arc(cx, cy, r - 22, startAngle + slice, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = colors[d.difficulty] || '#818cf8';
      ctx.fill();
      startAngle += slice;
    });

    // Center text
    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 24px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(total, cx, cy - 8);
    ctx.fillStyle = '#8b949e';
    ctx.font = '11px Inter';
    ctx.fillText('solved', cx, cy + 12);
  }, [data]);

  return <canvas ref={canvasRef} width={200} height={200} style={{ display: 'block', margin: '0 auto' }} />;
}

function RadarChart({ data }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    if (!canvasRef.current || !data.length) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2, maxR = 100;
    ctx.clearRect(0, 0, W, H);

    const n = data.length;
    const angleStep = (Math.PI * 2) / n;

    // Grid rings
    [0.25, 0.5, 0.75, 1].forEach((frac) => {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + Math.cos(angle) * maxR * frac;
        const y = cy + Math.sin(angle) * maxR * frac;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();
    });

    // Axes + labels
    data.forEach((d, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const x = cx + Math.cos(angle) * maxR;
      const y = cy + Math.sin(angle) * maxR;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(255,255,255,0.06)';
      ctx.stroke();

      // Label
      const lx = cx + Math.cos(angle) * (maxR + 18);
      const ly = cy + Math.sin(angle) * (maxR + 18);
      ctx.fillStyle = '#8b949e';
      ctx.font = '9px Inter';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const shortName = d.topic.length > 10 ? d.topic.substring(0, 9) + '…' : d.topic;
      ctx.fillText(shortName, lx, ly);
    });

    // Data polygon
    ctx.beginPath();
    data.forEach((d, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const pct = d.percentage / 100;
      const x = cx + Math.cos(angle) * maxR * pct;
      const y = cy + Math.sin(angle) * maxR * pct;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(110, 231, 183, 0.15)';
    ctx.fill();
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Data dots
    data.forEach((d, i) => {
      const angle = i * angleStep - Math.PI / 2;
      const pct = d.percentage / 100;
      const x = cx + Math.cos(angle) * maxR * pct;
      const y = cy + Math.sin(angle) * maxR * pct;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#6ee7b7';
      ctx.fill();
    });
  }, [data]);

  return <canvas ref={canvasRef} width={300} height={300} style={{ display: 'block', margin: '0 auto' }} />;
}

function Heatmap({ dailyActivity }) {
  const today = new Date();
  const cells = [];

  // Generate last 91 days (13 weeks)
  for (let d = 90; d >= 0; d--) {
    const date = new Date(today.getTime() - d * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split('T')[0];
    const count = dailyActivity[dateStr] || 0;
    const intensity = count === 0 ? 0 : count <= 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4;
    cells.push({ dateStr, count, intensity, day: date.getDay() });
  }

  // Group into weeks
  const weeks = [];
  let currentWeek = [];
  cells.forEach((cell) => {
    if (cell.day === 0 && currentWeek.length > 0) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
    currentWeek.push(cell);
  });
  if (currentWeek.length > 0) weeks.push(currentWeek);

  const intensityColors = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'];

  return (
    <div className="heatmap-container">
      <div className="heatmap-grid">
        {weeks.map((week, wi) => (
          <div key={wi} className="heatmap-week">
            {week.map((cell) => (
              <div
                key={cell.dateStr}
                className="heatmap-cell"
                style={{ background: intensityColors[cell.intensity] }}
                title={`${cell.dateStr}: ${cell.count} solved`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="heatmap-legend">
        <span className="text-sm text-secondary">Less</span>
        {intensityColors.map((c, i) => (
          <div key={i} className="heatmap-cell" style={{ background: c }} />
        ))}
        <span className="text-sm text-secondary">More</span>
      </div>
    </div>
  );
}

function WeeklyBarChart({ data }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  return (
    <div className="weekly-chart">
      {data.map((d, i) => (
        <div key={i} className="weekly-bar-wrapper" title={`${d.week}: ${d.count} solved`}>
          <div className="weekly-bar" style={{ height: `${Math.max((d.count / max) * 100, 4)}%` }} />
          <span className="weekly-label">{i % 2 === 0 ? d.week.replace('W-', '') : ''}</span>
        </div>
      ))}
    </div>
  );
}

/* =========== Main Page =========== */

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  useEffect(() => {
    (async () => {
      try {
        const { data: analytics } = await getAnalytics();
        setData(analytics);
      } catch (err) {
        console.error('Analytics load error:', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <div className="page-container"><div className="loading-center"><div className="spinner spinner-lg" /></div></div>;
  if (!data) return <div className="page-container"><p className="text-secondary">Failed to load analytics.</p></div>;

  const { totalQuestions, totalSolved, topicBreakdown, difficultyDistribution, dailyActivity, weeklyActivity, currentStreak, maxStreak } = data;
  const completionPct = totalQuestions > 0 ? Math.round((totalSolved / totalQuestions) * 100) : 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Your Analytics</h1>
        <p className="page-subtitle">Track your progress, spot strengths, and identify areas to improve</p>
      </div>

      {/* Stat Cards Row */}
      <div className="analytics-stats-row">
        <div className="analytics-stat-card">
          <div className="analytics-stat-number" style={{ color: 'var(--accent-primary)' }}>{totalSolved}</div>
          <div className="analytics-stat-label">Problems Solved</div>
          <div className="analytics-stat-sub">{completionPct}% of {totalQuestions}</div>
        </div>
        <div className="analytics-stat-card">
          <div className="analytics-stat-number" style={{ color: 'var(--accent-warning)' }}>{user?.points ?? 0}</div>
          <div className="analytics-stat-label">Total Points</div>
        </div>
        <div className="analytics-stat-card">
          <div className="analytics-stat-number" style={{ color: currentStreak > 0 ? 'var(--diff-easy)' : 'var(--text-muted)' }}>
            {currentStreak > 0 ? `🔥 ${currentStreak}` : '0'}
          </div>
          <div className="analytics-stat-label">Current Streak</div>
          <div className="analytics-stat-sub">Best: {maxStreak} days</div>
        </div>
        <div className="analytics-stat-card">
          <div className="analytics-stat-number" style={{ color: 'var(--accent-secondary)' }}>
            {difficultyDistribution.find((d) => d.difficulty === 'Hard')?.solved || 0}
          </div>
          <div className="analytics-stat-label">Hard Solved</div>
          <div className="analytics-stat-sub">of {difficultyDistribution.find((d) => d.difficulty === 'Hard')?.total || 0}</div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card mt-6">
        <h3 className="font-bold mb-4">📅 Activity Heatmap (Last 90 Days)</h3>
        <Heatmap dailyActivity={dailyActivity} />
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginTop: 20 }}>
        {/* Radar */}
        <div className="card">
          <h3 className="font-bold mb-4">🕸️ Topic Strength</h3>
          <RadarChart data={topicBreakdown} />
        </div>

        {/* Donut */}
        <div className="card">
          <h3 className="font-bold mb-4">📊 Difficulty Breakdown</h3>
          <DifficultyDonut data={difficultyDistribution} />
          <div className="flex justify-center gap-4 mt-4">
            {difficultyDistribution.map((d) => (
              <div key={d.difficulty} className="flex items-center gap-2">
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: d.difficulty === 'Easy' ? '#3fb950' : d.difficulty === 'Medium' ? '#d29922' : '#f85149' }} />
                <span className="text-sm text-secondary">{d.difficulty}: {d.solved}/{d.total}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Bar */}
        <div className="card">
          <h3 className="font-bold mb-4">📈 Weekly Activity</h3>
          <WeeklyBarChart data={weeklyActivity} />
        </div>
      </div>

      {/* Topic Progress Bars */}
      <div className="card mt-6">
        <h3 className="font-bold mb-4">📚 Topic Progress</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {topicBreakdown.sort((a, b) => b.percentage - a.percentage).map((t) => (
            <div key={t.topic}>
              <div className="flex justify-between items-center" style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{t.topic}</span>
                <span className="text-sm text-secondary">{t.solved}/{t.total} ({t.percentage}%)</span>
              </div>
              <div className="progress-bar-wrapper">
                <div className="progress-bar-fill" style={{ width: `${t.percentage}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
