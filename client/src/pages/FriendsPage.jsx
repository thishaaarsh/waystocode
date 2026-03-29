import { useState, useEffect } from 'react';
import { getFriends, searchUsers, sendFriendRequest, acceptFriendRequest, declineFriendRequest, removeFriend } from '../utils/api';

export default function FriendsPage() {
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [searchQ, setSearchQ] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const loadFriends = async () => {
    try {
      const { data } = await getFriends();
      setFriends(data.friends);
      setRequests(data.pendingRequests);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadFriends(); }, []);

  const handleSearch = async () => {
    if (searchQ.length < 2) return;
    setSearching(true);
    try {
      const { data } = await searchUsers(searchQ);
      setSearchResults(data);
    } catch (e) { console.error(e); }
    finally { setSearching(false); }
  };

  const handleSendRequest = async (targetId) => {
    try {
      await sendFriendRequest(targetId);
      setMsg('Friend request sent!');
      setSearchResults((prev) => prev.filter((u) => u._id !== targetId));
      setTimeout(() => setMsg(''), 3000);
    } catch (e) { setMsg(e.response?.data?.message || 'Error'); }
  };

  const handleAccept = async (requesterId) => {
    await acceptFriendRequest(requesterId);
    loadFriends();
  };

  const handleDecline = async (requesterId) => {
    await declineFriendRequest(requesterId);
    setRequests((prev) => prev.filter((r) => r._id !== requesterId));
  };

  const handleRemove = async (friendId) => {
    await removeFriend(friendId);
    setFriends((prev) => prev.filter((f) => f._id !== friendId));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Friends</h1>
        <p className="page-subtitle">Connect with other developers and compete on the leaderboard</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Friend Requests */}
          {requests.length > 0 && (
            <div className="card">
              <h3 className="font-bold mb-4" style={{ color: 'var(--accent-warning)' }}>⏳ Pending Requests ({requests.length})</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {requests.map((r) => (
                  <div key={r._id} className="flex items-center justify-between" style={{ padding: '10px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ fontWeight: 600 }}>{r.username}</span>
                    <div className="flex gap-2">
                      <button id={`accept-${r._id}`} className="btn btn-sm btn-primary" onClick={() => handleAccept(r._id)}>Accept</button>
                      <button id={`decline-${r._id}`} className="btn btn-sm btn-danger" onClick={() => handleDecline(r._id)}>Decline</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friends List */}
          <div className="card">
            <h3 className="font-bold mb-4">👥 Your Friends ({friends.length})</h3>
            {loading ? <div className="loading-center"><div className="spinner" /></div>
              : friends.length === 0
              ? <div className="empty-state"><div className="empty-icon">🤝</div><p>No friends yet. Search for users to add!</p></div>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {friends.map((f) => (
                    <div key={f._id} className="flex items-center justify-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                      <div>
                        <div style={{ fontWeight: 600 }}>{f.username}</div>
                        <div className="text-sm text-secondary">⭐ {f.points} pts</div>
                      </div>
                      <button id={`remove-${f._id}`} className="btn btn-sm btn-danger" onClick={() => handleRemove(f._id)}>Remove</button>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </div>

        {/* Search */}
        <div className="card" style={{ alignSelf: 'flex-start' }}>
          <h3 className="font-bold mb-4">🔍 Add Friends</h3>
          <div className="flex gap-2 mb-4">
            <input
              id="friend-search-input"
              className="form-input"
              placeholder="Search username..."
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button id="friend-search-btn" className="btn btn-primary btn-sm" onClick={handleSearch} disabled={searching}>
              {searching ? <span className="spinner" style={{ width: 14, height: 14 }} /> : '↵'}
            </button>
          </div>

          {msg && <p className="text-sm" style={{ color: 'var(--accent-primary)', marginBottom: 10 }}>{msg}</p>}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {searchResults.map((u) => (
              <div key={u._id} className="flex items-center justify-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border-subtle)' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{u.username}</div>
                  <div className="text-sm text-secondary">⭐ {u.points} pts</div>
                </div>
                <button id={`add-${u._id}`} className="btn btn-sm btn-secondary" onClick={() => handleSendRequest(u._id)}>+ Add</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
