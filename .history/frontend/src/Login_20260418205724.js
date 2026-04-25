import React, { useState } from 'react';

const API = 'http://localhost:5000';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) { setError('Please enter both username and password.'); return; }
    setLoading(true); setError('');
    try {
      const isStudent = username.trim().toUpperCase().startsWith('STU');
      const endpoint  = isStudent ? `${API}/api/auth/student-login` : `${API}/api/auth/login`;
      const res  = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password: password.trim() })
      });
      const data = await res.json();
      if (res.ok) onLogin(data.token, data.role, data.username);
      else setError(data.error || 'Invalid credentials. Please try again.');
    } catch {
      setError('Cannot connect to server. Make sure Flask backend is running on port 5000.');
    }
    setLoading(false);
  };

  const inp = {
    width: '100%', padding: '13px 16px', borderRadius: 'var(--radius-sm)',
    border: '1.5px solid var(--border)', background: 'var(--bg3)',
    color: 'var(--text)', fontSize: 14, outline: 'none', transition: 'all 0.2s',
    fontFamily: 'var(--font)'
  };

  return (
    <div style={{
      height: '100vh', display: 'flex', background: 'var(--bg)',
      backgroundImage: 'radial-gradient(ellipse at 30% 40%, rgba(79,70,229,0.08) 0%, transparent 55%), radial-gradient(ellipse at 75% 70%, rgba(99,102,241,0.06) 0%, transparent 50%)'
    }}>
      <div style={{
        width: '45%', background: 'linear-gradient(145deg, #4f46e5 0%, #6366f1 50%, #818cf8 100%)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: 48, position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'relative', textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: 20, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, color: '#fff', margin: '0 auto 28px', backdropFilter: 'blur(10px)' }}>E</div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', marginBottom: 12, letterSpacing: -1 }}>EduPredict</h1>
          <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, marginBottom: 40 }}>Big Data Analytics Platform<br />Semester 6 eProject — Aptech</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[['◉', 'ML-Powered Dropout Prediction'], ['▦', 'Real-Time Analytics Dashboard'], ['◈', 'Multi-Role Access Control']].map(([icon, text]) => (
              <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: '12px 18px', backdropFilter: 'blur(10px)' }}>
                <span style={{ fontSize: 18, color: 'rgba(255,255,255,0.9)' }}>{icon}</span>
                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 48 }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ marginBottom: 36 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: 'var(--text)', marginBottom: 8, letterSpacing: -0.5 }}>Welcome back</h2>
            <p style={{ fontSize: 14, color: 'var(--text2)' }}>Sign in to access your dashboard</p>
          </div>

          <div style={{ marginBottom: 18 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 7, textTransform: 'uppercase', letterSpacing: 0.8 }}>Username</label>
            <input style={inp} value={username} placeholder="Enter your username"
              onChange={e => setUsername(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.12)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }} />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', display: 'block', marginBottom: 7, textTransform: 'uppercase', letterSpacing: 0.8 }}>Password</label>
            <input type="password" style={inp} value={password} placeholder="Enter your password"
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(79,70,229,0.12)'; }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }} />
          </div>

          {error && (
            <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-sm)', marginBottom: 20, background: 'rgba(220,38,38,0.08)', border: '1px solid rgba(220,38,38,0.25)', color: 'var(--red)', fontSize: 13, fontWeight: 500 }}>
              ⚠ {error}
            </div>
          )}

          <button onClick={handleLogin} disabled={loading} style={{
            width: '100%', padding: '14px 0', borderRadius: 'var(--radius-sm)', border: 'none',
            background: loading ? 'var(--bg3)' : 'linear-gradient(135deg, var(--accent), var(--accent2))',
            color: loading ? 'var(--text2)' : '#fff', fontSize: 15, fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer', transition: 'all 0.2s',
            boxShadow: loading ? 'none' : '0 4px 16px rgba(79,70,229,0.35)',
            letterSpacing: 0.2
          }}>{loading ? 'Signing in...' : 'Sign In →'}</button>

          <div style={{ marginTop: 28, padding: '16px 18px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: 1 }}>Demo Credentials</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {[['admin', 'admin123', 'Admin'], ['teacher', 'teacher123', 'Teacher'], ['analyst', 'analyst123', 'Analyst'], ['STU00001', 'pass1', 'Student']].map(([u, p, r]) => (
                <div key={u} style={{ padding: '8px 10px', background: 'var(--bg2)', borderRadius: 8, border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)' }}>{u}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>{p} · {r}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}