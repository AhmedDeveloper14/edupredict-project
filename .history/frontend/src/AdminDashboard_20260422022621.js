import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}` });

function RiskBadge({ risk }) {
  const s = { HIGH: ['rgba(220,38,38,0.1)','#dc2626','rgba(220,38,38,0.25)'], MEDIUM: ['rgba(217,119,6,0.1)','#d97706','rgba(217,119,6,0.25)'], LOW: ['rgba(5,150,105,0.1)','#059669','rgba(5,150,105,0.25)'] }[risk] || ['var(--bg3)','var(--text2)','var(--border)'];
  return <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: s[0], color: s[1], border: `1px solid ${s[2]}`, textTransform: 'uppercase', letterSpacing: 0.5 }}>{risk}</span>;
}

function Card({ title, children, action }) {
  return (
    <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '22px 24px', boxShadow: 'var(--shadow)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>{title}</div>
        {action}
      </div>
      {children}
    </div>
  );
}

function StatCard({ label, value, color, bg, border, icon }) {
  return (
    <div style={{ padding: '20px 22px', borderRadius: 'var(--radius)', background: bg, border: `1px solid ${border}`, boxShadow: 'var(--shadow)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{label}</div>
        <span style={{ fontSize: 18, opacity: 0.6 }}>{icon}</span>
      </div>
      <div style={{ fontSize: 32, fontWeight: 800, color, fontFamily: 'var(--mono)', letterSpacing: -1 }}>{value}</div>
    </div>
  );
}

function AlertsPanel({ token, onClose }) {
  const [alerts,   setAlerts]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    fetch(`${API}/api/alerts`, { headers: H(token) })
      .then(r => r.json())
      .then(d => { setAlerts(d.alerts || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  const markRead = async () => {
    await fetch(`${API}/api/alerts/mark-read`, { method: 'POST', headers: H(token) });
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  };

  const severityStyle = s => s === 'critical'
    ? { bg: 'rgba(220,38,38,0.08)', border: 'rgba(220,38,38,0.2)', color: '#dc2626', icon: '⚠' }
    : { bg: 'rgba(217,119,6,0.08)',  border: 'rgba(217,119,6,0.2)',  color: '#d97706', icon: '◑' };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 200 }} onClick={onClose}>
      <div style={{
        position: 'absolute', top: 60, right: 32, width: 420,
        background: 'var(--card)', borderRadius: 'var(--radius)',
        border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)',
        maxHeight: '80vh', overflowY: 'auto'
      }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>Notifications & Alerts</div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <button onClick={markRead} style={{ fontSize: 11, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Mark all read</button>
            <button onClick={onClose} style={{ fontSize: 18, color: 'var(--text2)', background: 'none', border: 'none', cursor: 'pointer', lineHeight: 1 }}>×</button>
          </div>
        </div>
        <div style={{ padding: 16 }}>
          {loading ? (
            <p style={{ color: 'var(--text2)', fontSize: 13, textAlign: 'center', padding: 24 }}>Loading alerts...</p>
          ) : alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 32 }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>✓</div>
              <p style={{ color: 'var(--text2)', fontSize: 13 }}>No alerts at this time.</p>
            </div>
          ) : alerts.map((a, i) => {
            const st = severityStyle(a.severity);
            return (
              <div key={i} style={{
                marginBottom: 10, padding: '12px 14px',
                background: a.read ? 'var(--bg3)' : st.bg,
                border: `1px solid ${a.read ? 'var(--border)' : st.border}`,
                borderRadius: 'var(--radius-sm)',
                borderLeft: `3px solid ${a.read ? 'var(--border)' : st.color}`,
                opacity: a.read ? 0.7 : 1,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ color: st.color, fontSize: 14 }}>{st.icon}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, color: st.color, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {a.severity === 'critical' ? 'Critical' : 'Warning'}
                    </span>
                    {!a.read && <span style={{ width: 6, height: 6, borderRadius: '50%', background: st.color, display: 'inline-block' }} />}
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--text3)' }}>
                    {a.timestamp ? new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5, margin: 0 }}>{a.message}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboard({ token, setPage }) {
  const [data,        setData]        = useState(null);
  const [atRisk,      setAtRisk]      = useState([]);
  const [feedbacks,   setFeedbacks]   = useState([]);
  const [stats,       setStats]       = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [unread,      setUnread]      = useState(0);
  const [showAlerts,  setShowAlerts]  = useState(false);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/dashboard`,         { headers: H(token) }).then(r => r.json()),
      fetch(`${API}/api/at-risk`,           { headers: H(token) }).then(r => r.json()),
      fetch(`${API}/api/feedback`,          { headers: H(token) }).then(r => r.json()),
      fetch(`${API}/api/stats/predictions`, { headers: H(token) }).then(r => r.json()),
      fetch(`${API}/api/alerts`,            { headers: H(token) }).then(r => r.json()),
    ]).then(([d, r, f, s, a]) => {
      setData(d);
      setAtRisk(r.at_risk_students || []);
      setFeedbacks(f.feedbacks || []);
      setStats(s);
      setUnread(a.unread || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  if (loading) return <Center text="Loading admin dashboard..." />;
  if (!data)   return <Center text="Failed to load. Is backend running?" color="var(--red)" />;

  const tip = { contentStyle: { background: '#fff', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12, boxShadow: 'var(--shadow-md)' }, cursor: false };

  const riskPie = [
    { name: 'High Risk',   value: data.high_risk,   color: '#dc2626' },
    { name: 'Medium Risk', value: data.medium_risk, color: '#d97706' },
    { name: 'Low Risk',    value: data.low_risk,    color: '#059669' },
  ];

  const programBar = Object.entries(data.program_dist || {}).map(([name, value]) => ({
    name: name.replace('Information Technology','IT').replace('Software Engineering','SE').replace('Computer Science','CS').replace('Data Science','DS'), value
  }));

  const genderBar = Object.entries(data.gender_dist || {}).map(([name, value]) => ({ name, value }));

  return (
    <div style={{ padding: 32, maxWidth: 1280 }}>
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ width: 4, height: 28, background: 'linear-gradient(180deg, var(--accent), var(--accent2))', borderRadius: 2 }} />
            <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)', letterSpacing: -0.5 }}>Admin Dashboard</h1>
          </div>
          <p style={{ fontSize: 14, color: 'var(--text2)', marginLeft: 16 }}>Full system access — manage students, monitor risk, and analyze dropout trends.</p>
        </div>
        <button onClick={() => setShowAlerts(true)} style={{
          position: 'relative', padding: '10px 14px', borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border)', background: 'var(--card)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
          boxShadow: 'var(--shadow)', color: 'var(--text2)', fontSize: 13, fontWeight: 600
        }}>
          <span style={{ fontSize: 18 }}>🔔</span>
          <span>Alerts</span>
          {unread > 0 && (
            <span style={{
              position: 'absolute', top: -6, right: -6,
              background: '#dc2626', color: '#fff',
              borderRadius: '50%', width: 20, height: 20,
              fontSize: 11, fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '2px solid var(--bg)'
            }}>{unread > 9 ? '9+' : unread}</span>
          )}
        </button>
      </div>

      {showAlerts && <AlertsPanel token={token} onClose={() => setShowAlerts(false)} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14, marginBottom: 28 }}>
        <StatCard label="Total Students" value={(data.total_students || 0).toLocaleString()} color="var(--accent)" bg="rgba(79,70,229,0.06)"  border="rgba(79,70,229,0.15)"  icon="◉" />
        <StatCard label="High Risk"      value={(data.high_risk    || 0).toLocaleString()} color="#dc2626"         bg="rgba(220,38,38,0.06)"  border="rgba(220,38,38,0.15)"  icon="⚠" />
        <StatCard label="Medium Risk"    value={(data.medium_risk  || 0).toLocaleString()} color="#d97706"         bg="rgba(217,119,6,0.06)"  border="rgba(217,119,6,0.15)"  icon="◑" />
        <StatCard label="Low Risk"       value={(data.low_risk     || 0).toLocaleString()} color="#059669"         bg="rgba(5,150,105,0.06)"  border="rgba(5,150,105,0.15)"  icon="✓" />
        <StatCard label="Avg CGPA"       value={data.avg_cgpa}                             color="var(--text)"    bg="var(--bg2)"            border="var(--border)"         icon="▦" />
        <StatCard label="Avg Attendance" value={`${data.avg_attendance}%`}                color="var(--text)"    bg="var(--bg2)"            border="var(--border)"         icon="%" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 24 }}>
        <Card title="Risk Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={riskPie} cx="50%" cy="50%" outerRadius={75} innerRadius={35} dataKey="value" label={({ percent }) => `${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                {riskPie.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip {...tip} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8 }}>
            {riskPie.map(r => (
              <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: r.color }} />
                <span style={{ fontSize: 11, color: 'var(--text2)' }}>{r.name}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Students by Program">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={programBar} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Bar dataKey="value" fill="var(--accent)" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Gender Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={genderBar} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Bar dataKey="value" fill="#059669" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ marginBottom: 24 }}>
        <Card title="High Risk Students — Immediate Attention Required" action={
          <button onClick={() => setPage('students')} style={{ padding: '7px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--accent)', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>View All →</button>
        }>
          {atRisk.length === 0 ? (
            <p style={{ color: 'var(--text2)', fontSize: 13 }}>No high risk students found.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--bg3)' }}>
                    {['Student ID','Program','Sem','CGPA','Attendance','Backlogs','Risk'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {atRisk.slice(0, 8).map((s, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.1s' }}
                      onMouseOver={e => e.currentTarget.style.background = 'var(--bg3)'}
                      onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                      <td style={{ padding: '10px 14px', fontFamily: 'var(--mono)', color: 'var(--accent)', fontSize: 12, fontWeight: 600 }}>{s.student_id}</td>
                      <td style={{ padding: '10px 14px' }}>{s.program}</td>
                      <td style={{ padding: '10px 14px', color: 'var(--text2)' }}>{s.semester}</td>
                      <td style={{ padding: '10px 14px', fontFamily: 'var(--mono)', color: s.cgpa < 2 ? '#dc2626' : 'var(--text)', fontWeight: 600 }}>{s.cgpa}</td>
                      <td style={{ padding: '10px 14px', fontFamily: 'var(--mono)', color: s.attendance_percentage < 60 ? '#dc2626' : 'var(--text)', fontWeight: 600 }}>{s.attendance_percentage}%</td>
                      <td style={{ padding: '10px 14px', fontFamily: 'var(--mono)', color: s.previous_backlogs > 2 ? '#dc2626' : 'var(--text)', fontWeight: 600 }}>{s.previous_backlogs}</td>
                      <td style={{ padding: '10px 14px' }}><RiskBadge risk={s.dropout_risk} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <Card title={`User Feedback (${feedbacks.length})`}>
          {feedbacks.length === 0 ? (
            <p style={{ color: 'var(--text2)', fontSize: 13, padding: '8px 0' }}>No feedback submitted yet.</p>
          ) : feedbacks.slice(0, 4).map((f, i) => (
            <div key={i} style={{ marginBottom: 10, padding: '12px 14px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent)' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 3 }}>
                {f.name} <span style={{ color: 'var(--text3)', fontWeight: 400 }}>·</span> <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{f.issue}</span>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{f.message}</div>
            </div>
          ))}
        </Card>

        <Card title="ML Prediction Statistics">
          {stats ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                ['Total Predictions', stats.total_predictions, 'var(--accent)', 'rgba(79,70,229,0.08)'],
                ['HIGH Predicted',    stats.high,              '#dc2626',       'rgba(220,38,38,0.08)'],
                ['MEDIUM Predicted',  stats.medium,            '#d97706',       'rgba(217,119,6,0.08)'],
                ['LOW Predicted',     stats.low,               '#059669',       'rgba(5,150,105,0.08)'],
              ].map(([label, val, color, bg]) => (
                <div key={label} style={{ padding: '14px 16px', background: bg, borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 10, color: 'var(--text2)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{label}</div>
                  <div style={{ fontSize: 24, fontWeight: 800, color, fontFamily: 'var(--mono)' }}>{val}</div>
                </div>
              ))}
            </div>
          ) : <p style={{ color: 'var(--text2)', fontSize: 13 }}>Loading...</p>}
        </Card>
      </div>
    </div>
  );
}

function Center({ text, color = 'var(--text2)' }) {
  return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontSize: 16 }}>{text}</div>;
}