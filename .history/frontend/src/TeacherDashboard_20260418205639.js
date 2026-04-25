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

export default function TeacherDashboard({ token, setPage }) {
  const [data,    setData]    = useState(null);
  const [atRisk,  setAtRisk]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API}/api/dashboard`, { headers: H(token) }).then(r => r.json()),
      fetch(`${API}/api/at-risk`,   { headers: H(token) }).then(r => r.json()),
    ]).then(([d, r]) => {
      setData(d);
      setAtRisk(r.at_risk_students || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [token]);

  if (loading) return <Center text="Loading class overview..." />;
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

  const teacherStats = [
    { label: 'Total Students',  value: (data.total_students || 0).toLocaleString(), color: 'var(--accent)', bg: 'rgba(79,70,229,0.06)',  border: 'rgba(79,70,229,0.15)',  icon: '◉' },
    { label: 'High Risk',       value: (data.high_risk      || 0).toLocaleString(), color: '#dc2626',       bg: 'rgba(220,38,38,0.06)',  border: 'rgba(220,38,38,0.15)',  icon: '⚠' },
    { label: 'Medium Risk',     value: (data.medium_risk    || 0).toLocaleString(), color: '#d97706',       bg: 'rgba(217,119,6,0.06)',  border: 'rgba(217,119,6,0.15)',  icon: '◑' },
    { label: 'Avg Attendance',  value: `${data.avg_attendance}%`,                   color: '#059669',       bg: 'rgba(5,150,105,0.06)',  border: 'rgba(5,150,105,0.15)',  icon: '%' },
  ];

  return (
    <div style={{ padding: 32, maxWidth: 1280 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{ width: 4, height: 28, background: 'linear-gradient(180deg, #059669, #34d399)', borderRadius: 2 }} />
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)', letterSpacing: -0.5 }}>Class Overview</h1>
        </div>
        <p style={{ fontSize: 14, color: 'var(--text2)', marginLeft: 16 }}>Monitor student performance and identify at-risk students requiring immediate attention.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {teacherStats.map((s, i) => (
          <div key={i} style={{ padding: '20px 22px', borderRadius: 'var(--radius)', background: s.bg, border: `1px solid ${s.border}`, boxShadow: 'var(--shadow)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, fontWeight: 700 }}>{s.label}</div>
              <span style={{ fontSize: 18, opacity: 0.5 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: 32, fontWeight: 800, color: s.color, fontFamily: 'var(--mono)', letterSpacing: -1 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 24 }}>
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
              <Bar dataKey="value" fill="#059669" radius={[5,5,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ marginBottom: 24 }}>
        <Card title="High Risk Students — Requires Immediate Attention" action={
          <button onClick={() => setPage('students')} style={{ padding: '7px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: '#059669', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>View All Students →</button>
        }>
          {atRisk.length === 0 ? (
            <p style={{ color: 'var(--text2)', fontSize: 13 }}>No high risk students found.</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--bg3)' }}>
                    {['Student ID','Program','Sem','CGPA','Attendance','Backlogs','Risk','Action'].map(h => (
                      <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 0.8, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {atRisk.slice(0, 10).map((s, i) => (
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
                      <td style={{ padding: '10px 14px' }}>
                        <button onClick={() => setPage('predict')} style={{ padding: '5px 12px', borderRadius: 6, border: '1px solid rgba(220,38,38,0.3)', background: 'rgba(220,38,38,0.08)', color: '#dc2626', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}>Assess →</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <div style={{ padding: 20, borderRadius: 'var(--radius)', background: 'rgba(5,150,105,0.06)', border: '1px solid rgba(5,150,105,0.2)', boxShadow: 'var(--shadow)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 18 }}>ℹ</span>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#059669' }}>Teacher Access Guide</div>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.7 }}>
          Use the <strong>Students</strong> tab to search, filter by risk level, and view detailed profiles. Use <strong>Predict Risk</strong> to run real-time ML assessment for any student. Students marked HIGH require immediate counseling intervention.
        </p>
      </div>
    </div>
  );
}

function Center({ text, color = 'var(--text2)' }) {
  return <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color, fontSize: 16 }}>{text}</div>;
}