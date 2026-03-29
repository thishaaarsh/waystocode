import { useState, useEffect } from 'react';
import { getLeaderboard, getFriendsLeaderboard } from '../utils/api';
import useAuthStore from '../stores/authStore';

export default function LeaderboardPage() {
  const [tab, setTab] = useState('global');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuthStore();

  const load = async (type) => {
    setLoading(true);
    try {
      const { data: rows } = type === 'global' ? await getLeaderboard() : await getFriendsLeaderboard();
      setData(rows);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(tab); }, [tab]);

  const getRankClass = (rank) => {
    if (rank === 1) return 'rank-badge rank-1';
    if (rank === 2) return 'rank-badge rank-2';
    if (rank === 3) return 'rank-badge rank-3';
    return 'rank-badge rank-other';
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Leaderboard</h1>
        <p className="page-subtitle">See how you stack up against other coders</p>
      </div>

      <div className="tabs mb-4">
        <button id="tab-global" className={`tab-btn${tab === 'global' ? ' active' : ''}`} onClick={() => setTab('global')}>🌍 Global</button>
        <button id="tab-friends" className={`tab-btn${tab === 'friends' ? ' active' : ''}`} onClick={() => setTab('friends')}>👥 Friends</button>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-center"><div className="spinner spinner-lg" /></div>
        ) : data.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏜️</div>
            <p>{tab === 'friends' ? 'Add friends to see a friends leaderboard!' : 'No users yet.'}</p>
          </div>
        ) : (
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>User</th>
                <th style={{ textAlign: 'right' }}>Points</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr
                  key={row._id}
                  className={`leaderboard-row${row.isMe || row._id === user?._id ? ' is-me' : ''}`}
                  id={`lb-user-${row._id}`}
                >
                  <td><span className={getRankClass(row.rank)}>{row.rank}</span></td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span style={{ fontWeight: 600 }}>{row.username}</span>
                      {(row.isMe || row._id === user?._id) && (
                        <span className="tag" style={{ color: 'var(--accent-primary)' }}>you</span>
                      )}
                    </div>
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--accent-primary)' }}>
                    ⭐ {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
