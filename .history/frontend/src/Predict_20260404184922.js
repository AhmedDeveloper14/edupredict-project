import React, { useState } from 'react';

const API = 'http://localhost:5000';
const authH = t => ({ Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' });

export default function Predict({ token }) {
  const [form, setForm] = useState({
    cgpa: '2.5', attendance_percentage: '65', previous_backlogs: '2',
    lms_logins: '30', assignment_score: '55', age: '20', semester: '3',
    gender: 'Male', program: 'Computer Science',
    family_income: 'Low', location: 'Urban', parent_education: 'High School'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const predict = async () => {
    setLoading(true); setResult(null);
    try {
      const res = await fetch(`${API}/api/predict`, {
        method: 'POST', headers: authH(token),
        body: JSON.stringify({
          ...form,
          cgpa: parseFloat(form.cgpa),
          attendance_percentage: parseFloat(form.attendance_percentage),
          previous_backlogs: parseInt(form.previous_backlogs),
          lms_logins: parseInt(form.lms_logins),
          assignment_score: parseInt(form.assignment_score),
          age: parseInt(form.age),
          semester: parseInt(form.semester),
        })
      });
      const data = await res.json();
      setResult(data);
    } catch { alert('Backend connection failed'); }
    setLoading(false);
  };

  const labelStyle = { fontSize: 12, fontWeight: 600, color: 'var(--text2)', display: 'block', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 };
  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg3)', color: 'var(--text)', fontSize: 14, outline: 'none' };
  const selectStyle = { ...inputStyle, appearance: 'none' };

  const riskColors = { HIGH: 'var(--red)', MEDIUM: 'var(--yellow)', LOW: 'var(--green)' };
  const riskBg = { HIGH: 'rgba(248,81,73,0.1)', MEDIUM: 'rgba(210,153,34,0.1)', LOW: 'rgba(63,185,80,0.1)' };
  const riskBorder = { HIGH: 'rgba(248,81,73,0.3)', MEDIUM: 'rgba(210,153,34,0.3)', LOW: 'rgba(63,185,80,0.3)' };

  return (
    <div style={{ padding: '32px', maxWidth: 900 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6 }}>Predict Dropout Risk</h1>
        <p style={{ fontSize: 14, color: 'var(--text2)' }}>Enter student details to get ML-powered dropout risk prediction</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28 }}>
        <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 28 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Academic Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            {[
              ['CGPA', 'cgpa', 'number', '0', '4', '0.1'],
              ['Attendance %', 'attendance_percentage', 'number', '0', '100', '1'],
              ['Backlogs', 'previous_backlogs', 'number', '0', '10', '1'],
              ['LMS Logins', 'lms_logins', 'number', '0', '300', '1'],
              ['Assignment Score', 'assignment_score', 'number', '0', '100', '1'],
              ['Age', 'age', 'number', '16', '35', '1'],
              ['Semester', 'semester', 'number', '1', '8', '1'],
            ].map(([label, key, type, min, max, step]) => (
              <div key={key}>
                <label style={labelStyle}>{label}</label>
                <input type={type} min={min} max={max} step={step} style={inputStyle}
                  value={form[key]} onChange={e => set(key, e.target.value)}
                  onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'} />
              </div>
            ))}
          </div>
        </div>

        <div>
          <div style={{ background: 'var(--card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: 28, marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 20, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1 }}>Student Profile</h3>
            <div style={{ display: 'grid', gap: 14 }}>
              {[
                ['Gender', 'gender', ['Male', 'Female']],
                ['Program', 'program', ['Computer Science', 'Data Science', 'Information Technology', 'Software Engineering']],
                ['Family Income', 'family_income', ['Low', 'Medium', 'High']],
                ['Location', 'location', ['Urban', 'Semi-Urban', 'Rural']],
                ['Parent Education', 'parent_education', ['High School', 'Graduate', 'Post Graduate']],
              ].map(([label, key, options]) => (
                <div key={key}>
                  <label style={labelStyle}>{label}</label>
                  <select style={selectStyle} value={form[key]} onChange={e => set(key, e.target.value)}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'}>
                    {options.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>
          </div>

          <button onClick={predict} disabled={loading} style={{
            width: '100%', padding: '14px', borderRadius: 'var(--radius-sm)',
            border: 'none', background: loading ? 'var(--bg3)' : 'var(--accent)',
            color: '#fff', fontSize: 15, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s', marginBottom: 16
          }}>
            {loading ? 'Analyzing...' : '◎ Predict Dropout Risk'}
          </button>

          {result && (
            <div style={{
              padding: 24, borderRadius: 'var(--radius)', background: riskBg[result.predicted_risk],
              border: `1px solid ${riskBorder[result.predicted_risk]}`
            }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 1 }}>Prediction Result</div>
              <div style={{ fontSize: 32, fontWeight: 800, color: riskColors[result.predicted_risk], marginBottom: 16, fontFamily: 'var(--mono)' }}>{result.predicted_risk} RISK</div>
              {[
                { label: 'High', val: result.risk_probability_high, color: 'var(--red)' },
                { label: 'Medium', val: result.risk_probability_medium, color: 'var(--yellow)' },
                { label: 'Low', val: result.risk_probability_low, color: 'var(--green)' },
              ].map(r => (
                <div key={r.label} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: 'var(--text2)' }}>{r.label} Risk</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: r.color, fontFamily: 'var(--mono)' }}>{r.val}%</span>
                  </div>
                  <div style={{ height: 6, background: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${r.val}%`, background: r.color, borderRadius: 3 }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}