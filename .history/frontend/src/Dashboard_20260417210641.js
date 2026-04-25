import React, { useState, useEffect } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

const API = 'http://localhost:5000';
const H = t => ({ Authorization: `Bearer ${t}` });

export default function Dashboard({ token, setPage, role }) {
  const [data, setData] = useState(null);
  const [atRisk, setAtRisk] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // FIXED: Use dashboard endpoint which now includes at_risk_students
        const dashboardData = await fetch(`${API}/api/dashboard`, { headers: H(token) }).then(r => r.json());
        
        setData(dashboardData);
        setAtRisk(dashboardData.at_risk_students || []);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };

    fetchData();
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

  const teacherStats = allStats.filter(s => ['Total Students','High Risk','Medium Risk','Avg Attendance'].includes(s.label));
  const analystStats = allStats.filter(s => ['Total Students','High Risk','Medium Risk','Low Risk'].includes(s.label));
  const visibleStats = role === 'teacher' ? teacherStats : role === 'analyst' ? analystStats : allStats;

  const tip = { contentStyle: { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text)', fontSize: 12 }, cursor: false };

  return (
    <div style={{ padding: 32, maxWidth: 1200 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>
          {role === 'teacher' ? 'Class Overview' : role === 'analyst' ? 'Analytics View' : 'Admin Dashboard'}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>
          {role === 'teacher' && 'Monitor student performance and identify at-risk students in your class.'}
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

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 18, marginBottom: 24 }}>
        <Card title="Risk Distribution">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={riskPie} cx="50%" cy="50%" outerRadius={72} dataKey="value" label={({ percent }) => `${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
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

      {(role === 'admin' || role === 'teacher') && (
        <div style={{ marginBottom: 24 }}>
          <Card title="High Risk Students — Immediate Attention Required">
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
              <button onClick={() => setPage('students')} style={{ padding: '7px 16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--accent2)', fontSize: 13, fontWeight: 600 }}>View All Students →</button>
            </div>
            {atRisk.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text2)', fontSize: 13 }}>
                No high-risk students at the moment. Great job!
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg3)' }}>
                      {['Student ID','Name','Program','Sem','CGPA','Attendance','Backlogs','Risk'].map(h => (
                        <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid var(--border)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {atRisk.slice(0, 8).map((s, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                        <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: 'var(--accent2)', fontSize: 12 }}>{s.student_id}</td>
                        <td style={{ padding: '9px 14px', fontSize: 13 }}>{s.name || 'N/A'}</td>
                        <td style={{ padding: '9px 14px', fontSize: 13 }}>{s.program}</td>
                        <td style={{ padding: '9px 14px', color: 'var(--text2)' }}>{s.semester}</td>
                        <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: s.cgpa < 2 ? 'var(--red)' : 'var(--text)' }}>{s.cgpa}</td>
                        <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: s.attendance_percentage < 60 ? 'var(--red)' : 'var(--text)' }}>{s.attendance_percentage}%</td>
                        <td style={{ padding: '9px 14px', fontFamily: 'var(--mono)', color: s.previous_backlogs > 2 ? 'var(--red)' : 'var(--text)' }}>{s.previous_backlogs}</td>
                        <td style={{ padding: '9px 14px' }}><RiskBadge risk={s.dropout_risk} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {role === 'admin' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
          <AdminFeedback token={token} />
          <PredictionStats token={token} />
        </div>
      )}

      {role === 'analyst' && (
        <div style={{ marginBottom: 24 }}>
          <PredictionStats token={token} />
        </div>
      )}

      {role === 'teacher' && (
        <div style={{ padding: 20, borderRadius: 'var(--radius)', background: 'rgba(56,139,253,0.06)', border: '1px solid var(--border)', marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--accent2)', marginBottom: 6 }}>Teacher Access</div>
          <p style={{ color: 'var(--text2)', fontSize: 13, lineHeight: 1.7 }}>You can view all students, filter by risk level, and use Predict Risk to assess any student. High risk students require immediate attention.</p>
        </div>
      )}
    </div>
  );
}

function AdminFeedback({ token }) {
  const [feedbacks, setFeedbacks] = useState([]);

  useEffect(() => {
    fetch(`${API}/api/feedback`, { headers: H(token) })
      .then(r => r.json())
      .then(d => setFeedbacks(d.feedbacks || []))
      .catch(e => console.error('Error fetching feedback:', e));
  }, [token]);

  return (
    <Card title={`User Feedback (${feedbacks.length})`}>
      {feedbacks.length === 0 ? (
        <p style={{ color: 'var(--text2)', fontSize: 13, padding: '8px 0' }}>No feedback submitted yet.</p>
      ) : (
        feedbacks.slice(0, 4).map((f, i) => (
          <div key={i} style={{ marginBottom: 10, padding: '10px 12px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text)', marginBottom: 3 }}>
              {f.name} — <span style={{ color: 'var(--accent2)' }}>{f.issue}</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>{f.message}</div>
          </div>
        ))
      )}
    </Card>
  );
}

function PredictionStats({ token }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch(`${API}/api/stats/predictions`, { headers: H(token) })
      .then(r => r.json())
      .then(setStats)
      .catch(e => console.error('Error fetching stats:', e));
  }, [token]);

  return (
    <Card title="ML Prediction Statistics">
      {stats ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            ['Total Predictions', stats.total_predictions || 0, 'var(--accent2)'],
            ['HIGH Predicted', stats.high || 0, 'var(--red)'],
            ['MEDIUM Predicted', stats.medium || 0, 'var(--yellow)'],
            ['LOW Predicted', stats.low || 0, 'var(--green)'],
          ].map(([label, val, color]) => (
            <div key={label} style={{ padding: '12px 14px', background: 'var(--bg3)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: 10, color: 'var(--text2)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: 1 }}>{label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color, fontFamily: 'var(--mono)' }}>{val}</div>
            </div>
          ))}
        </div>
      ) : (
        <p style={{ color: 'var(--text2)', fontSize: 13 }}>Loading...</p>
      )}
    </Card>
  );
}

function Card({ title, children }) {
  return (
    <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '20px 22px' }}>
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