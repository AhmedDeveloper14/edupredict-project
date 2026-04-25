import React, { useState } from 'react';
import Login from './Login';
import AdminDashboard from './AdminDashboard';
import TeacherDashboard from './TeacherDashboard';
import Students from './Students';
import Predict from './Predict';
import StudentPortal from './StudentPortal';

export default function App() {
  const [token,    setToken]    = useState(null);
  const [role,     setRole]     = useState(null);
  const [username, setUsername] = useState(null);
  const [page,     setPage]     = useState('dashboard');

  const handleLogin = (t, r, u) => {
    setToken(t); setRole(r); setUsername(u); setPage('dashboard');
  };

  const handleLogout = () => {
    setToken(null); setRole(null); setUsername(null); setPage('dashboard');
  };

  if (!token) return <Login onLogin={handleLogin} />;

  const navMap = {
    admin:   [{ id: 'dashboard', label: 'Dashboard',     icon: '⬡' }, { id: 'students', label: 'Students', icon: '◉' }, { id: 'predict', label: 'Predict Risk', icon: '◎' }],
    teacher: [{ id: 'dashboard', label: 'Class Overview', icon: '⬡' }, { id: 'students', label: 'Students', icon: '◉' }, { id: 'predict', label: 'Predict Risk', icon: '◎' }],
    analyst: [{ id: 'dashboard', label: 'Analytics',     icon: '⬡' }, { id: 'students', label: 'Students', icon: '◉' }, { id: 'predict', label: 'Predict Risk', icon: '◎' }],
    student: [{ id: 'dashboard', label: 'My Portal',     icon: '◈' }],
  };

  const roleStyle = {
    admin:   { bg: 'rgba(79,70,229,0.1)',  color: '#4f46e5', label: 'Admin' },
    teacher: { bg: 'rgba(5,150,105,0.1)',  color: '#059669', label: 'Teacher' },
    analyst: { bg: 'rgba(217,119,6,0.1)', color: '#d97706', label: 'Analyst' },
    student: { bg: 'rgba(220,38,38,0.1)', color: '#dc2626', label: 'Student' },
  };

  const navItems = navMap[role] || navMap.student;
  const rc = roleStyle[role] || roleStyle.student;

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'var(--font)' }}>
      <aside style={{
        width: 240, background: 'var(--bg2)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
        boxShadow: '2px 0 16px rgba(15,23,42,0.06)'
      }}>
        <div style={{ padding: '28px 20px 22px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 800, color: '#fff', letterSpacing: -1,
              boxShadow: '0 4px 12px rgba(79,70,229,0.3)'
            }}>E</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)', letterSpacing: -0.3 }}>EduPredict</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontWeight: 500 }}>Analytics Platform</div>
            </div>
          </div>
        </div>

        <div style={{ padding: '10px 12px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: 1, padding: '8px 8px 6px' }}>Navigation</div>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 12px', marginBottom: 2, borderRadius: 'var(--radius-sm)',
              border: 'none', cursor: 'pointer',
              background: page === item.id ? 'rgba(79,70,229,0.1)' : 'transparent',
              color: page === item.id ? 'var(--accent)' : 'var(--text2)',
              fontSize: 14, fontWeight: page === item.id ? 600 : 400,
              transition: 'all 0.15s', textAlign: 'left',
              borderLeft: page === item.id ? '3px solid var(--accent)' : '3px solid transparent'
            }}
              onMouseOver={e => { if (page !== item.id) e.currentTarget.style.background = 'var(--bg3)'; }}
              onMouseOut={e => { if (page !== item.id) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ fontSize: 15 }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        <div style={{ flex: 1 }} />

        <div style={{ padding: '16px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12,
            padding: '12px 14px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)'
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10, background: rc.bg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, color: rc.color, flexShrink: 0
            }}>{username?.charAt(0).toUpperCase()}</div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{username}</div>
              <span style={{
                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                background: rc.bg, color: rc.color, textTransform: 'uppercase', letterSpacing: 0.5
              }}>{rc.label}</span>
            </div>
          </div>
          <button onClick={handleLogout} style={{
            width: '100%', padding: '9px 0', borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)', background: 'transparent',
            color: 'var(--text2)', fontSize: 13, cursor: 'pointer', fontWeight: 500, transition: 'all 0.15s'
          }}
            onMouseOver={e => { e.currentTarget.style.background = 'rgba(220,38,38,0.06)'; e.currentTarget.style.color = '#dc2626'; e.currentTarget.style.borderColor = 'rgba(220,38,38,0.3)'; }}
            onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text2)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >Sign Out</button>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        {role === 'student' && <StudentPortal token={token} username={username} />}
        {role === 'admin'   && page === 'dashboard' && <AdminDashboard   token={token} setPage={setPage} />}
        {role === 'teacher' && page === 'dashboard' && <TeacherDashboard token={token} setPage={setPage} />}
        {role === 'analyst' && page === 'dashboard' && <AdminDashboard   token={token} setPage={setPage} />}
        {role !== 'student' && page === 'students'  && <Students token={token} role={role} />}
        {role !== 'student' && page === 'predict'   && <Predict  token={token} />}
      </main>
    </div>
  );
}