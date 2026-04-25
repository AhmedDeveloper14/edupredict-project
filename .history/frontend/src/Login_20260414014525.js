import React, { useState } from 'react';

const API = 'http://localhost:5000';

const DEMO = [
  { u: 'admin',    p: 'admin123',   role: 'Admin' },
  { u: 'teacher',  p: 'teacher123', role: 'Teacher' },
  { u: 'analyst',  p: 'analyst123', role: 'Analyst' },
  { u: 'STU00001', p: 'pass1',      role: 'Student' },
  { u: 'STU00002', p: 'pass2',      role: 'Student' },
];

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (u = username, p = password) => {
    if (!u || !p) { setError('Please fill in both fields'); return; }
    setLoading(true); setError('');
    try {
      const isStudent = u.toUpperCase().startsWith('STU');
      const endpoint = isStudent ? `${API}/api/auth/student-login` : `${API}/api/auth/login`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: u, password: p })
      });
      const data = await res.json();
      if (res.ok) onLogin(data.token, data.role, data.username, data.student_data);
      else setError(data.error || 'Invalid credentials');
    } catch {
      setError('Cannot connect to server. Make sure backend is running on port 5000.');
    }
    setLoading(false);
  };

  const inp = {
    width: '100%', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border2)', background: 'var(--bg3)',
    color: 'var(--text)', fontSize: 14, outline: 'none', transition: 'border-color 0.2s'
  };

  return (
    <div style={{
      height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse at 20% 50%, rgba(56,139,253,0.07) 0%, transparent 60%), radial-gradient(ellipse at 80% 20%, rgba(63,185,80,0.04) 0%, transparent 50%)'
    }}>
      <div style={{ width: 440, background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 40, boxShadow: '0 24px 64px rgba(0,0,0,0.5)' }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#fff', margin: '0 auto 16px' }}>E</div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>EduPredict</h1>
          <p style={{ fontSize: 13, color: 'var(--text2)' }}>Big Data Analytics Platform — Sem 6 eProject</p>
        </div>

        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Username</label>
          <input style={inp} value={username} placeholder="admin / teacher / STU00001"
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border2)'} />
        </div>

        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>Password</label>
          <input type="password" style={inp} value={password} placeholder="••••••••"
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleLogin()}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border2)'} />
        </div>

        {error && (
          <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-sm)', marginBottom: 16, background: 'rgba(248,81,73,0.1)', border: '1px solid rgba(248,81,73,0.3)', color: 'var(--red)', fontSize: 13 }}>{error}</div>
        )}

        <button onClick={() => handleLogin()} disabled={loading} style={{
          width: '100%', padding: 13, borderRadius: 'var(--radius-sm)', border: 'none',
          background: loading ? 'var(--bg3)' : 'var(--accent)', color: '#fff',
          fontSize: 15, fontWeight: 700, transition: 'all 0.2s', opacity: loading ? 0.7 : 1
        }}>{loading ? 'Signing in...' : 'Sign In'}</button>

        <div style={{ marginTop: 24, padding: 16, background: 'var(--bg3)', borderRadius: 'var(--radius-sm)' }}>
          <p style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>Quick Login — Demo Accounts</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {DEMO.map(({ u, p, role }) => (
              <button key={u} onClick={() => handleLogin(u, p)} style={{
                padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                background: 'transparent', color: 'var(--text2)', fontSize: 12, transition: 'all 0.2s', textAlign: 'left'
              }}
                onMouseOver={e => e.currentTarget.style.borderColor = 'var(--accent2)'}
                onMouseOut={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: 13 }}>{u}</div>
                <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 1 }}>{role}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}