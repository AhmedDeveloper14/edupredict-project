import React, { useState } from 'react';

const API = 'http://localhost:5000';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!username || !password) { setError('Fill in both fields'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json();
      if (res.ok) onLogin(data.token, data.role, data.username);
      else setError(data.error || 'Invalid credentials');
    } catch {
      setError('Cannot connect to server. Make sure backend is running.');
    }
    setLoading(false);
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border2)', background: 'var(--bg3)',
    color: 'var(--text)', fontSize: 14, outline: 'none',
    transition: 'border-color 0.2s'
  };

  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(56,139,253,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(63,185,80,0.04) 0%, transparent 50%)'
    }}>
      <div style={{
        width: 420, background: 'var(--card)', borderRadius: 'var(--radius)',
        border: '1px solid var(--border)', padding: '40px',
        boxShadow: '0 24px 64px rgba(0,0,0,0.5)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16, background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, fontWeight: 700, color: '#fff', margin: '0 auto 16px'
          }}>E</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>EduPredict</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)' }}>Big Data Analytics Platform</p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Username</label>
          <input
            style={inputStyle}
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="admin / teacher / student"
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border2)'}
          />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Password</label>
          <input
            type="password" style={inputStyle}
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            placeholder="••••••••"
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border2)'}
          />
        </div>

        {error && (
          <div style={{
            padding: '10px 14px', borderRadius: 'var(--radius-sm)', marginBottom: 16,
            background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)',
            color: 'var(--red)', fontSize: 13
          }}>{error}</div>
        )}

        <button onClick={handleLogin} disabled={loading} style={{
          width: '100%', padding: '13px', borderRadius: 'var(--radius-sm)',
          border: 'none', background: loading ? 'var(--bg3)' : 'var(--accent)',
          color: '#fff', fontSize: 15, fontWeight: 600, transition: 'all 0.2s',
          opacity: loading ? 0.7 : 1
        }}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <div style={{ marginTop: 24, padding: '16px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)' }}>
          <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>Demo Accounts</p>
          {[['admin','admin123'],['teacher','teacher123'],['student','student123']].map(([u,p]) => (
            <button key={u} onClick={() => { setUsername(u); setPassword(p); }} style={{
              display: 'inline-block', marginRight: 8, marginTop: 4, padding: '4px 10px',
              borderRadius: 6, border: '1px solid var(--border)', background: 'transparent',
              color: 'var(--text2)', fontSize: 12, transition: 'all 0.2s'
            }}>{u}</button>
          ))}
        </div>
      </div>
    </div>
  );
}