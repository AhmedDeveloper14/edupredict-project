import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const API = 'http://localhost:5000';
const authH = t => ({ Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' });

export default function Dashboard({ token, setPage }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/dashboard`, { headers: authH(token) })
      .then(r => r.json()).then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [token]);

  if (loading) return <LoadingScreen />;
  if (!data) return <ErrorScreen />;

  const riskData = [
    { name: 'High Risk', value: data.high_risk, color: '#f85149' },
    { name: 'Medium Risk', value: data.medium_risk, color: '#d29922' },
    { name: 'Low Risk', value: data.low_risk, color: '#3fb950' },
  ];

  const programData = Object.entries(data.program_dist || {}).map(([name, value]) => ({
    name: name.replace('Information Technology', 'IT').replace('Software Engineering', 'SE').replace('Computer Science', 'CS').replace('Data Science', 'DS'),
    value
  }));

  const stats = [
    { label: 'Total Students', value: data.total_students?.toLocaleString(), color: 'var(--accent2)', bg: 'rgba(56,139,253,0.1)', border: 'rgba(56,139,253,0.2)' },
    { label: 'High Risk', value: data.high_risk?.toLocaleString(), color: 'var(--red)', bg: 'rgba(248,81,73,0.1)', border: 'rgba(248,81,73,0.2)' },
    { label: 'Medium Risk', value: data.medium_risk?.toLocaleString(), color: 'var(--yellow)', bg: 'rgba(210,153,34,0.1)', border: 'rgba(210,153,34,0.2)' },
    { label: 'Low Risk', value: data.low_risk?.toLocaleString(), color: 'var(--green)', bg: 'rgba(63,185,80,0.1)', border: 'rgba(63,185,80,0.2)' },
    { label: 'Avg CGPA', value: data.avg_cgpa, color: 'var(--text)', bg: 'var(--bg3)', border: 'var(--border)' },
    { label: 'Avg Attendance', value: `${data.avg_attendance}%`, color: 'var(--text)', bg: 'var(--bg3)', border: 'var(--border)' },
  ];

  return (
    <div style={{ padding: '32px', maxWidth: 1200 }}>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: 'var(--text)', marginBottom: 6 }}>Dashboard</h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>Student analytics and dropout risk overview</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 32 }}>
        {stats.map((s, i) => (
          <div key={i} style={{
            padding: '20px 24px', borderRadius: 'var(--radius)', background: s.bg,
            border: `1px solid ${s.border}`
          }}>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}>{s.label}</div>
            <div style={{ fontSize: 32, fontWeight: 700, color: s.color, fontFamily: 'var(--mono)' }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 32 }}>
        <ChartCard title="Risk Distribution">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={riskData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {riskData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Students by Program">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={programData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text2)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)' }} />
              <Bar dataKey="value" fill="var(--accent)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>High Risk Alert</h3>
          <button onClick={() => setPage('students')} style={{
            padding: '7px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border2)',
            background: 'transparent', color: 'var(--accent2)', fontSize: 13, fontWeight: 500
          }}>View All Students →</button>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: 14, lineHeight: 1.7 }}>
          <span style={{ color: 'var(--red)', fontWeight: 700, fontSize: 18 }}>{data.high_risk}</span> students are at HIGH dropout risk.
          {' '}<span style={{ color: 'var(--yellow)', fontWeight: 700, fontSize: 18 }}>{data.medium_risk}</span> are at MEDIUM risk.
          {' '}Immediate intervention is recommended for high-risk students.
        </p>
      </div>
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '20px 24px' }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text2)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: 1 }}>{title}</h3>
      {children}
    </div>
  );
}

function LoadingScreen() {
  return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)', fontSize: 16 }}>Loading dashboard...</div>;
}
function ErrorScreen() {
  return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--red)', fontSize: 16 }}>Failed to load. Check if backend is running.</div>;
}