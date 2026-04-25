import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}` });

const RISK_COLORS = { HIGH: '#f85149', MEDIUM: '#d29922', LOW: '#3fb950' };

export default function Dashboard({ token, setPage, role }) {
  const [data, setData] = useState(null);
  const [atRisk, setAtRisk] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/dashboard`, { headers: H(token) }).then(r => r.json()),
      fetch(`${API}/api/at-risk`, { headers: H(token) }).then(r => r.json()),
    ]).then(([d, r]) => {
      setData(d);
      setAtRisk(r.at_risk_students || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  if (loading) return <Center text="Loading dashboard..." />;
  if (!data) return <Center text="Failed to load. Is backend running?" color="var(--red)" />;

  const riskPie = [
    { name: 'High Risk', value: data.high_risk, color: '#f85149' },
    { name: 'Medium Risk', value: data.medium_risk, color: '#d29922' },
    { name: 'Low Risk', value: data.low_risk, color: '#3fb950' },
  ];

  const programBar = Object.entries(data.program_dist || {}).map(([name, value]) => ({
    name: name.replace('Information Technology','IT').replace('Software Engineering','SE').replace('Computer Science','CS').replace('Data Science','DS'),
    value
  }));

  const genderBar = Object.entries(data.gender_dist || {}).map(([name, value]) => ({ name, value }));

  const allStats = [
    { label: 'Total Students', value: (data.total_students || 0).toLocaleString(), color: 'var(--accent2)', bg: 'rgba(56,139,253,0.08)', border: 'rgba(56,139,253,0.2)' },
    { label: 'High Risk', value: (data.high_risk || 0).toLocaleString(), color: 'var(--red)', bg: 'rgba(248,81,73,0.08)', border: 'rgba(248,81,73,0.2)' },
    { label: 'Medium Risk', value: (data.medium_risk || 0).toLocaleString(), color: 'var(--yellow)', bg: 'rgba(210,153,34,0.08)', border: 'rgba(210,153,34,0.2)' },
    { label: 'Low Risk', value: (data.low_risk || 0).toLocaleString(), color: 'var(--green)', bg: 'rgba(63,185,80,0.08)', border: 'rgba(63,185,80,0.2)' },
    { label: 'Avg CGPA', value: data.avg_cgpa, color: 'var(--text)', bg: 'var(--bg3)', border: 'var(--border)' },
    { label: 'Avg Attendance', value: `${data.avg_attendance}%`, color: 'var(--text)', bg: 'var(--bg3)', border: 'var(--border)' },
  ];

  const visibleStats = role === 'student'
    ? allStats.filter(s => ['Avg CGPA', 'Avg Attendance', 'Total Students'].includes(s.label))
    : allStats;

  const tip = { contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }, cursor: false };

  return (
    <div style={{ padding: 32, maxWidth: 1200 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4 }}>
  {role === 'teacher' ? 'Class Overview' : role === 'analyst' ? 'Analytics View' : 'Admin Dashboard'}
</h1>
<p style={{ fontSize: 14, color: 'var(--text2)' }}>
  {role === 'teacher' && 'Monitor student performance and identify at-risk students.'}
  {role === 'analyst' && 'Data analytics view — run predictions and analyze dropout trends.'}
  {role === 'admin' && 'Full system access — manage students, view feedback, and monitor all analytics.'}
</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${visibleStats.length}, 1fr)`, gap: 14, marginBottom: 28 }}>
        {visibleStats.map((s, i) => (
          <div key={i} style={{ padding: '18px 20px', borderRadius: 'var(--radius)', background: s.bg, border: `1px solid ${s.border}` }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{s.label}</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: s.color, fontFamily: 'var(--mono)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      {role !== 'student' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 24 }}>
            <Card title="Risk Distribution">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={riskPie} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({ name, percent }) => `${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                    {riskPie.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip {...tip} />
                </PieChart>
              </ResponsiveContainer>
            </Card>

            <Card title="Students by Program">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={programBar} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text2)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} />
                  <Bar dataKey="value" fill="var(--accent)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>

            <Card title="Gender Distribution">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={genderBar} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text2)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip {...tip} />
                  <Bar dataKey="value" fill="var(--green)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>

          <Card title="High Risk Students — Immediate Attention Required">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <button onClick={() => setPage('students')} style={{ padding: '7px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--accent2)', fontSize: 13, fontWeight: 600 }}>View All Students →</button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--bg3)' }}>
                    {['Student ID','Program','Sem','CGPA','Attendance','Backlogs','Risk'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {atRisk.slice(0, 8).map((s, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: 'var(--accent2)', fontSize: 12 }}>{s.student_id}</td>
                      <td style={{ padding: '9px 14px' }}>{s.program}</td>
                      <td style={{ padding: '9px 14px', color: 'var(--text2)' }}>{s.semester}</td>
                      <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)' }}>{s.cgpa}</td>
                      <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: s.attendance_percentage < 60 ? 'var(--red)' : 'var(--text)' }}>{s.attendance_percentage}%</td>
                      <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: s.previous_backlogs > 2 ? 'var(--red)' : 'var(--text)' }}>{s.previous_backlogs}</td>
                      <td style={{ padding: '9px 14px' }}><RiskBadge risk={s.dropout_risk} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      {role === 'student' && (
        <div style={{ padding: 24, borderRadius: 'var(--radius)', background: 'rgba(56,139,253,0.06)', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Welcome, Student!</h3>
          <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>You are logged in as a student. The dashboard shows platform-wide averages. Contact your teacher if you have concerns about your performance.</p>
        </div>
      )}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '20px 22px', marginBottom: 0 }}>
      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text2)', marginBottom: 14, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</div>
      {children}
    </div>
  );
}

function RiskBadge({ risk }) {
  const s = { HIGH: ['rgba(248,81,73,0.15)','#f85149','rgba(248,81,73,0.3)'], MEDIUM: ['rgba(210,153,34,0.15)','#d29922','rgba(210,153,34,0.3)'], LOW: ['rgba(63,185,80,0.15)','#3fb950','rgba(63,185,80,0.3)'] }[risk] || ['var(--bg3)','var(--text2)','var(--border)'];
  return <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: s[0], color: s[1], border: `1px solid ${s[2]}`, textTransform: 'uppercase', letterSpacing: 0.5 }}>{risk}</span>;
}

function Center({ text, color = 'var(--text2)' }) {
  return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontSize: 16 }}>{text}</div>;
}