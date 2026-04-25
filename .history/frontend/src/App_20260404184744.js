import React, { useState, useEffect } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';
import Students from './Students';
import Predict from './Predict';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('edu_token'));
  const [role, setRole] = useState(localStorage.getItem('edu_role'));
  const [username, setUsername] = useState(localStorage.getItem('edu_user'));
  const [page, setPage] = useState('dashboard');

  const handleLogin = (t, r, u) => {
    localStorage.setItem('edu_token', t);
    localStorage.setItem('edu_role', r);
    localStorage.setItem('edu_user', u);
    setToken(t); setRole(r); setUsername(u);
  };

  const handleLogout = () => {
    localStorage.clear();
    setToken(null); setRole(null); setUsername(null);
    setPage('dashboard');
  };

  if (!token) return <Login onLogin={handleLogin} />;

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar page={page} setPage={setPage} role={role} username={username} onLogout={handleLogout} />
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        {page === 'dashboard' && <Dashboard token={token} setPage={setPage} />}
        {page === 'students' && <Students token={token} />}
        {page === 'predict' && <Predict token={token} />}
      </main>
    </div>
  );
}

function Sidebar({ page, setPage, role, username, onLogout }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '◈' },
    { id: 'students', label: 'Students', icon: '◉' },
    { id: 'predict', label: 'Predict Risk', icon: '◎' },
  ];

  return (
    <aside style={{
      width: 220, background: 'var(--bg2)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', padding: '0', flexShrink: 0
    }}>
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, fontWeight: 700, color: '#fff'
          }}>E</div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>EduPredict</div>
            <div style={{ fontSize: 11, color: 'var(--text2)' }}>Analytics Platform</div>
          </div>
        </div>
      </div>

      <nav style={{ flex: 1, padding: '16px 12px' }}>
        {navItems.map(item => (
          <button key={item.id} onClick={() => setPage(item.id)} style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', marginBottom: 4, borderRadius: 'var(--radius-sm)',
            border: 'none', background: page === item.id ? 'rgba(56,139,253,0.15)' : 'transparent',
            color: page === item.id ? 'var(--accent2)' : 'var(--text2)',
            fontSize: 14, fontWeight: page === item.id ? 600 : 400,
            transition: 'all 0.2s', textAlign: 'left',
            borderLeft: page === item.id ? '2px solid var(--accent)' : '2px solid transparent'
          }}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 2 }}>
            {username}
          </div>
          <div style={{
            display: 'inline-block', fontSize: 10, fontWeight: 600, padding: '2px 8px',
            borderRadius: 20, background: 'rgba(56,139,253,0.2)', color: 'var(--accent2)',
            textTransform: 'uppercase', letterSpacing: 1
          }}>{role}</div>
        </div>
        <button onClick={onLogout} style={{
          width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border)', background: 'transparent',
          color: 'var(--text2)', fontSize: 13, transition: 'all 0.2s'
        }}
          onMouseOver={e => { e.target.style.background = 'rgba(248,81,73,0.1)'; e.target.style.color = 'var(--red)'; e.target.style.borderColor = 'var(--red)'; }}
          onMouseOut={e => { e.target.style.background = 'transparent'; e.target.style.color = 'var(--text2)'; e.target.style.borderColor = 'var(--border)'; }}
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}