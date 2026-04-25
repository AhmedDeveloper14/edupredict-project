import React, { useState } from 'react';
import Login from './Login';
import Dashboard from './Dashboard';
import Students from './Students';
import Predict from './Predict';
import StudentPortal from './StudentPortal';

export default function App() {
  const [token,    setToken]    = useState(() => localStorage.getItem('edu_token'));
  const [role,     setRole]     = useState(() => localStorage.getItem('edu_role'));
  const [username, setUsername] = useState(() => localStorage.getItem('edu_user'));
  const [page,     setPage]     = useState('dashboard');

  const handleLogin = (t, r, u, sd) => {
    localStorage.setItem('edu_token', t);
    localStorage.setItem('edu_role',  r);
    localStorage.setItem('edu_user',  u);
    if (sd) localStorage.setItem('edu_student_data', JSON.stringify(sd));
    setToken(t);
    setRole(r);
    setUsername(u);
    setPage('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('edu_token');
    localStorage.removeItem('edu_role');
    localStorage.removeItem('edu_user');
    localStorage.removeItem('edu_student_data');
    setToken(null);
    setRole(null);
    setUsername(null);
    setPage('dashboard');
  };

  if (!token) return <Login onLogin={handleLogin} />;

  const navItems = [
    { id: 'dashboard', label: role === 'student' ? 'My Portal' : 'Dashboard', icon: '◈' },
    { id: 'students',  label: 'Students',    icon: '◉', hidden: role === 'student' },
    { id: 'predict',   label: 'Predict Risk', icon: '◎', hidden: role === 'student' },
  ].filter(n => !n.hidden);

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <aside style={{ width: 220, background: 'var(--bg2)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 700, color: '#fff' }}>E</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>EduPredict</div>
              <div style={{ fontSize: 11, color: 'var(--text2)' }}>Analytics Platform</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px' }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', marginBottom: 4, borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: page === item.id ? 'rgba(56,139,253,0.15)' : 'transparent',
              color: page === item.id ? 'var(--accent2)' : 'var(--text2)',
              fontSize: 14, fontWeight: page === item.id ? 600 : 400,
              transition: 'all 0.2s', textAlign: 'left', cursor: 'pointer',
              borderLeft: page === item.id ? '2px solid var(--accent)' : '2px solid transparent'
            }}>
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>{username}</div>
            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: 'rgba(56,139,253,0.2)', color: 'var(--accent2)', textTransform: 'uppercase', letterSpacing: 1 }}>{role}</span>
          </div>
          <button onClick={handleLogout} style={{
            width: '100%', padding: 8, borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)', background: 'transparent',
            color: 'var(--text2)', fontSize: 13, cursor: 'pointer', transition: 'all 0.2s'
          }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(248,81,73,0.1)'; e.currentTarget.style.color = '#f85149'; e.currentTarget.style.borderColor = '#f85149'; }}
            onMouseOut={e =>  { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text2)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >Sign Out</button>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        {page === 'dashboard' && role === 'student'  && <StudentPortal token={token} username={username} studentId={username} />}
        {page === 'dashboard' && role !== 'student'  && <Dashboard token={token} setPage={setPage} role={role} />}
        {page === 'students'  && <Students token={token} role={role} />}
        {page === 'predict'   && <Predict  token={token} />}
      </main>
    </div>
  );
}